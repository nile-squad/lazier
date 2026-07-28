/**
 * Search tools — file and content search using @ff-labs/fff-bun.
 * Registered as delta-agents tools (stateless, no risk) since they
 * only provide reasoning context to agents without changing state.
 */

import { z } from 'zod'
import { Ok, Err } from 'slang-ts'
import type { Tool } from 'delta-agents'

const SearchFilesSchema = z.object({
  query: z.string(),
  cwd: z.string(),
})

const SearchContentSchema = z.object({
  query: z.string(),
  cwd: z.string(),
  mode: z.enum(['plain', 'regex', 'fuzzy']).optional(),
})

/**
 * Create search tools for the delta engine.
 * searchFiles: fuzzy file path search.
 * searchContent: grep-based content search with regex/fuzzy modes.
 */
export function createSearchTools(): Tool[] {
  const searchFiles: Tool = {
    name: 'search-files',
    description: 'Fuzzy search for files by name in the workspace. Returns matching file paths.',
    schema: SearchFilesSchema,
    fn: async ({ data }) => {
      const { query, cwd } = data as { query: string; cwd: string }
      try {
        const { FileFinder } = await import('@ff-labs/fff-bun')
        const finder = FileFinder.create({ basePath: cwd })
        if (!finder.ok) return Err(finder.error)
        await finder.value.waitForScan(5000)
        const search = finder.value.fileSearch(query)
        if (!search.ok) return Err(search.error)
        const paths = search.value.items.map((item: { relativePath: string }) => item.relativePath)
        return Ok(paths)
      } catch (error) {
        return Err(`File search failed: ${error instanceof Error ? error.message : String(error)}`)
      }
    },
  }

  const searchContent: Tool = {
    name: 'search-content',
    description: 'Search file contents using literal, regex, or fuzzy matching. Returns matching lines with file paths.',
    schema: SearchContentSchema,
    fn: async ({ data }) => {
      const { query, cwd, mode } = data as { query: string; cwd: string; mode?: 'plain' | 'regex' | 'fuzzy' }
      try {
        const { FileFinder } = await import('@ff-labs/fff-bun')
        const finder = FileFinder.create({ basePath: cwd })
        if (!finder.ok) return Err(finder.error)
        await finder.value.waitForScan(5000)
        const search = finder.value.grep(query, { mode: mode ?? 'plain' })
        if (!search.ok) return Err(search.error)
        const results = search.value.items.map((item: { relativePath: string; lineNumber: number; lineContent: string }) =>
          `${item.relativePath}:${item.lineNumber}: ${item.lineContent}`
        )
        return Ok(results)
      } catch (error) {
        return Err(`Content search failed: ${error instanceof Error ? error.message : String(error)}`)
      }
    },
  }

  return [searchFiles, searchContent]
}
