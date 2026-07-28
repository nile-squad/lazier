/**
 * Activity navigation — 5 destinations, settings pinned to bottom.
 * Always dark per design-decisions. Cmd+1..5 switches views.
 * @see designs/mockups/global-shell.md
 */

import { useEffect } from "react";
import { Files, ChatDots, BranchDown, Puzzle, Settings } from "reicon-react";
import { cn } from "@/lib/utils";
import { viewStore } from "../../stores/view-store";
import { useStore } from "../../lib/crax/store";
import type { ViewName } from "@/shared/types";

interface NavItem {
	view: ViewName;
	label: string;
	icon: typeof Files;
	shortcut: number;
}

const MAIN_NAV: NavItem[] = [
	{ view: "editor", label: "Editor", icon: Files, shortcut: 1 },
	{ view: "chats", label: "Chats", icon: ChatDots, shortcut: 2 },
	{ view: "git", label: "Git", icon: BranchDown, shortcut: 3 },
	{ view: "plugins", label: "Plugins & Agents", icon: Puzzle, shortcut: 4 },
];

const SETTINGS_NAV: NavItem = {
	view: "settings",
	label: "Settings",
	icon: Settings,
	shortcut: 5,
};

const ALL_NAV = [...MAIN_NAV, SETTINGS_NAV];

function NavButton({ item, isActive }: { item: NavItem; isActive: boolean }) {
	const Icon = item.icon;
	return (
		<button
			type="button"
			onClick={() => {
				viewStore.value = { activeView: item.view };
			}}
			className={cn(
				"flex size-10 items-center justify-center rounded-lg transition-colors",
				"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b3fc4]/50",
				isActive
					? "text-[var(--activity-active-fg)] shadow-sm"
					: "text-[var(--activity-fg)] hover:bg-white/5 hover:text-foreground",
			)}
			style={isActive ? { backgroundColor: 'var(--activity-active-bg)' } : undefined}
			title={`${item.label} (⌘${item.shortcut})`}
		>
			<Icon className="size-5" />
		</button>
	);
}

export function Sidebar() {
	const [state] = useStore(viewStore);

	useEffect(() => {
		function handleKeyDown(e: KeyboardEvent) {
			const isMod = e.metaKey || e.ctrlKey;
			if (!isMod) return;
			const item = ALL_NAV.find((n) => n.shortcut === Number(e.key));
			if (!item) return;
			e.preventDefault();
			viewStore.value = { activeView: item.view };
		}
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, []);

	return (
		<nav
			className="activity-nav flex w-[52px] shrink-0 flex-col items-center gap-1 border-r py-2"
			style={{
				backgroundColor: "var(--activity-bg)",
				borderColor: "var(--activity-border)",
			}}
		>
			{MAIN_NAV.map((item) => (
				<NavButton key={item.view} item={item} isActive={state.activeView === item.view} />
			))}
			<div className="mt-auto">
				<NavButton item={SETTINGS_NAV} isActive={state.activeView === SETTINGS_NAV.view} />
			</div>
		</nav>
	);
}
