export type SceneId = 'fuji' | 'sakura' | 'koi' | 'hotaru' | 'tsuki' | 'lentera'

export const SCENES: readonly { id: SceneId; name: string }[]

/** The scene's SVG, built once; a thumb is still and lighter. */
export function sceneSvg(id: string, isThumb?: boolean): string
