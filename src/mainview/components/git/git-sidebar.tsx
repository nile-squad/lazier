/**
 * Git sidebar — branches, changes (staged/unstaged), commit history.
 * Three sections with collapsible groups and active state indicators.
 * @see designs/mockups/git-view.md
 */

import { useState } from 'react'
import { Check, ChevronDown, ChevronRight, Clock } from 'reicon-react'
import { cn } from '@/lib/utils'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import type { GitFileChange } from '@/shared/types'

interface Branch {
  name: string
  isActive: boolean
  ahead: number
  behind: number
  shortHash: string
}

interface Commit {
  id: string
  message: string
  author: string
  time: string
  isHead: boolean
}

interface GitSidebarProps {
  branches: Branch[]
  staged: GitFileChange[]
  unstaged: GitFileChange[]
  history: Commit[]
  onSelectBranch?: (name: string) => void
  onSelectFile?: (path: string) => void
  onStageFile?: (path: string) => void
  onUnstageFile?: (path: string) => void
}

const STATUS_STYLES: Record<string, string> = {
  modified: 'bg-yellow-500/10 text-yellow-500',
  added: 'bg-green-500/10 text-green-500',
  deleted: 'bg-red-500/10 text-red-500',
  renamed: 'bg-blue-500/10 text-blue-500',
}

const STATUS_LABELS: Record<string, string> = {
  modified: 'M',
  added: 'A',
  deleted: 'D',
  renamed: 'R',
}

function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffMins < 1) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays} days ago`
  return date.toLocaleDateString()
}

function BranchItem({ branch, onSelect }: { branch: Branch; onSelect?: (name: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(branch.name)}
      className={cn(
        'flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left transition-colors',
        branch.isActive
          ? 'bg-sidebar-accent text-sidebar-accent-foreground'
          : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground',
      )}
    >
      <span className="size-3.5 shrink-0">
        {branch.isActive && <Check className="size-3.5 text-primary" />}
      </span>
      <span className="truncate text-sm">{branch.name}</span>
      <span className="ml-auto flex items-center gap-1">
        {branch.ahead > 0 && (
          <Badge variant="outline" className="h-4 px-1 text-[10px] text-green-500">
            {branch.ahead} ahead
          </Badge>
        )}
        {branch.behind > 0 && (
          <Badge variant="outline" className="h-4 px-1 text-[10px] text-red-500">
            {branch.behind} behind
          </Badge>
        )}
      </span>
    </button>
  )
}

function ChangeItem({ change, onSelect, onStage }: { change: GitFileChange; onSelect?: (path: string) => void; onStage?: (path: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => {
        onStage?.(change.path)
        onSelect?.(change.path)
      }}
      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1 text-left text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
    >
      <Badge variant="secondary" className={cn('h-4 w-4 shrink-0 p-0 text-[10px] font-medium', STATUS_STYLES[change.status])}>
        {STATUS_LABELS[change.status]}
      </Badge>
      <span className="truncate text-xs">{change.path}</span>
    </button>
  )
}

function CommitItem({ commit }: { commit: Commit }) {
  return (
    <div className="flex gap-2 rounded-lg px-2.5 py-2 text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground">
      <Avatar size="sm" className="mt-0.5 shrink-0">
        <AvatarFallback>{commit.author[0]}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-xs font-medium text-sidebar-foreground">{commit.message}</span>
          {commit.isHead && (
            <Badge variant="default" className="h-4 shrink-0 px-1 text-[10px]">
              HEAD
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <span>{commit.author}</span>
          <span>·</span>
          <Clock className="size-2.5" />
          <span>{formatRelativeTime(commit.time)}</span>
        </div>
      </div>
    </div>
  )
}

export function GitSidebar({ branches, staged, unstaged, history, onSelectBranch, onSelectFile, onStageFile, onUnstageFile }: GitSidebarProps) {
  const [stagedOpen, setStagedOpen] = useState(true)
  const [unstagedOpen, setUnstagedOpen] = useState(true)

  return (
    <aside className="flex h-full w-64 flex-col border-r border-sidebar-border bg-sidebar">
      {/* Branches */}
      <div className="border-b border-sidebar-border">
        <h3 className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Branches
        </h3>
        <div className="space-y-0.5 px-1 pb-2">
          {branches.map((branch) => (
            <BranchItem key={branch.name} branch={branch} onSelect={onSelectBranch} />
          ))}
        </div>
      </div>

      {/* Changes */}
      <div className="border-b border-sidebar-border">
        <h3 className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Changes ({staged.length + unstaged.length})
        </h3>
        {staged.length > 0 && (
          <Collapsible open={stagedOpen} onOpenChange={setStagedOpen} className="px-1 pb-1">
            <CollapsibleTrigger className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-muted-foreground hover:text-sidebar-foreground">
              {stagedOpen ? <ChevronDown className="size-3" /> : <ChevronRight className="size-3" />}
              <span>Staged</span>
              <Badge variant="secondary" className="ml-auto h-4 px-1 text-[10px]">
                {staged.length}
              </Badge>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-0.5">
              {staged.map((change) => (
                <ChangeItem key={change.path} change={change} onSelect={onSelectFile} onStage={onUnstageFile} />
              ))}
            </CollapsibleContent>
          </Collapsible>
        )}
        {unstaged.length > 0 && (
          <Collapsible open={unstagedOpen} onOpenChange={setUnstagedOpen} className="px-1 pb-1">
            <CollapsibleTrigger className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-muted-foreground hover:text-sidebar-foreground">
              {unstagedOpen ? <ChevronDown className="size-3" /> : <ChevronRight className="size-3" />}
              <span>Unstaged</span>
              <Badge variant="secondary" className="ml-auto h-4 px-1 text-[10px]">
                {unstaged.length}
              </Badge>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-0.5">
              {unstaged.map((change) => (
                <ChangeItem key={change.path} change={change} onSelect={onSelectFile} onStage={onStageFile} />
              ))}
            </CollapsibleContent>
          </Collapsible>
        )}
        {staged.length === 0 && unstaged.length === 0 && (
          <p className="px-3 pb-2 text-xs text-muted-foreground">No changes</p>
        )}
      </div>

      {/* History */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <h3 className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          History
        </h3>
        <ScrollArea className="flex-1 px-1 pb-2">
          <div className="space-y-0.5">
            {history.map((commit) => (
              <CommitItem key={commit.id} commit={commit} />
            ))}
            {history.length === 0 && (
              <p className="px-2.5 py-2 text-xs text-muted-foreground">No history</p>
            )}
          </div>
        </ScrollArea>
      </div>
    </aside>
  )
}
