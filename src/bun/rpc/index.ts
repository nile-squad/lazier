/**
 * Bun-side RPC bridge — handles file, shell, and git operations
 * from the webview. Each handler uses safeTry and logs errors
 * with resolving context (path, cwd, cmd).
 */

import { defineElectrobunRPC } from "electrobun/bun";
import { safeTry } from "slang-ts";
import { nanoid } from "nanoid";
import type { LazierRPC, DirEntry, GitStatus, GitFileChange, AgentSummary } from "@/shared/types";
import { logInfo, logError } from "../logger";
import { getConfig, setConfig } from "../config";
import { resolve, join } from "node:path";
import { homedir } from "node:os";
import { readdir, stat } from "node:fs/promises";
import type { ChatBridge } from "../agents/chat-bridge";
import { listBackups, evictOldBackups, clearAllBackups } from "../shell/backup";
import { archiveChat, deleteChat } from "../db/chat-manager";

const TRASH_DIR = resolve(homedir(), '.lazier', 'trash');

/** Reliable directory listing — avoids fragile `ls` output parsing. */
async function readDirEntries(basePath: string): Promise<DirEntry[]> {
	const names = await readdir(basePath);
	const entries: DirEntry[] = [];

	for (const name of names) {
		const fullPath = join(basePath, name);
		const info = await stat(fullPath);
		entries.push({
			name,
			path: fullPath,
			isDir: info.isDirectory(),
			size: info.size,
		});
	}

	return entries;
}

