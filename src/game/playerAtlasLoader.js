/**
 * Canvas용 플레이어 아틀라스 로드. 실패 시 호출부에서 벡터 폴백.
 * 선택 이펙트 전용 PNG가 없어도 동작(동일 시트에 이펙트가 포함된 경우가 많음).
 */
const ATLAS_URL = "/sprites/mala-cookie-atlas.png";
/** 별도 이펙트 시트가 있으면 `public/sprites/` 에 두면 로드됨 */
const EFFECTS_URL = "/sprites/mala-cookie-atlas-effects.png";
/** 점프 먼지·타격 스파크 VFX (`vfxSpriteAtlas.js` 좌표와 동일 시트) */
const VFX_URL = "/sprites/vfx-effects.png";

/**
 * @returns {Promise<{ atlas: HTMLImageElement; effects: HTMLImageElement | null; vfx: HTMLImageElement | null }>}
 */
export function loadPlayerAtlasAndEffects() {
  return new Promise((resolve, reject) => {
    const atlas = new Image();
    atlas.decoding = "async";
    atlas.onload = () => {
      const effects = new Image();
      effects.decoding = "async";
      effects.onload = () => {
        const vfx = new Image();
        vfx.decoding = "async";
        vfx.onload = () => resolve({ atlas, effects, vfx });
        vfx.onerror = () => resolve({ atlas, effects, vfx: null });
        vfx.src = VFX_URL;
      };
      effects.onerror = () => {
        const vfx = new Image();
        vfx.decoding = "async";
        vfx.onload = () => resolve({ atlas, effects: null, vfx });
        vfx.onerror = () => resolve({ atlas, effects: null, vfx: null });
        vfx.src = VFX_URL;
      };
      effects.src = EFFECTS_URL;
    };
    atlas.onerror = () =>
      reject(new Error(`플레이어 아틀라스 로드 실패: ${ATLAS_URL}`));
    atlas.src = ATLAS_URL;
  });
}
