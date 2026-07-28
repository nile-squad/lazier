/**
 * App shell — top bar, activity nav, view router, status bar.
 * Layout grid per designs/mockups/global-shell.md.
 */

import { useEffect } from "react";
import { Sidebar } from "./components/sidebar";
import { TopBar } from "./components/top-bar";
import { StatusBar } from "./components/status-bar";
import { EditorView } from "./components/editor";
import { ChatsView } from "./components/chats";
import { GitView } from "./components/git";
import { PluginsView } from "./components/plugins";
import { SettingsView } from "./components/settings";
import { GlobalSearch } from "./components/search/global-search";
import { useStore } from "./lib/crax/store";
import { viewStore } from "./stores/view-store";
import { setWorkspaceRoot } from "./stores/editor-store";
import { onAgentEvent, getConfig } from "./lib/rpc-client";
import { Toaster, toast } from "@/components/ui/toast";
import type { ViewName } from "@/shared/types";

function viewComponent(view: ViewName) {
	switch (view) {
		case "editor":
			return <EditorView />;
		case "chats":
			return <ChatsView />;
		case "git":
			return <GitView />;
		case "plugins":
			return <PluginsView />;
		case "settings":
			return <SettingsView />;
	}
}

function extractEventDetail(data: unknown): string {
	if (typeof data === "string") return data;
	if (data && typeof data === "object" && "detail" in data) {
		const detail = (data as { detail: unknown }).detail;
		if (typeof detail === "string") return detail;
	}
	return "";
}

export default function App() {
	const [state] = useStore(viewStore);

	useEffect(() => {
		async function loadWorkspace() {
			const result = await getConfig();
			if (result.isOk) {
				const path = result.value.workspacePath;
				if (typeof path === 'string' && path.length > 0) {
					setWorkspaceRoot({ path });
				}
			}
		}
		loadWorkspace();
	}, []);

	useEffect(() => {
		return onAgentEvent((agent, event, data) => {
			switch (event) {
				case "task-completed":
					toast.add({ type: "success", description: `${agent} finished their task` });
					break;
				case "task-failed":
					toast.add({ type: "error", description: `${agent} failed: ${extractEventDetail(data) || "unknown error"}` });
					break;
				case "approval-requested":
					toast.add({ type: "warning", description: `${agent} needs approval: ${extractEventDetail(data) || "review required"}` });
					break;
			}
		});
	}, []);

	return (
		<div className="app-shell">
			<Toaster />
			<TopBar />
			<div className="app-body">
				<Sidebar />
				<main className="app-main">{viewComponent(state.activeView)}</main>
			</div>
			<StatusBar />
			<GlobalSearch />
		</div>
	);
}
