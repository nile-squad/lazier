/**
 * Applies persisted theme + accent to document root.
 * Called on boot and when settings change.
 */

export type ThemeMode = 'dark' | 'light'

export function applyTheme({ theme, accentHue }: { theme: ThemeMode; accentHue: number }): void {
	const root = document.documentElement
	if (theme === 'dark') {
		root.classList.add('dark')
	} else {
		root.classList.remove('dark')
	}
	// Brand violet from logo; accentHue shifts ring only
	const brand = accentHue === 270 ? '#4D269C' : `oklch(0.45 0.24 ${accentHue})`
	root.style.setProperty('--primary', brand)
	root.style.setProperty('--sidebar-primary', brand)
	root.style.setProperty('--ring', `oklch(0.55 0.18 ${accentHue})`)
	root.style.setProperty('--activity-active-bg', brand)
}

/** Dark-first defaults per design-decisions — applied before settings load. */
export function applyDefaultTheme(): void {
	applyTheme({ theme: 'dark', accentHue: 270 })
}
