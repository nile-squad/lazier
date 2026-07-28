/**
 * View state machine — which view is active.
 * CRAX Store backed (in-memory). Persistence handled by config module.
 */

import { createStore } from '../lib/crax/store'
import type { ViewName } from '@/shared/types'

interface ViewState {
  activeView: ViewName
}

export const viewStore = createStore<ViewState>({
  activeView: 'editor',
})

export function setActiveView(view: ViewName): void {
  viewStore.value = { activeView: view }
}

export function getActiveView(): ViewName {
  return viewStore.value.activeView
}
