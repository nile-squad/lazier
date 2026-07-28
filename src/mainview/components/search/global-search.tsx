/**
 * Global search — Cmd+K modal only. No persistent footer bar.
 */

import { useState, useEffect, useCallback, useMemo } from 'react'
import { Files, MessageCircle, Profile, ArrowDown, ArrowUp, ArrowDownLeft } from 'reicon-react'
import {
  CommandDialog, CommandInput, CommandList, CommandEmpty,
  CommandGroup, CommandItem, CommandShortcut,
} from '@/components/ui/command'
import { Kbd } from '@/components/ui/kbd'
import { searchFiles, readFile } from '@/mainview/lib/rpc-client'
import { useStore } from '@/mainview/lib/crax/store'
import { editorStore, openFile, detectLanguage } from '@/mainview/stores/editor-store'
import { chatStore, setActiveChat } from '@/mainview/stores/chat-store'
import { viewStore } from '@/mainview/stores/view-store'
import type { ViewName } from '@/shared/types'

const AGENTS = [
  { name: 'Lead', description: 'Planning, coordination, architecture' },
  { name: 'Backend', description: 'API, infrastructure, database' },
  { name: 'Frontend', description: 'React, UI, accessibility' },
  { name: 'Context', description: 'Code search, retrieval, docs' },
  { name: 'QA', description: 'Testing, verification, edge cases' },
] as const

export function GlobalSearch() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [fileResults, setFileResults] = useState<string[]>([])
  const [editorState] = useStore(editorStore)
  const [chatState] = useStore(chatStore)

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    if (!open) {
      setQuery('')
      setFileResults([])
      return
    }
    if (query.length < 2) {
      setFileResults([])
      return
    }

    const debounce = setTimeout(async () => {
      setIsSearching(true)
      const result = await searchFiles({ query, cwd: editorState.workspaceRoot })
      if (result.isOk) setFileResults(result.value.slice(0, 10))
      setIsSearching(false)
    }, 150)

    return () => clearTimeout(debounce)
  }, [query, open, editorState.workspaceRoot])

  const chatResults = useMemo(() => {
    if (query.length < 1) return []
    const lower = query.toLowerCase()
    return chatState.chats
      .filter((c) => !c.isArchived && c.title.toLowerCase().includes(lower))
      .slice(0, 5)
  }, [chatState.chats, query])

  const handleSelectFile = useCallback(async (path: string) => {
    const result = await readFile({ path })
    if (result.isOk) {
      openFile({
        path,
        name: path.split('/').pop() ?? path,
        content: result.value,
        language: detectLanguage({ filename: path }),
      })
      viewStore.value = { activeView: 'editor' as ViewName }
    }
    setOpen(false)
  }, [])

  const handleSelectChat = useCallback((chatId: string) => {
    setActiveChat({ chatId })
    viewStore.value = { activeView: 'chats' as ViewName }
    setOpen(false)
  }, [])

  const handleSelectAgent = useCallback((agentName: string) => {
    viewStore.value = { activeView: 'chats' as ViewName }
    chatStore.update((prev) => ({
      ...prev,
      activeAgent: agentName.toLowerCase() as typeof prev.activeAgent,
    }))
    setOpen(false)
  }, [])

  const agentItems = useMemo(() => {
    if (query.length < 1) return AGENTS
    const lower = query.toLowerCase()
    return AGENTS.filter((a) => a.name.toLowerCase().includes(lower))
  }, [query])

  if (!open) return null

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="Global Search"
      description="Search files, chats, and agents"
    >
      <CommandInput
        value={query}
        onValueChange={setQuery}
        placeholder="Search files, chats, agents..."
      />
      <CommandList>
        <CommandEmpty>
          {isSearching ? 'Searching...' : 'No results found.'}
        </CommandEmpty>

        {fileResults.length > 0 && (
          <CommandGroup heading="Files">
            {fileResults.map((path) => (
              <CommandItem key={`file-${path}`} onSelect={() => handleSelectFile(path)}>
                <Files className="size-4 text-muted-foreground" />
                <span className="truncate">{path.split('/').pop()}</span>
                <CommandShortcut className="max-w-[200px] truncate text-xs text-muted-foreground">
                  {path}
                </CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {chatResults.length > 0 && (
          <CommandGroup heading="Chats">
            {chatResults.map((chat) => (
              <CommandItem key={`chat-${chat.id}`} onSelect={() => handleSelectChat(chat.id)}>
                <MessageCircle className="size-4 text-muted-foreground" />
                <span className="truncate">{chat.title}</span>
                <CommandShortcut className="text-xs text-muted-foreground">
                  {chat.agent} · {chat.status}
                </CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {agentItems.length > 0 && (
          <CommandGroup heading="Agents">
            {agentItems.map((agent) => (
              <CommandItem key={`agent-${agent.name}`} onSelect={() => handleSelectAgent(agent.name)}>
                <Profile className="size-4 text-muted-foreground" />
                <span>{agent.name}</span>
                <CommandShortcut className="text-xs text-muted-foreground">
                  {agent.description}
                </CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>

      <div className="flex items-center gap-3 border-t border-border px-3 py-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <ArrowUp className="size-3" /><ArrowDown className="size-3" /> navigate
        </span>
        <span className="flex items-center gap-1">
          <ArrowDownLeft className="size-3" /> select
        </span>
        <span className="flex items-center gap-1">
          <Kbd>esc</Kbd> close
        </span>
      </div>
    </CommandDialog>
  )
}
