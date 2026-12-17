import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeMessageRule, ThemeSound, ThemeStyle } from 'claude-code'

import { lookFor } from './looks.js'
import { SCENES, sceneSvg } from './scenes.js'

const current = atom({ plugin: 'retro-pixel-nippon', key: 'current' } as const, 'fuji')

// ---------- messages as RPG dialog boxes ----------

const frame = (
  border: 'text-assistant-message' | 'text-user-message',
  middle: 'bg-assistant-message' | 'bg-user-message',
) => ({
  vector: {
    viewBox: 24,
    slice: 8,
    paths: [
      { d: 'M4 0H20V2H22V4H24V20H22V22H20V24H4V22H2V20H0V4H2V2H4Z', color: border },
      { d: 'M4 2H20V4H22V20H20V22H4V20H2V4H4Z', color: middle },
    ],
  },
})

const pixelShadow = { x: 4, y: 4, blur: 0, color: '#00000055' } as const

const assistant: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  fill: frame('text-assistant-message', 'bg-assistant-message'),
  shadow: pixelShadow,
  paddingX: 18,
  paddingY: 14,
}

const user: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  fill: frame('text-user-message', 'bg-user-message'),
  shadow: pixelShadow,
  paddingX: 16,
  paddingY: 12,
}

const STYLE: ThemeStyle = {
  Text: { fontFamily: ['mono'], fontSize: 14, lineHeight: 22, letterSpacing: 0.3 },
  Heading: { fontFamily: ['mono'], fontWeight: 'bold', letterSpacing: 2 },
  UserMessage: user,
  AssistantMessage: assistant,
  ToolUse: {
    fontFamily: ['mono'],
    color: 'text-primary',
    backgroundColor: 'surface-1',
    borderColor: 'text-muted',
    borderWidth: 2,
    radius: 0,
    paddingX: 8,
    shadow: { x: 3, y: 3, blur: 0, color: '#00000040' },
  },
}

// ---------- chiptune, in the miyako-bushi scale (D Eb G A Bb) ----------

const SOUND: ThemeSound = {
  ambience: {
    layers: [
      { wave: 'triangle', notes: ['D3', 'A3'], drone: true, gain: 0.06, filter: { type: 'lowpass', hz: 600 } },
      { wave: 'triangle', notes: ['D5', 'Eb5', 'G5', 'A5', 'Bb5', 'D6'], scatter: 0.12, gain: 0.1, attack: 0.005, release: 1.2 },
    ],
    reverb: 0.3,
  },
  cues: {
    send: { layers: [{ wave: 'square', notes: ['A5', 'D6'], step: 0.05, release: 0.08, gain: 0.18 }] },
    tool: { layers: [{ wave: 'square', notes: ['G6'], release: 0.03, gain: 0.07 }] },
    compact: { layers: [{ wave: 'triangle', notes: ['D6', 'A5', 'G5', 'D5'], step: 0.06, release: 0.12, gain: 0.2 }] },
    done: { layers: [{ wave: 'square', notes: ['D5', 'G5', 'A5', 'D6'], step: 0.07, release: 0.15, gain: 0.18 }] },
    ask: { layers: [{ wave: 'square', notes: ['Bb5', 0, 'Bb5'], step: 0.08, release: 0.06, gain: 0.16 }] },
    error: { layers: [{ wave: 'square', notes: ['A4'], glide: -12, release: 0.35, gain: 0.16 }] },
    click: { layers: [{ wave: 'square', notes: ['D5', 'Eb5', 'G5', 'A5', 'Bb5', 'D6'], release: 0.08, gain: 0.14 }] },
  },
}

const GROUPS = ['Ibukota', 'Nippon'] as const

const ABOUT: Record<string, string> = {
  fuji: 'Gunung Fuji, matahari retro, sakura melayang',
  sakura: 'Dahan sakura, kelopak jatuh (terang)',
  koi: 'Ikan koi berenang di antara teratai',
  hotaru: 'Kunang-kunang di atas rerumputan',
  tsuki: 'Bulan sabit, awan berarak, pagoda',
  lentera: 'Lampion merah berayun, malam festival',
  jakarta: 'Indonesia: Monas saat senja',
  kualalumpur: 'Malaysia: menara kembar di malam hari',
  tokyo: 'Jepang: Tokyo Tower dan lampu kota',
  seoul: 'Korea Selatan: menara di bukit Namsan',
  paris: 'Prancis: Menara Eiffel di pagi hari (terang)',
  london: 'Inggris: menara jam Westminster saat hujan',
  roma: 'Italia: Colosseum di siang hari (terang)',
  kairo: 'Mesir: piramida saat matahari terbenam',
}

