/**
 * Commit panel — message textarea + commit button.
 * Sloth icon, action buttons (+, undo, branch), violet Commit button.
 * @see designs/mockups/git-view.md
 */

import { useCallback, useState, type KeyboardEvent } from 'react'
import { Plus, Undo, BranchDown } from 'reicon-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { LazierLogo } from '../lazier-logo'

interface CommitPanelProps {
  message: string
  onMessageChange: (message: string) => void
  onCommit: () => void
  canCommit: boolean
  onStageAll: () => void
  onUndo: () => void
  hasStagedFiles: boolean
}

export function CommitPanel({ message, onMessageChange, onCommit, canCommit, onStageAll, onUndo, hasStagedFiles }: CommitPanelProps) {
  const [isFocused, setIsFocused] = useState(false)

  const handleKeyDown = useCallback((e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      if (canCommit) onCommit()
    }
  }, [canCommit, onCommit])

  const handleInput = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onMessageChange(e.target.value)
    const el = e.target
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }, [onMessageChange])

  return (
    <div className="border-t border-border bg-background p-3">
      <div className={cn(
        'flex flex-col gap-2 rounded-xl border bg-muted/30 p-3 transition-colors',
        isFocused ? 'border-ring' : 'border-border',
      )}>
        <div className="flex items-start gap-2">
          <LazierLogo className="mt-1 size-5 shrink-0" />
          <Textarea
            value={message}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Write a commit message..."
            className="min-h-16 resize-none border-none bg-transparent text-sm shadow-none outline-none placeholder:text-muted-foreground focus-visible:ring-0"
          />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon-sm" onClick={onStageAll} title="Stage all changes">
              <Plus className="size-4" />
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={onUndo} disabled={!hasStagedFiles} title="Undo last commit">
              <Undo className="size-4" />
            </Button>
            <Button variant="ghost" size="icon-sm" title="Create branch">
              <BranchDown className="size-4" />
            </Button>
          </div>
          <Button
            onClick={onCommit}
            disabled={!canCommit}
            className={cn(
              'bg-primary text-primary-foreground hover:bg-primary/80',
              !canCommit && 'cursor-not-allowed opacity-50',
            )}
          >
            Commit
          </Button>
        </div>
      </div>
    </div>
  )
}
