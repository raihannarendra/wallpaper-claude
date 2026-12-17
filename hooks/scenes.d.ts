export type SceneId =
  | 'fuji'
  | 'sakura'
  | 'koi'
  | 'hotaru'
  | 'tsuki'
  | 'lentera'
  | 'jakarta'
  | 'kualalumpur'
  | 'tokyo'
  | 'seoul'
  | 'paris'
  | 'london'
  | 'roma'
  | 'kairo'

export const SCENES: readonly { id: SceneId; name: string; group: 'Nippon' | 'Ibukota' }[]

/** The scene's SVG, built once; a thumb is still and lighter. */
export function sceneSvg(id: string, isThumb?: boolean): string
