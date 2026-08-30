import type { ColorMode, ThemeName } from '~~/shared/types'

export const useTheme = () => {
  const theme = useState<ThemeName>('theme-name', () => 'clear')
  const colorMode = useState<ColorMode>('color-mode', () => 'light')

  const applyTheme = () => {
    if (!import.meta.client) return
    const root = document.documentElement
    root.dataset.theme = theme.value
    root.dataset.mode = colorMode.value
  }

  const setTheme = (value: ThemeName) => {
    theme.value = value
    if (import.meta.client) {
      localStorage.setItem('shiguang-theme', value)
      applyTheme()
    }
  }

  const setColorMode = (value: ColorMode) => {
    colorMode.value = value
    if (import.meta.client) {
      localStorage.setItem('shiguang-mode', value)
      applyTheme()
    }
  }

  const cycleMode = () => {
    const modes: ColorMode[] = ['light', 'dark', 'system']
    const next = modes[(modes.indexOf(colorMode.value) + 1) % modes.length] || 'light'
    setColorMode(next)
  }

  onMounted(() => {
    const savedTheme = localStorage.getItem('shiguang-theme') as ThemeName | null
    const savedMode = localStorage.getItem('shiguang-mode') as ColorMode | null
    if (savedTheme && ['clear', 'mono', 'vivid'].includes(savedTheme)) theme.value = savedTheme
    if (savedMode && ['light', 'dark', 'system'].includes(savedMode)) colorMode.value = savedMode
    applyTheme()
  })

  return { theme, colorMode, setTheme, setColorMode, cycleMode }
}