// ---------- applying a wallpaper ----------

const findScene = (text: string) => {
  const q = text.trim().toLowerCase()
  if (q === '') return undefined
  return SCENES.find(s => s.id === q || s.name.toLowerCase() === q || s.name.toLowerCase().startsWith(q))
}

async function apply($: EngineInterface, id: string) {
  const scene = SCENES.find(s => s.id === id) ?? SCENES[0]!
  const look = lookFor(scene.id, `Nippon ASCII: ${scene.name}`)
  const unpainted = look.problems.find(line => line.startsWith("Desktop won't paint"))
  if (unpainted !== undefined) {
    $.ui.toast(unpainted)
  }
  const base = {
    colors: look.colors,
    overrideColorScheme: look.mode,
    backdrop: { scene: scene.id, glass: { blur: 3, opacity: 0.6 } },
  }
  let set
  try {
    set = await $.theme.set({ ...base, style: STYLE, sound: SOUND })
  } catch (error) {
    $.ui.log(String(error))
    set = await $.theme.set(base)
  }
  if (!set.isDrawn) {
    $.ui.status(set.reason)
  }
  await update($, current, () => scene.id)
  await $.store.set('scene', scene.id)
  return scene
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'wallpaper',
      description: 'Pilih wallpaper ASCII: Nippon (fuji, sakura, koi...) atau ibukota (jakarta, paris, london...)',
    })
    const saved = await $.store.get('scene')
    await apply($, typeof saved === 'string' ? saved : 'fuji')

    return next(e)
  })

  on('command.run', { command: 'wallpaper' }, async ($, e) => {
    const scene = findScene(e.args)
    if (scene !== undefined) {
      await apply($, scene.id)
      return { text: `Wallpaper diganti ke ${scene.name}.` }
    }
    const list = SCENES.map((s, i) => `${i + 1}. ${s.name} (/wallpaper ${s.id}): ${ABOUT[s.id] ?? ''}`).join('\n')
    return { text: `Pilih wallpaper ASCII Nippon:\n${list}` }
  })

  // The gallery: /wallpaper with no name draws preview cards in its output row.
  on('ui.render', { component: 'CommandOutput', props: { command: 'wallpaper' } }, async ($, e, next) => {
    if (e.props.isErrored || findScene(e.props.args) !== undefined) {
      return next(e)
    }
    const chosen = await read($, current)
    const { Box, Button, Text } = $.ui.resolve(e)
    const Svg = e.surface === 'desktop' || e.surface === 'mobile' ? $.ui.resolve(e).Svg : undefined

    return (
      <Box flexDirection="column">
        <Text bold>Wallpaper ASCII: klik salah satu untuk memakainya</Text>
        {GROUPS.map(group => (
          <Box key={group} flexDirection="column">
            <Text dimColor>{group === 'Nippon' ? 'Nippon' : 'Ibukota dunia'}</Text>
            <Box flexWrap="wrap">
              {SCENES.filter(scene => scene.group === group).map(scene => (
                <Button key={scene.id} label={scene.name} onPress={() => apply($, scene.id)}>
                  <Box flexDirection="column" width={Svg !== undefined ? 180 : undefined}>
                    {Svg !== undefined && <Svg source={sceneSvg(scene.id, true)} alt={scene.name} width={176} height={99} />}
                    <Text bold>
                      {scene.name}
                      {scene.id === chosen ? ' ✓' : ''}
                    </Text>
                    <Text dimColor>{ABOUT[scene.id] ?? ''}</Text>
                  </Box>
                </Button>
              ))}
            </Box>
          </Box>
        ))}
        <Text dimColor>Atau ketik langsung: /wallpaper {SCENES.map(scene => scene.id).join(', ')}</Text>
      </Box>
    )
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    const id = typeof e.props.scene === 'string' ? e.props.scene : 'fuji'
    const scene = SCENES.find(s => s.id === id) ?? SCENES[0]!

    return <Svg source={sceneSvg(scene.id)} alt={`Wallpaper ASCII: ${scene.name}`} isInteractive />
  })
}
