/**
 * Diff viewer — unified/split diff display with line numbers and
 * red/green highlighting for removals/additions. Parses raw unified
 * diff output from gitDiff RPC.
 * @see designs/mockups/git-view.md
 */

import { useState, useMemo, useCallback } from 'react'
import { Copy, File } from 'reicon-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'

interface DiffViewerProps {
  diff: string
  filePath?: string
  mode: 'unified' | 'split'
  onModeChange: (mode: 'unified' | 'split') => void
}

interface DiffLine {
  type: 'header' | 'hunk' | 'context' | 'removed' | 'added'
  oldLineNumber?: number
  newLineNumber?: number
  content: string
}

function parseDiff(rawDiff: string): DiffLine[] {
  const lines = rawDiff.split('\n')
  const result: DiffLine[] = []
  let oldLine = 0
  let newLine = 0

  for (const line of lines) {
    if (line.startsWith('diff --git') || line.startsWith('index ') || line.startsWith('---') || line.startsWith('+++')) {
      result.push({ type: 'header', content: line })
    } else if (line.startsWith('@@')) {
      const match = line.match(/@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/)
      if (match) {
        oldLine = Number.parseInt(match[1], 10)
        newLine = Number.parseInt(match[2], 10)
      }
      result.push({ type: 'hunk', content: line })
    } else if (line.startsWith('-')) {
      result.push({ type: 'removed', oldLineNumber: oldLine, content: line.slice(1) })
      oldLine++
    } else if (line.startsWith('+')) {
      result.push({ type: 'added', newLineNumber: newLine, content: line.slice(1) })
      newLine++
    } else if (line.startsWith(' ')) {
      result.push({ type: 'context', oldLineNumber: oldLine, newLineNumber: newLine, content: line.slice(1) })
      oldLine++
      newLine++
    } else {
      result.push({ type: 'context', content: line })
    }
  }

  return result
}

function LineNumber({ num }: { num?: number }) {
  return (
    <span className="inline-block w-10 shrink-0 select-none pr-2 text-right text-muted-foreground tabular-nums">
      {num}
    </span>
  )
}

function DiffLineRow({ line }: { line: DiffLine }) {
  if (line.type === 'header') {
    return (
      <div className="bg-muted/50 px-4 py-1 text-xs text-muted-foreground">
        {line.content}
      </div>
    )
  }

  if (line.type === 'hunk') {
    return (
      <div className="bg-blue-500/10 px-4 py-1 text-xs text-blue-500">
        {line.content}
      </div>
    )
  }

  return (
    <div className={cn('flex font-mono text-xs', line.type === 'removed' && 'bg-red-500/10', line.type === 'added' && 'bg-green-500/10')}>
      <LineNumber num={line.oldLineNumber} />
      <LineNumber num={line.newLineNumber} />
      <span className={cn('w-4 shrink-0 select-none', line.type === 'removed' && 'text-red-500', line.type === 'added' && 'text-green-500')}>
        {line.type === 'removed' ? '-' : line.type === 'added' ? '+' : ''}
      </span>
      <span className="flex-1 whitespace-pre-wrap break-all">{line.content}</span>
    </div>
  )
}

function UnifiedView({ lines }: { lines: DiffLine[] }) {
  return (
    <div>
      {lines.map((line, i) => (
        <DiffLineRow key={i} line={line} />
      ))}
    </div>
  )
}

function SplitView({ lines }: { lines: DiffLine[] }) {
  return (
    <div className="flex">
      {/* Left pane — old file */}
      <div className="flex-1 border-r border-border">
        {lines.map((line, i) => {
          if (line.type === 'header' || line.type === 'hunk') {
            return (
              <div key={i} className={cn('px-4 py-1 text-xs', line.type === 'header' ? 'bg-muted/50 text-muted-foreground' : 'bg-blue-500/10 text-blue-500')}>
                {line.content}
              </div>
            )
          }
          if (line.type === 'added') {
            return <div key={i} className="h-5 bg-muted/20" />
          }
          return (
            <div key={i} className={cn('flex font-mono text-xs', line.type === 'removed' && 'bg-red-500/10')}>
              <LineNumber num={line.oldLineNumber} />
              <span className={cn('w-4 shrink-0 select-none', line.type === 'removed' && 'text-red-500')}>
                {line.type === 'removed' ? '-' : ''}
              </span>
              <span className="flex-1 whitespace-pre-wrap break-all">{line.content}</span>
            </div>
          )
        })}
      </div>
      {/* Right pane — new file */}
      <div className="flex-1">
        {lines.map((line, i) => {
          if (line.type === 'header' || line.type === 'hunk') {
            return (
              <div key={i} className={cn('px-4 py-1 text-xs', line.type === 'header' ? 'bg-muted/50 text-muted-foreground' : 'bg-blue-500/10 text-blue-500')}>
                {line.content}
              </div>
            )
          }
          if (line.type === 'removed') {
            return <div key={i} className="h-5 bg-muted/20" />
          }
          return (
            <div key={i} className={cn('flex font-mono text-xs', line.type === 'added' && 'bg-green-500/10')}>
              <LineNumber num={line.newLineNumber} />
              <span className={cn('w-4 shrink-0 select-none', line.type === 'added' && 'text-green-500')}>
                {line.type === 'added' ? '+' : ''}
              </span>
              <span className="flex-1 whitespace-pre-wrap break-all">{line.content}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function DiffViewer({ diff, filePath, mode, onModeChange }: DiffViewerProps) {
  const [copied, setCopied] = useState(false)

  const lines = useMemo(() => parseDiff(diff), [diff])

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(diff)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [diff])

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex items-center gap-2 border-b border-border px-3 py-1.5">
        {filePath && (
          <div className="flex items-center gap-1.5 text-sm">
            <File className="size-4 text-muted-foreground" />
            <span className="text-foreground">{filePath}</span>
          </div>
        )}
        <div className="ml-auto flex items-center gap-1">
          <Button variant={mode === 'unified' ? 'secondary' : 'ghost'} size="xs" onClick={() => onModeChange('unified')}>
            Unified
          </Button>
          <Button variant={mode === 'split' ? 'secondary' : 'ghost'} size="xs" onClick={() => onModeChange('split')}>
            Split
          </Button>
          <Tooltip>
            <TooltipTrigger>
              <Button variant="ghost" size="icon-sm" onClick={handleCopy} title="Copy diff">
                <Copy className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{copied ? 'Copied!' : 'Copy diff'}</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* Diff content */}
      <ScrollArea className="flex-1">
        {lines.length === 0 ? (
          <div className="flex h-full items-center justify-center p-8 text-sm text-muted-foreground">
            Select a file to view its diff
          </div>
        ) : mode === 'unified' ? (
          <UnifiedView lines={lines} />
        ) : (
          <SplitView lines={lines} />
        )}
      </ScrollArea>
    </div>
  )
}
