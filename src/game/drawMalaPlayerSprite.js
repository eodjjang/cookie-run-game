import { MALA_FRAMES } from "@/data/malaSpriteAtlas.js";

/**
 * 발 기준(bottomY)으로 아틀라스 프레임을 그린다. 성공 시 true(폴백 불필요).
 */
export function drawMalaPlayerSprite(ctx, atlasImg, frameId, cx, bottomY, destHeight) {
  const fr = MALA_FRAMES[frameId];
  if (!fr || !atlasImg?.complete || atlasImg.naturalWidth === 0) {
    return false;
  }
  const destH = destHeight;
  const destW = destH * (fr.w / fr.h);
  const left = cx - destW / 2;
  const top = bottomY - destH;
  ctx.drawImage(atlasImg, fr.x, fr.y, fr.w, fr.h, left, top, destW, destH);
  return true;
}
