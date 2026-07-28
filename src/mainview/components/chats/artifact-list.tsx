/**
 * Renders inline expandable artifacts below agent messages.
 */

import type { Artifact } from '@/shared/types'
import { PlanArtifact } from './artifacts/plan-artifact'

type ArtifactListProps = {
	artifacts: Artifact[]
}

export function ArtifactList({ artifacts }: ArtifactListProps) {
	if (artifacts.length === 0) return null

	return (
		<div className="mt-2 space-y-2">
			{artifacts.map((artifact) => (
				<PlanArtifact
					key={artifact.id}
					title={artifact.title}
					content={artifact.content}
				/>
			))}
		</div>
	)
}
