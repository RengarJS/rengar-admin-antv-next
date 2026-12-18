import { generateTailwindColorByColor } from '@rengar-admin/color'
import { userConfig } from '@/config/app'

export function injectTailwindCssVarToGlobal(color: string, key = 'primary') {
  const colors = generateTailwindColorByColor(color)

  const root = document.documentElement
  for (const colorKey in colors) {
    root.style.setProperty(
      `--color-${key}${colorKey === 'DEFAULT' ? '' : `-${colorKey}`}`,
      colors[colorKey as ThemeColorValue],
    )
  }
}

export function getSavedPrimaryColor(): string {
  try {
    const app = JSON.parse(localStorage.getItem('app') ?? '{}')
    return app.themeOverrides?.common?.primaryColor ?? app.userConfig?.primaryColor ?? userConfig.primaryColor
  } catch {
    return userConfig.primaryColor
  }
}
