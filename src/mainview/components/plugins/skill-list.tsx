/**
 * Skill list — empty state. Skills are small reusable capabilities
 * (Docker, Kubernetes, Terraform, etc.) installed into agents.
 */

import { Cpu3 } from 'reicon-react'

export function SkillList() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 text-muted-foreground">
      <Cpu3 className="size-12 opacity-40" />
      <h2 className="text-base font-semibold text-foreground">Skills</h2>
      <p className="max-w-xs text-center text-sm">
        No skills installed yet. Browse the marketplace to add capabilities.
      </p>
    </div>
  )
}
