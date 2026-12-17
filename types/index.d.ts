/** The id of the chosen wallpaper scene. */
export type SceneChoice = string

declare module 'claude-code' {
  interface PluginState {
    'retro-pixel-nippon': { current: SceneChoice }
  }
}
