/**
 * 플레이어 아틀라스 — `public/sprites/sprites.txt`(Desktop sprites (2).txt 동일 좌표).
 * 슬라이드 충돌은 balance의 낮은 히트박스, 스프라이트 표시 높이는 달리기와 동일하게 스케일한다.
 */
export const MALA_FRAMES = {
  sprite1: { x: 151, y: 17, w: 95, h: 136 },
  sprite2: { x: 14, y: 31, w: 109, h: 120 },
  sprite3: { x: 254, y: 44, w: 115, h: 85 },
  sprite8: { x: 262, y: 139, w: 91, h: 122 },
  sprite10: { x: 32, y: 156, w: 74, h: 94 },
  sprite11: { x: 134, y: 162, w: 112, h: 84 },
  sprite16: { x: 14, y: 279, w: 136, h: 89 },
  sprite23: { x: 39, y: 394, w: 64, h: 92 },
  sprite24: { x: 369, y: 401, w: 124, h: 98 },
  sprite25: { x: 264, y: 367, w: 97, h: 129 },
};

/**
 * @typedef {{ frameIds: string[], fps: number }} MalaAnimDef
 * @type {Record<'run'|'runBoost'|'jump'|'fall'|'slide'|'jumpDouble', MalaAnimDef>}
 */
export const MALA_ANIMATIONS = {
  /** 일반 달리기 */
  run: { frameIds: ["sprite2"], fps: 9 },
  /** → 가속(runSpeedMod 상승) 시 */
  runBoost: { frameIds: ["sprite3"], fps: 9 },
  /** 1단 점프(공중 상승 구간) */
  jump: { frameIds: ["sprite23", "sprite10", "sprite25"], fps: 10 },
  /** 하강(미지정 시트 여유 프레임) */
  fall: { frameIds: ["sprite8", "sprite24"], fps: 7 },
  /** 슬라이드 */
  slide: { frameIds: ["sprite11", "sprite16"], fps: 8 },
  /** 2단 점프 */
  jumpDouble: { frameIds: ["sprite1"], fps: 14 },
};
