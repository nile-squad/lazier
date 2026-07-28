/**
 * Approval card — shown when agent is blocked waiting for permission.
 * Shows what agent wants, risk level, reason. Approve / Reject buttons.
 */

import { AlertCircle, CheckCircle, XCircle } from 'reicon-react'
import { cn } from '@/lib/utils'

interface ApprovalCardProps {
  title: string
  description: string
  riskLevel: 'low' | 'medium' | 'high'
  reason: string
  onApprove: () => void
  onReject: () => void
}

const RISK_STYLES = {
  low: 'bg-green-500/10 text-green-500 border-green-500/20',
  medium: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
  high: 'bg-red-500/10 text-red-500 border-red-500/20',
} as const

const RISK_LABELS = {
  low: 'Low risk',
  medium: 'Medium risk',
  high: 'High risk',
} as const

export function ApprovalCard({ title, description, riskLevel, reason, onApprove, onReject }: ApprovalCardProps) {
  return (
    <div className="rounded-xl border border-border bg-muted/30 p-4">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 size-5 shrink-0 text-yellow-500" />
        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium">{title}</h4>
            <span className={cn('rounded-full border px-2 py-0.5 text-[10px] font-medium', RISK_STYLES[riskLevel])}>
              {RISK_LABELS[riskLevel]}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">{description}</p>
          <p className="text-xs text-muted-foreground">{reason}</p>
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onApprove}
              className="flex items-center gap-1.5 rounded-lg bg-green-500/10 px-3 py-1.5 text-sm font-medium text-green-500 hover:bg-green-500/20"
            >
              <CheckCircle className="size-3.5" />
              Approve
            </button>
            <button
              type="button"
              onClick={onReject}
              className="flex items-center gap-1.5 rounded-lg bg-red-500/10 px-3 py-1.5 text-sm font-medium text-red-500 hover:bg-red-500/20"
            >
              <XCircle className="size-3.5" />
              Reject
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
