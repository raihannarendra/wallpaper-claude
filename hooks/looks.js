// The app's colors for each wallpaper, in the one mode the scene is made for.
import { makeColors } from './make-colors.js'

const ROLES = { danger: '#d9452b', success: '#6a9a3a', warning: '#d9a21b', pro: '#7a5cc4' }

const PALETTES = {
  fuji: {
    mode: 'dark',
    accent: '#ff7a59',
    gray: ['#171026', '#1e1530', '#251b3a', '#2c2043', '#f6e9e4', '#d9c6cf', '#ab97ad'],
    msg: ['#251b3a', '#f6e9e4', '#45213a', '#ffe6df'],
  },
  sakura: {
    mode: 'light',
    accent: '#d9487a',
    gray: ['#f6e7ea', '#fbf0f2', '#fff8f9', null, '#2a1a22', '#4e3a44', '#6a5560'],
    msg: ['#fffafb', '#2a1a22', '#fbdbe5', '#3a1022'],
  },
  koi: {
    mode: 'dark',
    accent: '#f08a3c',
    gray: ['#0c2a2c', '#11353a', '#164046', '#1b4a50', '#e9f6f1', '#c4ddd6', '#97b9b1'],
    msg: ['#164046', '#e9f6f1', '#4a3020', '#ffe9d6'],
  },
  hotaru: {
    mode: 'dark',
    accent: '#c9de4a',
    gray: ['#08120d', '#0d1a13', '#12231a', '#172b20', '#eef5dc', '#cddcbf', '#9db38f'],
    msg: ['#12231a', '#eef5dc', '#2f3a12', '#f4fbd0'],
  },
  tsuki: {
    mode: 'dark',
    accent: '#e9cf7a',
    gray: ['#0c1130', '#121839', '#181f43', '#1e264d', '#eef0fb', '#cdd2ea', '#9ea6cc'],
    msg: ['#181f43', '#eef0fb', '#3a3560', '#fff4d6'],
  },
  lentera: {
    mode: 'dark',
    accent: '#ff5b4a',
    gray: ['#150a14', '#1d0f1b', '#251422', '#2d1929', '#fbece2', '#e0c9c0', '#b59b98'],
    msg: ['#251422', '#fbece2', '#4a1a1c', '#ffe3dc'],
  },
  jakarta: {
    mode: 'dark',
    accent: '#ffb347',
    gray: ['#150d22', '#1c122c', '#231836', '#2a1d3f', '#f8ebe2', '#dccbcf', '#ae9aaa'],
    msg: ['#231836', '#f8ebe2', '#4a2630', '#ffe9d4'],
  },
  kualalumpur: {
    mode: 'dark',
    accent: '#7ec8ff',
    gray: ['#070c1e', '#0d1428', '#131b33', '#19223d', '#eaf2fb', '#c8d4e6', '#97a6c0'],
    msg: ['#131b33', '#eaf2fb', '#1e3456', '#e2f2ff'],
  },
  tokyo: {
    mode: 'dark',
    accent: '#ff6a4a',
    gray: ['#0c0a1e', '#131028', '#1a1532', '#211a3b', '#f4eef6', '#d6cde0', '#a69cb8'],
    msg: ['#1a1532', '#f4eef6', '#4a1e26', '#ffe4dc'],
  },
  seoul: {
    mode: 'dark',
    accent: '#c58cff',
    gray: ['#110d24', '#18122e', '#1f1838', '#261d42', '#f3ecfa', '#d6cbe4', '#a89bbe'],
    msg: ['#1f1838', '#f3ecfa', '#3a2456', '#f4e6ff'],
  },
  paris: {
    mode: 'light',
    accent: '#6a5acd',
    gray: ['#ece6f0', '#f3eef6', '#faf7fc', null, '#22202e', '#46425a', '#5e5a72'],
    msg: ['#fbf9fe', '#22202e', '#e4ddf6', '#24183e'],
  },
  london: {
    mode: 'dark',
    accent: '#d9b36a',
    gray: ['#121722', '#181e2b', '#1e2534', '#242c3d', '#eef1f6', '#cdd3de', '#9ea8ba'],
    msg: ['#1e2534', '#eef1f6', '#3a3220', '#fff2d6'],
  },
  roma: {
    mode: 'light',
    accent: '#b8572e',
    gray: ['#efe6d6', '#f5eee2', '#fbf7f0', null, '#2a2218', '#4e4334', '#665a48'],
    msg: ['#fdfaf4', '#2a2218', '#f2dccb', '#3a1c0e'],
  },
  kairo: {
    mode: 'dark',
    accent: '#f0b04a',
    gray: ['#160f22', '#1d142c', '#241a36', '#2b1f3f', '#fbefe0', '#e0cebc', '#b39e8e'],
    msg: ['#241a36', '#fbefe0', '#4a3018', '#fff0d6'],
  },
}

const NAMES = ['surface-0', 'surface-1', 'surface-2', 'surface-3', 'text-primary', 'text-secondary', 'text-muted']

const cache = new Map()

export function lookFor(id, label) {
  let made = cache.get(id)
  if (made) return made
  const pal = PALETTES[id] ?? PALETTES.fuji
  const anchors = {}
  pal.gray.forEach((hex, i) => {
    if (hex) anchors[NAMES[i]] = hex
  })
  const { theme, problems } = makeColors({
    label,
    only: pal.mode,
    roles: { ...ROLES, accent: pal.accent },
    [pal.mode]: { gray: { anchors } },
  })
  const [bgA, txA, bgU, txU] = pal.msg
  const colors = {
    ...theme,
    inputs: {
      [pal.mode]: {
        ...theme.inputs[pal.mode],
        'bg-assistant-message': bgA,
        'text-assistant-message': txA,
        'bg-user-message': bgU,
        'text-user-message': txU,
      },
    },
  }
  made = { colors, mode: pal.mode, problems }
  cache.set(id, made)
  return made
}
