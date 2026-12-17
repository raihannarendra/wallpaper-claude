import type { ThemeColors } from 'claude-code'

/** The app's colors for a wallpaper, in the one mode it is made for. */
export function lookFor(
  id: string,
  label: string,
): { colors: ThemeColors; mode: 'light' | 'dark'; problems: string[] }
