/**
 * Editor state — open tabs, active file, dirty flags, file tree.
 * CRAX store backed. Shared across explorer, tabs, code-editor.
 */

import { createStore } from '../lib/crax/store'
import type { DirEntry } from '@/shared/types'

export interface OpenFile {
  path: string
  name: string
  content: string
  isDirty: boolean
  language: string
}

interface EditorState {
  openFiles: OpenFile[]
  activeFilePath: string | null
  expandedDirs: Set<string>
  dirCache: Record<string, DirEntry[]>
  searchQuery: string
  searchResults: string[]
  workspaceRoot: string
}

export const editorStore = createStore<EditorState>({
  openFiles: [],
  activeFilePath: null,
  expandedDirs: new Set<string>(),
  dirCache: {},
  searchQuery: '',
  searchResults: [],
  workspaceRoot: '',
})

export function openFile({ path, name, content, language }: { path: string; name: string; content: string; language: string }): void {
  editorStore.update((state) => {
    const existing = state.openFiles.find((f) => f.path === path);
    if (existing) {
      return { ...state, activeFilePath: path };
    }
    const newFile: OpenFile = { path, name, content, isDirty: false, language };
    return { ...state, openFiles: [...state.openFiles, newFile], activeFilePath: path };
  });
}

export function closeFile({ path }: { path: string }): void {
  editorStore.update((state) => {
    const openFiles = state.openFiles.filter((f) => f.path !== path);
    let activeFilePath = state.activeFilePath;
    if (state.activeFilePath === path) {
      const idx = state.openFiles.findIndex((f) => f.path === path);
      activeFilePath = openFiles[Math.min(idx, openFiles.length - 1)]?.path ?? null;
    }
    return { ...state, openFiles, activeFilePath };
  });
}

export function setActiveFile({ path }: { path: string }): void {
  editorStore.update((state) => ({ ...state, activeFilePath: path }));
}

export function updateFileContent({ path, content }: { path: string; content: string }): void {
  editorStore.update((state) => ({
    ...state,
    openFiles: state.openFiles.map((f) =>
      f.path === path ? { ...f, content, isDirty: true } : f
    ),
  }));
}

export function markFileSaved({ path }: { path: string }): void {
  editorStore.update((state) => ({
    ...state,
    openFiles: state.openFiles.map((f) =>
      f.path === path ? { ...f, isDirty: false } : f
    ),
  }));
}

export function toggleDir({ path }: { path: string }): void {
  editorStore.update((state) => {
    const expandedDirs = new Set(state.expandedDirs);
    if (expandedDirs.has(path)) {
      expandedDirs.delete(path);
    } else {
      expandedDirs.add(path);
    }
    return { ...state, expandedDirs };
  });
}

export function setDirChildren({ path, entries }: { path: string; entries: DirEntry[] }): void {
  editorStore.update((state) => ({
    ...state,
    dirCache: { ...state.dirCache, [path]: entries },
  }))
}

export function expandDir({ path }: { path: string }): void {
  editorStore.update((state) => {
    const expandedDirs = new Set(state.expandedDirs)
    expandedDirs.add(path)
    return { ...state, expandedDirs }
  })
}

export function setFileTree({ entries }: { entries: DirEntry[] }): void {
  editorStore.update((state) => ({
    ...state,
    dirCache: { ...state.dirCache, [state.workspaceRoot]: entries },
  }))
}

export function setSearchQuery({ query }: { query: string }): void {
  editorStore.update((state) => ({ ...state, searchQuery: query }));
}

export function setSearchResults({ results }: { results: string[] }): void {
  editorStore.update((state) => ({ ...state, searchResults: results }));
}

export function setWorkspaceRoot({ path }: { path: string }): void {
  editorStore.update((state) => ({
    ...state,
    workspaceRoot: path,
    dirCache: {},
    expandedDirs: new Set<string>(),
    searchQuery: '',
    searchResults: [],
  }));
}

export function detectLanguage({ filename }: { filename: string }): string {
  const ext = filename.split('.').pop()?.toLowerCase();
  const map: Record<string, string> = {
    ts: 'TypeScript',
    tsx: 'TypeScript React',
    js: 'JavaScript',
    jsx: 'JavaScript React',
    json: 'JSON',
    css: 'CSS',
    html: 'HTML',
    md: 'Markdown',
    mjs: 'JavaScript',
  };
  return map[ext ?? ''] ?? 'Plain Text';
}
