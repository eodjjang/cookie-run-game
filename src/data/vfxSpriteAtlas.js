/**
 * VFX 전용 스프라이트 시트 — `public/sprites/vfx-effects.png`
 * 프레임 좌표: Desktop `sprites (3).txt` (동일 시트 기준)
 *
 * 행 구분: 상단 5프레임(화염·미사용), 중간 4(hit-spark), 하단 6(jump-dust)
 */
export const VFX_FRAMES = {
  sprite23: { x: 135, y: 164, w: 48, h: 47 },
  sprite13: { x: 223, y: 140, w: 99, h: 91 },
  sprite14: { x: 343, y: 140, w: 96, h: 93 },
  sprite16: { x: 470, y: 145, w: 86, h: 83 },
  sprite63: { x: 41, y: 318, w: 42, h: 26 },
  sprite44: { x: 111, y: 285, w: 95, h: 59 },
  sprite41: { x: 226, y: 266, w: 93, h: 78 },
  sprite40: { x: 340, y: 258, w: 91, h: 85 },
  sprite46: { x: 447, y: 291, w: 94, h: 53 },
  sprite60: { x: 557, y: 314, w: 91, h: 30 },
};

/**
 * @typedef {{ frameIds: string[], fps: number, anchor: 'bottom' | 'center' }} VfxAnimDef
 * @type {Record<'jumpDust'|'hitSpark', VfxAnimDef>}
 */
export const VFX_ANIMATIONS = {
  /** 발밑 먼지 — 좌→우 재생 순서 */
  jumpDust: {
    frameIds: [
      "sprite63",
      "sprite44",
      "sprite41",
      "sprite40",
      "sprite46",
      "sprite60",
    ],
    fps: 14,
    anchor: "bottom",
  },
  /** 충돌 스파크 */
  hitSpark: {
    frameIds: ["sprite23", "sprite13", "sprite14", "sprite16"],
    fps: 18,
    anchor: "center",
  },
};