function parseGitStatus(output: string): GitStatus {
	const lines = output.split("\n");
	const status: GitStatus = { branch: "", ahead: 0, behind: 0, staged: [], unstaged: [] };

	for (const line of lines) {
		if (line.startsWith("##")) {
			const branchMatch = line.match(/^## (\S+?)(?:\.\.\.\S+)?/);
			if (branchMatch) status.branch = branchMatch[1];
			const aheadMatch = line.match(/ahead (\d+)/);
			if (aheadMatch) status.ahead = Number(aheadMatch[1]);
			const behindMatch = line.match(/behind (\d+)/);
			if (behindMatch) status.behind = Number(behindMatch[1]);
			continue;
		}
		if (line.length < 3) continue;
		const indexStatus = line[0];
		const workStatus = line[1];
		const filePath = line.slice(3);

		const mapStatus = (s: string): GitFileChange["status"] => {
			if (s === "M") return "modified";
			if (s === "A") return "added";
			if (s === "D") return "deleted";
			if (s === "R") return "renamed";
			return "modified";
		};

		if (indexStatus !== " " && indexStatus !== "?") {
			status.staged.push({ path: filePath, status: mapStatus(indexStatus) });
		}
		if (workStatus !== " " && workStatus !== "?") {
			status.unstaged.push({ path: filePath, status: mapStatus(workStatus) });
		}
	}

	return status;
}

// Electrobun types `handlers.messages` as Schema[Side]["messages"] but the
// runtime receives Schema[OtherSide]["messages"]. Cast to bridge the gap.
const incomingMessages = {
	viewChanged: ({ view }: { view: string }) => {
		logInfo({ atFunction: "rpc.onViewChanged", data: { view }, message: "View changed" });
	},
	agentEvent: ({ agent, event, data }: { agent: string; event: string; data: unknown }) => {
		logInfo({ atFunction: "rpc.onAgentEvent", data: { agent, event, data }, message: "Agent event received" });
	},
} as unknown as Parameters<typeof defineElectrobunRPC<LazierRPC, "bun">>[1]["handlers"]["messages"];

type ElectrobunRPC = ReturnType<typeof defineElectrobunRPC<LazierRPC, "bun">>

export function createBunRPC({ chatBridge }: { chatBridge?: ChatBridge }): ElectrobunRPC {
	const shellSessions = new Map<string, { proc: ReturnType<typeof Bun.spawn>; cwd: string }>();

	const rpc = defineElectrobunRPC<LazierRPC, "bun">("bun", {
		handlers: {
			requests: {
				readFile: async ({ path }) => {
					const result = await safeTry(async () => await Bun.file(path).text());
					if (result.isOk) return result.value;
					logError({ atFunction: "rpc.readFile", data: { path, error: result.error }, message: "Failed to read file" });
					throw new Error(result.error);
				},

				writeFile: async ({ path, content }) => {
					const result = await safeTry(async () => {
						await Bun.write(path, content);
						return true;
					});
					if (result.isOk) return result.value;
					logError({ atFunction: "rpc.writeFile", data: { path, error: result.error }, message: "Failed to write file" });
					throw new Error(result.error);
				},

				listDir: async ({ path }) => {
					const result = await safeTry(async () => readDirEntries(path));
					if (result.isOk) return result.value;
					logError({ atFunction: "rpc.listDir", data: { path, error: result.error }, message: "Failed to list directory" });
					throw new Error(result.error);
				},

				searchFiles: async ({ query, cwd }) => {
					const result = await safeTry(async () => {
						const { FileFinder } = await import("@ff-labs/fff-bun");
						const finder = FileFinder.create({ basePath: cwd });
						if (!finder.ok) throw new Error(finder.error);
						await finder.value.waitForScan(5000);
						const search = finder.value.fileSearch(query);
						if (!search.ok) throw new Error(search.error);
						return search.value.items.map((item: { relativePath: string }) => item.relativePath);
					});
					if (result.isOk) return result.value;
					logError({ atFunction: "rpc.searchFiles", data: { query, cwd, error: result.error }, message: "Failed to search files" });
					throw new Error(result.error);
				},

				spawnShell: async ({ cwd }) => {
					const shell = Bun.env.SHELL ?? 'bash';
					const sessionId = nanoid();
					const proc = Bun.spawn({
						cmd: [shell, '-l'],
						cwd,
						stdin: 'pipe',
						stdout: 'pipe',
						stderr: 'pipe',
						env: { ...Bun.env, TERM: 'xterm-256color' },
					});
					shellSessions.set(sessionId, { proc, cwd });

					const decoder = new TextDecoder();
					const send = (data: string) => (rpc.send as any).shellOutput({ sessionId, data });

					// Stream stdout
					(async () => {
						const reader = proc.stdout.getReader();
						while (true) {
							const { done, value } = await reader.read();
							if (done) break;
							send(decoder.decode(value));
						}
					})();

					// Stream stderr
					(async () => {
						const reader = proc.stderr.getReader();
						while (true) {
							const { done, value } = await reader.read();
							if (done) break;
							send(decoder.decode(value));
						}
					})();

					proc.exited.then(() => {
						send('\r\n[session exited]');
						shellSessions.delete(sessionId);
					});

					return { sessionId };
				},

				killShell: async ({ sessionId }) => {
					const session = shellSessions.get(sessionId);
					if (!session) return false;
					session.proc.kill();
					shellSessions.delete(sessionId);
					return true;
				},

				writeShell: async ({ sessionId, data }) => {
					const session = shellSessions.get(sessionId);
					if (!session) return false;
					const stdin = session.proc.stdin;
					if (!stdin || typeof stdin === 'number') return false;
					stdin.write(data);
					return true;
				},

				resizeShell: async () => {
					return true;
				},

				gitStatus: async ({ cwd }) => {
					const result = await safeTry(async () => {
						const proc = Bun.spawn(["git", "status", "--porcelain", "-b"], { cwd, stdout: "pipe" });
						const output = await new Response(proc.stdout).text();
						return parseGitStatus(output);
					});
					if (result.isOk) return result.value;
					logError({ atFunction: "rpc.gitStatus", data: { cwd, error: result.error }, message: "Failed to get git status" });
					throw new Error(result.error);
				},

				gitDiff: async ({ cwd, ref }) => {
					const result = await safeTry(async () => {
						const args = ["git", "diff"];
						if (ref) args.push(ref);
						const proc = Bun.spawn(args, { cwd, stdout: "pipe" });
						return await new Response(proc.stdout).text();
					});
					if (result.isOk) return result.value;
					logError({ atFunction: "rpc.gitDiff", data: { cwd, ref, error: result.error }, message: "Failed to get git diff" });
					throw new Error(result.error);
				},

				gitCommit: async ({ cwd, message }) => {
					const result = await safeTry(async () => {
						const proc = Bun.spawn(["git", "commit", "-m", message], { cwd });
						await proc.exited;
						return true;
					});
					if (result.isOk) return result.value;
					logError({ atFunction: "rpc.gitCommit", data: { cwd, message, error: result.error }, message: "Failed to commit" });
					throw new Error(result.error);
				},

				gitStage: async ({ cwd, path }) => {
					const result = await safeTry(async () => {
						const proc = Bun.spawn(["git", "add", path], { cwd });
						await proc.exited;
						return true;
					});
					if (result.isOk) return result.value;
					logError({ atFunction: "rpc.gitStage", data: { cwd, path, error: result.error }, message: "Failed to stage file" });
					throw new Error(result.error);
				},

				gitUnstage: async ({ cwd, path }) => {
					const result = await safeTry(async () => {
						const proc = Bun.spawn(["git", "reset", "HEAD", "--", path], { cwd });
						await proc.exited;
						return true;
					});
					if (result.isOk) return result.value;
					logError({ atFunction: "rpc.gitUnstage", data: { cwd, path, error: result.error }, message: "Failed to unstage file" });
					throw new Error(result.error);
				},

				gitHistory: async ({ cwd, limit }) => {
					const result = await safeTry(async () => {
						const proc = Bun.spawn(
							["git", "log", "--pretty=format:%H|%an|%ai|%s", "-n", String(limit ?? 20)],
							{ cwd, stdout: "pipe" }
						);
						const output = await new Response(proc.stdout).text();
						return output.split("\n").filter(Boolean).map(line => {
							const [id, author, time, ...rest] = line.split("|");
							const message = rest.join("|");
							return { id, author, time, message };
						});
					});
					if (result.isOk) return result.value;
					logError({ atFunction: "rpc.gitHistory", data: { cwd, limit, error: result.error }, message: "Failed to get git history" });
					throw new Error(result.error);
				},

				trashFile: async ({ path }) => {
					const result = await safeTry(async () => {
						await Bun.spawn(["mkdir", "-p", TRASH_DIR]);
						const fileName = path.split("/").pop() ?? "file";
						const dest = `${TRASH_DIR}/${Date.now()}-${fileName}`;
						await Bun.spawn(["mv", path, dest]);
						return true;
					});
					if (result.isOk) return result.value;
					logError({ atFunction: "rpc.trashFile", data: { path, error: result.error }, message: "Failed to trash file" });
					throw new Error(result.error);
				},

				getConfig: async () => {
					return getConfig() as Record<string, unknown>;
				},

				setConfig: async ({ partial }) => {
					const result = await safeTry(async () => {
						await setConfig(partial);
						return true;
					});
					if (result.isOk) return result.value;
					logError({ atFunction: "rpc.setConfig", data: { error: result.error }, message: "Failed to set config" });
					throw new Error(result.error);
				},

				getAgents: async () => {
					if (!chatBridge) return [];
					return chatBridge.getAgents().map(a => ({
						name: a.name,
						role: a.agent.role,
						model: a.agent.model,
						description: a.agent.description,
					})) as AgentSummary[];
				},

				sendAgentMessage: async ({ chatId, agentName, message }: { chatId: string; agentName: string; message: string }) => {
					if (!chatBridge) throw new Error("Agent engine not initialized");
					return chatBridge.sendMessage({ chatId, agentName: agentName as never, message });
				},

				getChatHistory: async ({ chatId }: { chatId: string }) => {
					if (!chatBridge) return [];
					return chatBridge.getHistory(chatId);
				},

				approveAction: async ({ approvalId }: { approvalId: string }) => {
					if (!chatBridge) throw new Error("Agent engine not initialized");
					await chatBridge.approve(approvalId);
					return true;
				},

			rejectAction: async ({ approvalId, reason }: { approvalId: string; reason: string }) => {
				if (!chatBridge) throw new Error("Agent engine not initialized");
				await chatBridge.reject(approvalId, reason);
				return true;
			},

			listBackups: async () => {
				return listBackups();
			},

			evictOldBackups: async () => {
				return evictOldBackups();
			},

			clearAllBackups: async () => {
				return clearAllBackups();
			},

			archiveChat: async ({ chatId }: { chatId: string }) => {
				archiveChat(chatId);
				return true;
			},

			deleteChat: async ({ chatId }: { chatId: string }) => {
				deleteChat(chatId);
				return true;
			},
		},
			messages: incomingMessages,
		},
	});

	return rpc;
}

/**
 * Forward agent events from chat bridge to webview.
 * Returns an unsubscribe call
 */
export function createAgentEventForwarder(chatBridge: ChatBridge, rpc: ElectrobunRPC): () => void {
	const unsub = chatBridge.onEvent((event) => {
		rpc.send.agentEvent(event as any);
	});
	return unsub;
}
