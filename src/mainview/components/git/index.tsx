/**
 * Git view — sidebar + diff viewer + commit panel.
 * Wires the three Git sub-components together, manages git state
 * via the RPC client (gitStatus, gitDiff, gitCommit, gitStage, gitUnstage, gitHistory).
 * @see designs/mockups/git-view.md
 */

import { useState, useEffect, useCallback } from 'react'
import { GitSidebar } from './git-sidebar'
import { DiffViewer } from './diff-viewer'
import { CommitPanel } from './commit-panel'
import { gitStatus, gitDiff, gitCommit, gitStage, gitUnstage, gitHistory } from '@/mainview/lib/rpc-client'
import { useStore } from '@/mainview/lib/crax/store'
import { editorStore } from '@/mainview/stores/editor-store'
import type { GitStatus } from '@/shared/types'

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

export function GitView() {
  const [editorState] = useStore(editorStore)
  const cwd = editorState.workspaceRoot || process.cwd()
  const [status, setStatus] = useState<GitStatus | null>(null)
  const [selectedFile, setSelectedFile] = useState<string | null>(null)
  const [diff, setDiff] = useState('')
  const [diffMode, setDiffMode] = useState<'unified' | 'split'>('unified')
  const [message, setMessage] = useState('')
  const [history, setHistory] = useState<Commit[]>([])

  const refreshStatus = useCallback(() => {
    gitStatus({ cwd }).then((result) => {
      if (result.isOk) setStatus(result.value)
    })
  }, [cwd])

  const refreshHistory = useCallback(() => {
    gitHistory({ cwd, limit: 20 }).then((result) => {
      if (result.isOk) {
        setHistory(result.value.map((c, i) => ({ ...c, isHead: i === 0 })))
      }
    })
  }, [cwd])

  useEffect(() => {
    refreshStatus()
    refreshHistory()
  }, [refreshStatus, refreshHistory])

  useEffect(() => {
    if (!selectedFile) {
      setDiff('')
      return
    }
    gitDiff({ cwd, ref: selectedFile }).then((result) => {
      if (result.isOk) setDiff(result.value)
    })
  }, [selectedFile, cwd])

  const handleStageFile = useCallback((path: string) => {
    gitStage({ cwd, path }).then((result) => {
      if (result.isOk) refreshStatus()
    })
  }, [cwd, refreshStatus])

  const handleUnstageFile = useCallback((path: string) => {
    gitUnstage({ cwd, path }).then((result) => {
      if (result.isOk) refreshStatus()
    })
  }, [cwd, refreshStatus])

  const handleStageAll = useCallback(() => {
    gitStage({ cwd, path: '.' }).then((result) => {
      if (result.isOk) refreshStatus()
    })
  }, [cwd, refreshStatus])

  const handleUndo = useCallback(() => {
    gitUnstage({ cwd, path: '.' }).then((result) => {
      if (result.isOk) refreshStatus()
    })
  }, [cwd, refreshStatus])

  const handleCommit = useCallback(() => {
    if (!message.trim()) return
    gitCommit({ cwd, message: message.trim() }).then((result) => {
      if (result.isOk) {
        setMessage('')
        refreshStatus()
        refreshHistory()
      }
    })
  }, [message, cwd, refreshStatus, refreshHistory])

  const branches: Branch[] = status
    ? [{ name: status.branch, isActive: true, ahead: status.ahead, behind: status.behind, shortHash: 'a1b2c3d' }]
    : []

  return (
    <div className="flex h-full">
      <GitSidebar
        branches={branches}
        staged={status?.staged ?? []}
        unstaged={status?.unstaged ?? []}
        history={history}
        onSelectFile={setSelectedFile}
        onStageFile={handleStageFile}
        onUnstageFile={handleUnstageFile}
      />
      <div className="flex flex-1 flex-col">
        <div className="flex-1 overflow-hidden">
          <DiffViewer
            diff={diff}
            filePath={selectedFile ?? undefined}
            mode={diffMode}
            onModeChange={setDiffMode}
          />
        </div>
        <CommitPanel
          message={message}
          onMessageChange={setMessage}
          onCommit={handleCommit}
          canCommit={message.trim().length > 0 && (status?.staged.length ?? 0) > 0}
          onStageAll={handleStageAll}
          onUndo={handleUndo}
          hasStagedFiles={(status?.staged.length ?? 0) > 0}
        />
      </div>
    </div>
  )
}
