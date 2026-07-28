/**
 * Tab bar for open files — close button per tab, unsaved dot indicator.
 * @see designs/mockups/editor-view.md
 */

import { X, Files } from 'reicon-react';
import { cn } from '@/lib/utils';
import { useStore } from '../../lib/crax/store';
import { editorStore, setActiveFile, closeFile } from '../../stores/editor-store';

function TabCloseButton({ path }: { path: string }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        closeFile({ path });
      }}
      className="ml-1 rounded p-0.5 opacity-60 hover:bg-muted-foreground/20 hover:opacity-100"
    >
      <X className="size-3" />
    </button>
  );
}

function Tab({ path, name, isActive, isDirty }: { path: string; name: string; isActive: boolean; isDirty: boolean }) {
  return (
    <button
      type="button"
      onClick={() => setActiveFile({ path })}
      className={cn(
        'relative flex items-center gap-1.5 border-r border-[var(--border)] px-3 py-2 text-[13px] transition-colors',
        isActive
          ? 'bg-[var(--editor-surface)] text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-primary'
          : 'bg-[var(--shell-top)] text-muted-foreground hover:bg-accent/40 hover:text-foreground',
      )}
    >
      <Files className="size-3.5 shrink-0 opacity-70" />
      <span className="max-w-32 truncate">{name}</span>
      {isDirty && <span className="size-1.5 rounded-full bg-orange-400" />}
      <TabCloseButton path={path} />
    </button>
  );
}

export function EditorTabs() {
  const [state] = useStore(editorStore);

  if (state.openFiles.length === 0) return null;

  return (
    <div className="flex items-center overflow-x-auto border-b border-[var(--border)] bg-[var(--shell-top)]">
      {state.openFiles.map((file) => (
        <Tab
          key={file.path}
          path={file.path}
          name={file.name}
          isActive={state.activeFilePath === file.path}
          isDirty={file.isDirty}
        />
      ))}
    </div>
  );
}
