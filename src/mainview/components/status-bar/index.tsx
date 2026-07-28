/**
 * Status bar — branch, plan usage, session, file meta, live clock.
 * Content adapts to active view.
 * @see designs/mockups/global-shell.md
 */

import { useSyncExternalStore } from "react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { useStore } from "../../lib/crax/store";
import { viewStore } from "../../stores/view-store";
import { editorStore } from "../../stores/editor-store";
import type { ViewName } from "@/shared/types";

function subscribeToClock(onStoreChange: () => void): () => void {
	const id = setInterval(onStoreChange, 30_000);
	return () => clearInterval(id);
}

function getClockSnapshot(): string {
	return new Date().toLocaleString(undefined, {
		month: "short",
		day: "numeric",
		year: "numeric",
		hour: "numeric",
		minute: "2-digit",
	});
}

function formatBytes(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function StatusGroup({ children, className }: { children: React.ReactNode; className?: string }) {
	return <div className={cn("flex min-w-0 items-center gap-2", className)}>{children}</div>;
}

function StatusItem({ children }: { children: React.ReactNode }) {
	return <span className="truncate text-[11px] text-muted-foreground">{children}</span>;
}

function PlanUsage() {
	return (
		<div className="flex items-center gap-2">
			<span className="text-[11px] text-muted-foreground">Plan Usage</span>
			<Progress value={68} className="h-1.5 w-20 bg-muted" />
			<span className="text-[11px] tabular-nums text-muted-foreground">68%</span>
		</div>
	);
}

function leftContent(view: ViewName, contextLabel: string | null): React.ReactNode {
	if (view === "editor" && contextLabel) {
		return (
			<>
				<StatusItem>{contextLabel}</StatusItem>
				<span className="text-muted-foreground/40">·</span>
				<StatusItem>main</StatusItem>
			</>
		);
	}
	return <StatusItem>main</StatusItem>;
}

function centerContent(view: ViewName): React.ReactNode {
	return (
		<>
			<PlanUsage />
			<span className="text-muted-foreground/40">·</span>
			<StatusItem>1h 24m Session</StatusItem>
			{view === "git" && (
				<>
					<span className="text-muted-foreground/40">·</span>
					<StatusItem>0↑ 0↓ · No changes pushed</StatusItem>
				</>
			)}
		</>
	);
}

function rightContent(view: ViewName, fileSize: string | null, language: string | null, clock: string): React.ReactNode {
	const parts: React.ReactNode[] = [];
	if (view === "editor" && fileSize) parts.push(<StatusItem key="size">Size: {fileSize}</StatusItem>);
	if (view === "editor" && language) parts.push(<StatusItem key="lang">{language}</StatusItem>);
	parts.push(<StatusItem key="clock">{clock}</StatusItem>);
	return parts.reduce<React.ReactNode[]>((acc, part, i) => {
		if (i > 0) acc.push(<span key={`sep-${i}`} className="text-muted-foreground/40">·</span>);
		acc.push(part);
		return acc;
	}, []);
}

export function StatusBar() {
	const [viewState] = useStore(viewStore);
	const [editorState] = useStore(editorStore);
	const clock = useSyncExternalStore(subscribeToClock, getClockSnapshot, getClockSnapshot);

	const activeFile = editorState.openFiles.find((f) => f.path === editorState.activeFilePath);
	const contextLabel = activeFile ? `Context: ${activeFile.name}` : null;
	const fileSize = activeFile ? formatBytes(new TextEncoder().encode(activeFile.content).length) : null;
	const language = activeFile?.language ?? null;

	return (
		<footer className="status-bar">
			<StatusGroup className="status-bar-left">{leftContent(viewState.activeView, contextLabel)}</StatusGroup>
			<StatusGroup className="status-bar-center">{centerContent(viewState.activeView)}</StatusGroup>
			<StatusGroup className="status-bar-right">{rightContent(viewState.activeView, fileSize, language, clock)}</StatusGroup>
		</footer>
	);
}
