/**
 * View-side RPC client — wraps Electroview RPC calls in typed
 * functions that return Result from safeTry. Each function mirrors
 * a request defined in LazierRPC.bun.requests.
 */

import { Electroview } from "electrobun/view";
import { safeTry, type Result } from "slang-ts";
import type { LazierRPC, DirEntry, GitStatus, AgentName } from "@/shared/types";

type ShellOutputHandler = (sessionId: string, data: string) => void;
type AgentEventHandler = (agent: string, event: string, data: unknown) => void;

const shellOutputHandlers = new Set<ShellOutputHandler>();
const agentEventHandlers = new Set<AgentEventHandler>();

// Electrobun types `handlers.messages` as Schema[Side]["messages"] but the
// runtime receives Schema[OtherSide]["messages"]. Cast to bridge the gap.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const incomingMessages = {
	shellOutput: ({ sessionId, data }: { sessionId: string; data: string }) => {
		for (const handler of shellOutputHandlers) {
			handler(sessionId, data);
		}
	},
	fileChanged: ({ path }: { path: string }) => {
		console.info("[rpc] fileChanged", { path });
	},
	agentEvent: ({ agent, event, data }: { agent: string; event: string; data: unknown }) => {
		for (const handler of agentEventHandlers) {
			handler(agent, event, data);
		}
	},
} as any;

const rpc = Electroview.defineRPC<LazierRPC>({
	handlers: {
		requests: {},
		messages: incomingMessages,
	},
});

export const electroview = new Electroview({ rpc });

export function onShellOutput(handler: ShellOutputHandler): () => void {
	shellOutputHandlers.add(handler);
	return () => shellOutputHandlers.delete(handler);
}

export function onAgentEvent(handler: AgentEventHandler): () => void {
	agentEventHandlers.add(handler);
	return () => agentEventHandlers.delete(handler);
}

export async function readFile({ path }: { path: string }): Promise<Result<string, string>> {
	return await safeTry(async () => await rpc.request.readFile({ path }));
}

export async function writeFile({ path, content }: { path: string; content: string }): Promise<Result<boolean, string>> {
	return await safeTry(async () => await rpc.request.writeFile({ path, content }));
}

export async function listDir({ path }: { path: string }): Promise<Result<DirEntry[], string>> {
	return await safeTry(async () => await rpc.request.listDir({ path }));
}

export async function searchFiles({ query, cwd }: { query: string; cwd: string }): Promise<Result<string[], string>> {
	return await safeTry(async () => await rpc.request.searchFiles({ query, cwd }));
}

export async function spawnShell({ cmd, cwd }: { cmd: string; cwd: string }): Promise<Result<{ sessionId: string }, string>> {
	return await safeTry(async () => await rpc.request.spawnShell({ cmd, cwd }));
}

export async function killShell({ sessionId }: { sessionId: string }): Promise<Result<boolean, string>> {
	return await safeTry(async () => await rpc.request.killShell({ sessionId }));
}

export async function writeShell({ sessionId, data }: { sessionId: string; data: string }): Promise<Result<boolean, string>> {
	return await safeTry(async () => await rpc.request.writeShell({ sessionId, data }));
}

export async function resizeShell({ sessionId, cols, rows }: { sessionId: string; cols: number; rows: number }): Promise<Result<boolean, string>> {
	return await safeTry(async () => await rpc.request.resizeShell({ sessionId, cols, rows }));
}

export async function gitStatus({ cwd }: { cwd: string }): Promise<Result<GitStatus, string>> {
	return await safeTry(async () => await rpc.request.gitStatus({ cwd }));
}

export async function gitDiff({ cwd, ref }: { cwd: string; ref?: string }): Promise<Result<string, string>> {
	return await safeTry(async () => await rpc.request.gitDiff({ cwd, ref }));
}

export async function gitCommit({ cwd, message }: { cwd: string; message: string }): Promise<Result<boolean, string>> {
	return await safeTry(async () => await rpc.request.gitCommit({ cwd, message }));
}

export async function gitStage({ cwd, path }: { cwd: string; path: string }): Promise<Result<boolean, string>> {
	return await safeTry(async () => await rpc.request.gitStage({ cwd, path }));
}

export async function gitUnstage({ cwd, path }: { cwd: string; path: string }): Promise<Result<boolean, string>> {
	return await safeTry(async () => await rpc.request.gitUnstage({ cwd, path }));
}

export async function gitHistory({ cwd, limit }: { cwd: string; limit?: number }): Promise<Result<{ id: string; message: string; author: string; time: string }[], string>> {
	return await safeTry(async () => await rpc.request.gitHistory({ cwd, limit }));
}

export async function trashFile({ path }: { path: string }): Promise<Result<boolean, string>> {
	return await safeTry(async () => await rpc.request.trashFile({ path }));
}

export async function getConfig(): Promise<Result<Record<string, unknown>, string>> {
	return await safeTry(async () => await rpc.request.getConfig({}));
}

export async function setConfig({ partial }: { partial: Record<string, unknown> }): Promise<Result<boolean, string>> {
	return await safeTry(async () => await rpc.request.setConfig({ partial }));
}

export async function sendAgentMessage({ chatId, agentName, message }: { chatId: string; agentName: AgentName; message: string }): Promise<Result<{ taskId: string; status: string }, string>> {
	return await safeTry(async () => await rpc.request.sendAgentMessage({ chatId, agentName, message }));
}

export async function getChatHistory({ chatId }: { chatId: string }): Promise<Result<{ id: string; role: string; content: string; createdAt: string }[], string>> {
	return await safeTry(async () => await rpc.request.getChatHistory({ chatId }));
}

export async function approveAction({ approvalId }: { approvalId: string }): Promise<Result<boolean, string>> {
	return await safeTry(async () => await rpc.request.approveAction({ approvalId }));
}

export async function rejectAction({ approvalId, reason }: { approvalId: string; reason: string }): Promise<Result<boolean, string>> {
	return await safeTry(async () => await rpc.request.rejectAction({ approvalId, reason }));
}
