/**
 * Plugin list — MVP stub. Marketplace experience deferred to V1.1.
 * @see docs/internal/prd.md (Plugins section)
 */

import { CloudDownload, Puzzle } from 'reicon-react'

export function PluginList() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 text-muted-foreground">
      <Puzzle className="size-12 opacity-40" />
      <h2 className="text-base font-semibold text-foreground">Plugins</h2>
      <p className="max-w-xs text-center text-sm">
        Extend Lazier with community plugins. Marketplace coming soon.
      </p>
      <button
        type="button"
        aria-disabled="true"
        className="flex cursor-not-allowed items-center gap-2 rounded-lg border border-border bg-muted px-4 py-2 text-sm text-muted-foreground opacity-60"
      >
        <CloudDownload className="size-4" />
        Browse Marketplace
      </button>
    </div>
  )
}
