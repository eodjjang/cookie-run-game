import { VFX_ANIMATIONS, VFX_FRAMES } from "@/data/vfxSpriteAtlas.js";

/**
 * Canvas 2D 전용 일회성 VFX. Phaser의 `animationcomplete` + `destroy`에 해당:
 * 마지막 프레임 재생 후 인스턴스를 목록에서 제거한다.
 *
 * @typedef {"jump-dust"|"hit-spark"} VfxKey
 */

/**
 * @param {object} opts
 * @param {() => HTMLImageElement | null} opts.getImage
 * @param {() => { jumpDust: number; hitSpark: number }} opts.getMaxHeights
 */
export function createVfxSystem(opts) {
  const { getImage, getMaxHeights } = opts;

  /** @type {Array<{ animKey: 'jumpDust'|'hitSpark', x: number, y: number, elapsedMs: number, _done: boolean }>} */
  const active = [];

  /**
   * @param {number} screenX
   * @param {number} screenY
   * @param {VfxKey} key
   * @returns {{ destroy: () => void } | null}
   */
  function spawnVfx(screenX, screenY, key) {
    const animKey =
      key === "jump-dust" ? "jumpDust" : key === "hit-spark" ? "hitSpark" : null;
    if (!animKey || !VFX_ANIMATIONS[animKey]) return null;

    const img = getImage();
    if (!img?.complete || img.naturalWidth === 0) return null;

    const inst = {
      animKey,
      x: screenX,
      y: screenY,
      elapsedMs: 0,
      _done: false,
    };
    active.push(inst);

    return {
      destroy() {
        inst._done = true;
      },
    };
  }

  function update(dt) {
    const img = getImage();
    if (!img?.complete) return;

    const next = [];
    for (const inst of active) {
      if (inst._done) continue;
      inst.elapsedMs += dt;
      const def = VFX_ANIMATIONS[inst.animKey];
      const frameDur = 1000 / def.fps;
      const totalDur = def.frameIds.length * frameDur;
      if (inst.elapsedMs >= totalDur) {
        // 재생 완료 → destroy(목록에서 제거)
        continue;
      }
      next.push(inst);
    }
    active.length = 0;
    for (const n of next) active.push(n);
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {{ layer: 'below' | 'above' }} options
   *   below: 캐릭터 뒤(발밑 먼지), above: 캐릭터 앞(타격 스파크)
   */
  function draw(ctx, options) {
    const img = getImage();
    if (!img?.complete || img.naturalWidth === 0) return;

    const heights = getMaxHeights();
    const want = options.layer;
    for (const inst of active) {
      if (inst._done) continue;
      const def = VFX_ANIMATIONS[inst.animKey];
      const layer = def.anchor === "bottom" ? "below" : "above";
      if (layer !== want) continue;

      const frameDur = 1000 / def.fps;
      const fi = Math.min(
        Math.floor(inst.elapsedMs / frameDur),
        def.frameIds.length - 1,
      );
      const fid = def.frameIds[fi];
      const fr = VFX_FRAMES[fid];
      if (!fr) continue;

      const maxH =
        inst.animKey === "jumpDust" ? heights.jumpDust : heights.hitSpark;
      const scale = maxH / fr.h;
      const dw = fr.w * scale;
      const dh = fr.h * scale;

      let dx = inst.x - dw / 2;
      let dy = inst.y - dh;
      if (def.anchor === "center") {
        dy = inst.y - dh / 2;
      }
      ctx.drawImage(img, fr.x, fr.y, fr.w, fr.h, dx, dy, dw, dh);
    }
  }

  function clear() {
    active.length = 0;
  }

  return { spawnVfx, update, draw, clear };
}
