import { BrowserWindow, Updater } from "electrobun/bun";
import { loadConfig } from "./config";
import { logInfo, logError } from "./logger";
import { initDb } from "./db";
import { createBunRPC, createAgentEventForwarder } from "./rpc";
import { createDeltaSetup } from "./agents/delta-setup";
import { createChatBridge } from "./agents/chat-bridge";

const DEV_SERVER_PORT = 5173;
const DEV_SERVER_URL = `http://localhost:${DEV_SERVER_PORT}`;

async function getMainViewUrl(): Promise<string> {
	const channel = await Updater.localInfo.channel();
	if (channel === "dev") {
		try {
			await fetch(DEV_SERVER_URL, { method: "HEAD" });
			logInfo({ atFunction: "getMainViewUrl", message: `HMR enabled: using Vite dev server at ${DEV_SERVER_URL}` });
			return DEV_SERVER_URL;
		} catch {
			logInfo({ atFunction: "getMainViewUrl", message: "Vite dev server not running. Run 'bun run dev:hmr' for HMR." });
		}
	}
	return "views://mainview/index.html";
}

// Load persisted config before anything else
await loadConfig();

// Initialize database (creates tables if needed)
await initDb();

// Create delta engine + chat bridge BEFORE RPC so chat handlers are wired.
// May be unconfigured without API key — app still launches, sends fail gracefully.
let chatBridge: ReturnType<typeof createChatBridge> | undefined;
try {
	const { delta, isConfigured } = await createDeltaSetup();
	chatBridge = createChatBridge(delta);
	logInfo({ atFunction: "main", data: { isConfigured }, message: "Agent engine initialized" });
} catch (error) {
	logError({ atFunction: "main", data: { error: String(error) }, message: "Failed to initialize agent engine" });
}

// Set up RPC bridge — must be called BEFORE BrowserWindow creation so electrobun
// can wire up the transport. Pass chat bridge so chat handlers work.
const rpc = createBunRPC({ chatBridge });

// Forward agent events to webview (action progress, approvals, completion)
if (chatBridge) {
	createAgentEventForwarder(chatBridge, rpc);
}

logInfo({ atFunction: "main", message: "RPC bridge initialized" });

const url = await getMainViewUrl();

new BrowserWindow({
	title: "Lazier",
	url,
	frame: {
		width: 1280,
		height: 800,
		x: 200,
		y: 200,
	},
});

logInfo({ atFunction: "main", data: { url }, message: "Lazier started" });
