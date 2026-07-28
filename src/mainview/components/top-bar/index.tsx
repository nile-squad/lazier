/**
 * Top bar — logo, project selector, branch, preview, layout toggles, avatar.
 * @see designs/mockups/global-shell.md
 */

import { Play, SidebarLeft, SidebarBottom, ChevronDown, Search } from "reicon-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Kbd } from "@/components/ui/kbd";
import { LazierLogo } from "../lazier-logo";

function TopBarButton({
	className,
	children,
	...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
	return (
		<button
			type="button"
			className={cn(
				"flex items-center justify-center rounded-md text-muted-foreground transition-colors",
				"hover:bg-accent hover:text-foreground",
				"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
				className,
			)}
			{...props}
		>
			{children}
		</button>
	);
}

function BranchIcon() {
	return (
		<svg viewBox="0 0 16 16" className="size-3.5 shrink-0 opacity-70" fill="none" stroke="currentColor" strokeWidth="1.5">
			<circle cx="4" cy="3" r="2" />
			<circle cx="12" cy="5" r="2" />
			<circle cx="4" cy="13" r="2" />
			<path d="M4 5v6M6 5h4a2 2 0 012 2v2" />
		</svg>
	);
}

export function TopBar() {
	return (
		<header className="flex h-10 shrink-0 items-center border-b border-[var(--border)] bg-[var(--shell-top)] px-3">
			<div className="flex shrink-0 items-center gap-2">
				<LazierLogo className="size-6" />
				<span className="text-sm font-semibold text-foreground">Lazier</span>
			</div>

			<div className="hidden h-5 w-px bg-border sm:block" />

			<div className="flex min-w-0 items-center gap-0.5">
				<button
					type="button"
					className="flex max-w-[140px] items-center gap-1 rounded-md px-2 py-1 text-sm font-medium text-foreground hover:bg-accent"
				>
					<span className="truncate">lazier-app</span>
					<ChevronDown className="size-3 shrink-0 text-muted-foreground" />
				</button>
				<button
					type="button"
					className="flex items-center gap-1 rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
				>
					<BranchIcon />
					<span>main</span>
					<ChevronDown className="size-3 shrink-0 opacity-60" />
				</button>
			</div>

			<div className="ml-auto flex items-center gap-1">
				<button
					type="button"
					className="hidden items-center gap-2 rounded-md border border-border bg-muted/40 px-2.5 py-1 text-xs text-muted-foreground hover:bg-muted md:flex"
					onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))}
				>
					<Search className="size-3.5" />
					<span>Search</span>
					<Kbd className="text-[10px]">⌘K</Kbd>
				</button>
				<TopBarButton className="gap-1.5 px-2.5 py-1 text-xs font-medium" title="Preview">
					<Play className="size-3.5" />
					<span className="hidden sm:inline">Preview</span>
				</TopBarButton>
				<TopBarButton className="size-8" title="Toggle left panel">
					<SidebarLeft className="size-4" />
				</TopBarButton>
				<TopBarButton className="size-8" title="Toggle bottom panel">
					<SidebarBottom className="size-4" />
				</TopBarButton>
				<Avatar size="sm" className="ml-0.5 size-7 border border-border">
					<AvatarFallback className="bg-primary/20 text-[11px] font-semibold text-primary">R</AvatarFallback>
				</Avatar>
			</div>
		</header>
	);
}
