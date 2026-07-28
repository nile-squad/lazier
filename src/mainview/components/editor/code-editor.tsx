/**
 * Code editor — CodeMirror 6 integration with syntax highlighting,
 * line numbers, and Cmd+S save via writeFile RPC.
 * basicSetup bundles all core extensions (line numbers, history, brackets, etc).
 * @see designs/mockups/editor-view.md
 */

import { useEffect, useRef, useCallback } from 'react';
import { EditorView, keymap } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { basicSetup } from 'codemirror';
import { Files } from 'reicon-react';
import { cn } from '@/lib/utils';
import { useStore } from '../../lib/crax/store';
import { editorStore, updateFileContent, markFileSaved } from '../../stores/editor-store';
import { writeFile } from '../../lib/rpc-client';

const editorTheme = EditorView.theme({
  '&': {
    height: '100%',
    fontSize: '13px',
  },
  '.cm-scroller': {
    overflow: 'auto',
    fontFamily: 'var(--font-mono, ui-monospace, monospace)',
  },
  '.cm-gutters': {
    backgroundColor: 'transparent',
    border: 'none',
    color: 'var(--muted-foreground)',
  },
  '.cm-activeLine': {
    backgroundColor: 'oklch(from var(--accent) l c h / 0.1)',
  },
  '.cm-selectionBackground': {
    backgroundColor: 'oklch(from var(--primary) l c h / 0.25)',
  },
  '&.cm-focused .cm-selectionBackground': {
    backgroundColor: 'oklch(from var(--primary) l c h / 0.3)',
  },
  '.cm-cursor': {
    borderLeftColor: 'var(--foreground)',
  },
});

function buildExtensions({ onSave, onChange }: { onSave: () => void; onChange: (content: string) => void }) {
  return [
    basicSetup,
    editorTheme,
    keymap.of([
      {
        key: 'Mod-s',
        run: () => {
          onSave();
          return true;
        },
      },
    ]),
    EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        onChange(update.state.doc.toString());
      }
    }),
  ];
}

export function CodeEditor() {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const [state] = useStore(editorStore);

  const activeFile = state.openFiles.find((f) => f.path === state.activeFilePath);

  const saveCurrentFile = useCallback(async () => {
    if (!activeFile || !activeFile.isDirty) return;
    const result = await writeFile({ path: activeFile.path, content: activeFile.content });
    if (result.isOk) {
      markFileSaved({ path: activeFile.path });
    }
  }, [activeFile]);

  const handleChange = useCallback((content: string) => {
    if (activeFile) {
      updateFileContent({ path: activeFile.path, content });
    }
  }, [activeFile]);

  useEffect(() => {
    if (!containerRef.current || !activeFile) return;

    const view = new EditorView({
      state: EditorState.create({
        doc: activeFile.content,
        extensions: buildExtensions({ onSave: saveCurrentFile, onChange: handleChange }),
      }),
      parent: containerRef.current,
    });

    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [activeFile?.path]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view || !activeFile) return;
    const currentContent = view.state.doc.toString();
    if (currentContent !== activeFile.content) {
      view.dispatch({
        changes: { from: 0, to: currentContent.length, insert: activeFile.content },
      });
    }
  }, [activeFile?.content, activeFile?.path]);

  if (!activeFile) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 bg-[var(--editor-surface)] px-6 text-center">
        <div className="flex size-12 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--shell-top)]">
          <Files className="size-5 text-primary/70" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">No file open</p>
          <p className="max-w-xs text-xs text-muted-foreground">
            Pick a file from the explorer on the left to start editing.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className={cn('h-full w-full overflow-hidden')} />
  );
}
