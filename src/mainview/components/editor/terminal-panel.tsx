/**
 * Terminal panel — xterm.js integration with tabbed interface
 * (Terminal, Insights, Output). Spawns PTY shell via spawnShell RPC,
 * streams output via shellOutput messages, forwards input via writeShell.
 * @see designs/mockups/editor-view.md
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { Terminal } from 'xterm';
import { cn } from '@/lib/utils';
import { useStore } from '../../lib/crax/store';
import { editorStore } from '../../stores/editor-store';
import { spawnShell, writeShell, killShell, resizeShell, onShellOutput } from '../../lib/rpc-client';

type TerminalTab = 'terminal' | 'insights' | 'output';

const TABS: { id: TerminalTab; label: string }[] = [
  { id: 'terminal', label: 'TERMINAL' },
  { id: 'insights', label: 'INSIGHTS' },
  { id: 'output', label: 'OUTPUT' },
];

function TerminalTabButton({ tab, isActive, onClick }: { tab: typeof TABS[number]; isActive: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'px-3 py-2 text-[11px] font-medium tracking-wide transition-colors',
        isActive
          ? 'border-b-2 border-primary text-foreground'
          : 'text-muted-foreground hover:text-foreground',
      )}
    >
      {tab.label}
    </button>
  );
}

function fitTerminal(term: Terminal, container: HTMLElement) {
  const charWidth = 7.2;
  const charHeight = 17;
  const cols = Math.floor(container.clientWidth / charWidth);
  const rows = Math.floor(container.clientHeight / charHeight);
  if (cols > 0 && rows > 0) {
    term.resize(cols, rows);
  }
}

function XTermInstance({ sessionId, workspaceRoot }: { sessionId: string; workspaceRoot: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const terminalRef = useRef<Terminal | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const term = new Terminal({
      theme: {
        background: '#0e0e16',
        foreground: '#e8e8ef',
        cursor: '#e8e8ef',
        selectionBackground: '#4D269C44',
        black: '#0a0a0f',
        red: '#e05252',
        green: '#6bc96b',
        yellow: '#d4a843',
        blue: '#6b8fd4',
        magenta: '#b86bd4',
        cyan: '#6bc4c4',
        white: '#e8e8ef',
      },
      fontFamily: 'var(--font-mono, ui-monospace, monospace)',
      fontSize: 13,
      cursorBlink: true,
      scrollback: 10000,
    });

    term.open(containerRef.current);
    fitTerminal(term, containerRef.current);

    // Forward user input to the PTY session
    term.onData((data) => {
      writeShell({ sessionId, data });
    });

    terminalRef.current = term;

    // Subscribe to shell output for this session
    const unsub = onShellOutput((sid, data) => {
      if (sid === sessionId) term.write(data);
    });

    const container = containerRef.current;
    const observer = new ResizeObserver(() => {
      if (container) {
        fitTerminal(term, container);
        resizeShell({ sessionId, cols: term.cols, rows: term.rows });
      }
    });
    observer.observe(container);

    return () => {
      unsub();
      observer.disconnect();
      term.dispose();
      terminalRef.current = null;
      killShell({ sessionId });
    };
  }, [sessionId, workspaceRoot]);

  return <div ref={containerRef} className="h-full w-full p-1" />;
}

function InsightsPanel() {
  return (
    <div className="flex h-full items-center justify-center p-4 text-muted-foreground">
      <p className="text-sm">AI-generated insights will appear here</p>
    </div>
  );
}

function OutputPanel() {
  return (
    <div className="flex h-full items-center justify-center p-4 text-muted-foreground">
      <p className="text-sm">Build and tool output will appear here</p>
    </div>
  );
}

export function TerminalPanel() {
  const [state] = useStore(editorStore);
  const [activeTab, setActiveTab] = useState<TerminalTab>('terminal');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [shellError, setShellError] = useState<string | null>(null);

  const initShell = useCallback(async () => {
    if (sessionId) return;
    setShellError(null);
    const result = await spawnShell({ cmd: 'bash', cwd: state.workspaceRoot });
    if (result.isOk) {
      setSessionId(result.value.sessionId);
      return;
    }
    setShellError('Terminal could not start. Try again from Settings or restart the app.');
  }, [sessionId, state.workspaceRoot]);

  useEffect(() => {
    if (activeTab === 'terminal' && !sessionId) {
      initShell();
    }
  }, [activeTab, sessionId, initShell]);

  return (
    <div className="flex h-full flex-col bg-editor-surface border-t border-[var(--border)]">
      <div className="flex items-center gap-0 border-b border-border px-2">
        {TABS.map((tab) => (
          <TerminalTabButton
            key={tab.id}
            tab={tab}
            isActive={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
          />
        ))}
      </div>
      <div className="flex-1 overflow-hidden">
        {activeTab === 'terminal' && sessionId && <XTermInstance sessionId={sessionId} workspaceRoot={state.workspaceRoot} />}
        {activeTab === 'terminal' && !sessionId && (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center">
            {shellError ? (
              <>
                <p className="text-sm text-muted-foreground">{shellError}</p>
                <button
                  type="button"
                  onClick={initShell}
                  className="rounded-md border border-[var(--border)] px-3 py-1.5 text-xs text-foreground hover:bg-accent"
                >
                  Retry
                </button>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Starting terminal…</p>
            )}
          </div>
        )}
        {activeTab === 'insights' && <InsightsPanel />}
        {activeTab === 'output' && <OutputPanel />}
      </div>
    </div>
  );
}
