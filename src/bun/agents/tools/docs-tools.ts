/**
 * Documentation tool — lookup library docs via @upstash/context7-sdk.
 * Registered as a delta-agents tool (stateless, no risk) — provides
 * reasoning context without changing workspace state.
 */

import { z } from 'zod'
import { Ok, Err } from 'slang-ts'
import type { Tool } from 'delta-agents'

const LookupDocsSchema = z.object({
  library: z.string(),
  query: z.string(),
})

/**
 * Create documentation lookup tool for the delta engine.
 * Searches Context7 for library documentation and returns relevant snippets.
 */
export function createDocsTools(): Tool[] {
  const lookupDocs: Tool = {
    name: 'lookup-docs',
    description: 'Search for library/framework documentation. Provide a library name (e.g. "react", "drizzle-orm") and a query.',
    schema: LookupDocsSchema,
    fn: async ({ data }) => {
      const { library, query } = data as { library: string; query: string }
      try {
        const { Context7 } = await import('@upstash/context7-sdk')
        const client = new Context7()
        const libraries = await client.searchLibrary(query, library, { type: 'json' })
        if (libraries.length === 0) return Ok('No documentation found for this library.')

        const lib = libraries[0]
        const docs = await client.getContext(query, lib.id, { type: 'txt' })
        return Ok(docs)
      } catch (error) {
        return Err(`Docs lookup failed: ${error instanceof Error ? error.message : String(error)}`)
      }
    },
  }

  return [lookupDocs]
}
