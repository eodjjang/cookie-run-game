/**
 * 3단 파럴랙스 무한 가로 타일링 (Canvas 2D).
 * 스크롤 배율은 `balance.js`의 `parallax*ScrollMult` 사용.
 */

/** @param {number} a @param {number} n */
function modPositive(a, n) {
  return ((a % n) + n) % n;
}

/**
 * 가로로 동일 이미지를 이어 붙여 화면을 덮음. scrollPx 증가분만큼 왼쪽으로 밀린 것처럼 보임.
 * @param {CanvasRenderingContext2D} ctx
 * @param {CanvasImageSource} img
 * @param {number} destY
 * @param {number} destH
 * @param {number} scrollPx
 * @param {number} canvasW
 */
function drawTiledLayer(ctx, img, destY, destH, scrollPx, canvasW) {
  const nw = img.naturalWidth;
  const nh = img.naturalHeight;
  if (!nw || !nh) return;

  const scale = destH / nh;
  const tileW = nw * scale;
  const offset = modPositive(scrollPx, tileW);
  let x = -offset;
  while (x < canvasW + tileW) {
    ctx.drawImage(img, 0, 0, nw, nh, x, destY, tileW, destH);
    x += tileW;
  }
}

function loadOne(src) {
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.decoding = "async";
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error(`parallax load failed: ${src}`));
    im.src = src;
  });
}

const URL_BG = "/sprites/parallax-background.png";
const URL_MID = "/sprites/parallax-midground.png";
const URL_FG = "/sprites/parallax-foreground.png";

/**
 * @returns {Promise<{ bg: HTMLImageElement; mid: HTMLImageElement; fg: HTMLImageElement } | null>}
 */
export function loadParallaxImages() {
  return Promise.all([loadOne(URL_BG), loadOne(URL_MID), loadOne(URL_FG)])
    .then(([bg, mid, fg]) => ({ bg, mid, fg }))
    .catch(() => null);
}

/**
 * 배경·중경만 (지형 폴리곤보다 먼저 그림).
 * @param {object} p
 * @param {CanvasRenderingContext2D} p.ctx
 * @param {{ bg: HTMLImageElement; mid: HTMLImageElement }} p.images
 * @param {number} p.distance
 * @param {number} p.canvasW
 * @param {number} p.skyBottom
 * @param {{ parallaxBackgroundScrollMult: number; parallaxMidgroundScrollMult: number }} p.balance
 */
export function drawParallaxSkyAndMid(p) {
  const { ctx, images, distance, canvasW, skyBottom, balance } = p;
  const { bg, mid } = images;
  if (!bg?.complete || !mid?.complete) return;

  const sBg = distance * balance.parallaxBackgroundScrollMult;
  const sMid = distance * balance.parallaxMidgroundScrollMult;

  const bgH = skyBottom;
  drawTiledLayer(ctx, bg, 0, bgH, sBg, canvasW);

  const midH = Math.min(skyBottom * 0.78, skyBottom * 0.95);
  const midTop = skyBottom - midH;
  drawTiledLayer(ctx, mid, midTop, midH, sMid, canvasW);
}

/**
 * 전경 바닥 — `drawTerrain` 이후에 그려 지면 질감과 맞춤(스크롤 1:1 = `distance`).
 * @param {object} p
 * @param {CanvasRenderingContext2D} p.ctx
 * @param {{ fg: HTMLImageElement }} p.images
 * @param {number} p.distance
 * @param {number} p.canvasW
 * @param {number} p.canvasH
 * @param {{ parallaxForegroundScrollMult: number }} p.balance
 */
export function drawParallaxForegroundOnly(p) {
  const { ctx, images, distance, canvasW, canvasH, balance } = p;
  const { fg } = images;
  if (!fg?.complete) return;

  const sFg = distance * balance.parallaxForegroundScrollMult;
  const fgTargetH = Math.min(Math.max(canvasH * 0.22, 96), 180);
  const fgY = canvasH - fgTargetH;
  drawTiledLayer(ctx, fg, fgY, fgTargetH, sFg, canvasW);
}
