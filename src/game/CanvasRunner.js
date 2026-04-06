import { BALANCE, DIFFICULTY, DIFFICULTY_ORDER } from "@/data/balance.js";
import {
  currentAnimationFrameId,
  resolvePlayerAnimState,
} from "@/gameplay/PlayerController.ts";
import { drawMalaPlayerSprite } from "@/game/drawMalaPlayerSprite.js";
import { loadPlayerAtlasAndEffects } from "@/game/playerAtlasLoader.js";
import { createVfxSystem } from "@/game/vfxSystem.js";
import {
  drawParallaxForegroundOnly,
  drawParallaxSkyAndMid,
  loadParallaxImages,
} from "@/game/parallaxBackground.js";

const GAME_WIDTH = 800;
const GAME_HEIGHT = 600;

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

function aabbOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function circleRectOverlap(cx, cy, r, rx, ry, rw, rh) {
  const nx = clamp(cx, rx, rx + rw);
  const ny = clamp(cy, ry, ry + rh);
  const dx = cx - nx;
  const dy = cy - ny;
  return dx * dx + dy * dy <= r * r;
}

function energyColor(ratio) {
  const r = clamp(ratio, 0, 1);
  let r255;
  let g255;
  let b255;
  if (r > 0.5) {
    const t = (r - 0.5) * 2;
    r255 = Math.round(34 + (234 - 34) * (1 - t));
    g255 = Math.round(197 + (179 - 197) * (1 - t));
    b255 = Math.round(94 + (8 - 94) * (1 - t));
  } else {
    const t = r * 2;
    r255 = Math.round(239 + (34 - 239) * (1 - t));
    g255 = Math.round(68 + (197 - 68) * (1 - t));
    b255 = Math.round(68 + (94 - 68) * (1 - t));
  }
  return `rgb(${r255},${g255},${b255})`;
}

function groundYAt(points, wx) {
  if (wx <= points[0].x) return points[0].y;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    if (wx >= a.x && wx <= b.x) {
      const t = (wx - a.x) / (b.x - a.x);
      return a.y + (b.y - a.y) * t;
    }
  }
  return points[points.length - 1].y;
}

function drawKitchenBackground(ctx, skyBottom) {
  const s = 0;
  const s2 = 0;
  const sky = ctx.createLinearGradient(0, 0, 0, skyBottom);
  sky.addColorStop(0, "#1a0f28");
  sky.addColorStop(0.45, "#2d1b3d");
  sky.addColorStop(1, "#3d2652");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, GAME_WIDTH, skyBottom);

  for (let x = -s2; x < GAME_WIDTH + 120; x += 100) {
    ctx.fillStyle = "rgba(80, 50, 120, 0.25)";
    ctx.beginPath();
    ctx.ellipse(x + 50, 100, 35, 90, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let row = 0; row < 4; row++) {
    for (let x = -s + row * 17; x < GAME_WIDTH + 80; x += 48) {
      const y = 70 + row * 38;
      ctx.fillStyle = row % 2 ? "#2a1f28" : "#352430";
      ctx.fillRect(x, y, 46, 20);
      ctx.strokeStyle = "#1a1218";
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, 46, 20);
    }
  }

  ctx.fillStyle = "rgba(100, 70, 160, 0.22)";
  ctx.fillRect(420, 50, 220, 180);
  ctx.strokeStyle = "rgba(180, 140, 220, 0.4)";
  ctx.lineWidth = 3;
  ctx.strokeRect(420, 50, 220, 180);

  ctx.strokeStyle = "rgba(60, 45, 40, 0.8)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const hx = 120 + i * 180;
    ctx.beginPath();
    ctx.moveTo(hx, 0);
    ctx.lineTo(hx + 20, 95);
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(30, 22, 35, 0.6)";
  ctx.beginPath();
  ctx.ellipse(620, 130, 55, 35, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#4a3a44";
  ctx.stroke();
}

/** 월드 스크롤에 맞춰 지형 폴리곤 + 잔디 상단선 */
function drawTerrain(ctx, terrainPoints, worldScroll) {
  ctx.beginPath();
  ctx.moveTo(0, GAME_HEIGHT);
  for (let sx = 0; sx <= GAME_WIDTH; sx += 4) {
    const wx = worldScroll + sx;
    const gy = groundYAt(terrainPoints, wx);
    if (sx === 0) ctx.lineTo(0, gy);
    else ctx.lineTo(sx, gy);
  }
  ctx.lineTo(GAME_WIDTH, GAME_HEIGHT);
  ctx.closePath();
  ctx.fillStyle = "#3d2914";
  ctx.fill();
  ctx.strokeStyle = "#2a1f18";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  for (let sx = 0; sx <= GAME_WIDTH; sx += 2) {
    const wx = worldScroll + sx;
    const gy = groundYAt(terrainPoints, wx);
    if (sx === 0) ctx.moveTo(0, gy);
    else ctx.lineTo(sx, gy);
  }
  const grass = ctx.createLinearGradient(0, 0, 0, 20);
  grass.addColorStop(0, "#5d8c3a");
  grass.addColorStop(1, "#3d6628");
  ctx.strokeStyle = "#4a7a32";
  ctx.lineWidth = 14;
  ctx.stroke();
  ctx.beginPath();
  for (let sx = 0; sx <= GAME_WIDTH; sx += 2) {
    const wx = worldScroll + sx;
    const gy = groundYAt(terrainPoints, wx);
    if (sx === 0) ctx.moveTo(0, gy);
    else ctx.lineTo(sx, gy);
  }
  ctx.strokeStyle = grass;
  ctx.lineWidth = 12;
  ctx.stroke();
}

function drawGingerBrave(ctx, cx, bottomY, w, h, sliding) {
  const left = cx - w / 2;
  const top = bottomY - h;
  const r = Math.min(12, w * 0.22);
  /** 슬라이드여도 표시 높이 h는 달리기와 동일 — 머리 비율 고정 */
  const headH = h * 0.48;

  ctx.strokeStyle = "#3d2010";
  ctx.lineWidth = Math.max(2, w * 0.08);

  ctx.fillStyle = "#c6864a";
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(left, top, w, h, r);
  } else {
    ctx.rect(left, top, w, h);
  }
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#faf8f5";
  ctx.beginPath();
  ctx.arc(cx - w * 0.2, top + headH * 0.42, w * 0.11, 0, Math.PI * 2);
  ctx.arc(cx + w * 0.2, top + headH * 0.42, w * 0.11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#3d2010";
  ctx.lineWidth = Math.max(1.5, w * 0.05);
  ctx.stroke();

  ctx.fillStyle = "#1e3a5f";
  ctx.beginPath();
  ctx.arc(cx - w * 0.2, top + headH * 0.42, w * 0.05, 0, Math.PI * 2);
  ctx.arc(cx + w * 0.2, top + headH * 0.42, w * 0.05, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#faf8f5";
  ctx.lineWidth = Math.max(1.5, w * 0.05);
  ctx.beginPath();
  ctx.arc(cx, top + headH * 0.72, w * 0.18, 0.12 * Math.PI, 0.88 * Math.PI);
  ctx.stroke();

  const btnY = top + h * 0.58;
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = "#faf8f5";
    ctx.beginPath();
    ctx.arc(cx - w * 0.14 + i * w * 0.28, btnY, w * 0.07, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#3d2010";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  const armY = top + h * 0.52;
  ctx.strokeStyle = "#a65f2e";
  ctx.lineWidth = w * 0.13;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(left + w * 0.1, armY);
  ctx.lineTo(left - w * 0.18, armY + w * 0.12);
  ctx.stroke();

  ctx.strokeStyle = "#f5f5f5";
  ctx.lineWidth = w * 0.07;
  ctx.beginPath();
  ctx.moveTo(left - w * 0.12, armY + w * 0.06);
  ctx.lineTo(left - w * 0.38, armY - w * 0.22);
  ctx.stroke();
  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = w * 0.055;
  ctx.beginPath();
  ctx.moveTo(left - w * 0.14, armY + w * 0.02);
  ctx.lineTo(left - w * 0.34, armY - w * 0.16);
  ctx.stroke();

  if (!sliding) {
    ctx.strokeStyle = "#a65f2e";
    ctx.lineWidth = w * 0.13;
    ctx.beginPath();
    ctx.moveTo(left + w * 0.9, armY);
    ctx.lineTo(left + w * 1.08, armY + w * 0.1);
    ctx.stroke();
  }
}

function drawObstacleCookieStyle(ctx, o, screenX) {
  const x = screenX;
  if (o.kind === "slide") {
    ctx.fillStyle = "#7c3d6e";
    ctx.beginPath();
    ctx.moveTo(x, o.yTop + o.h);
    ctx.lineTo(x + o.w * 0.5, o.yTop - 6);
    ctx.lineTo(x + o.w, o.yTop + o.h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#faf8f5";
    ctx.lineWidth = 2;
    ctx.stroke();
    return;
  }

  ctx.fillStyle = o.kind === "tall" ? "#6b4c7a" : o.kind === "bobber" ? "#5b21b6" : "#0f766e";
  ctx.strokeStyle = "#2d1b3d";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + o.w * 0.5, o.yTop);
  ctx.lineTo(x + o.w, o.yTop + o.h * 0.35);
  ctx.lineTo(x + o.w * 0.85, o.yTop + o.h);
  ctx.lineTo(x + o.w * 0.15, o.yTop + o.h);
  ctx.lineTo(x, o.yTop + o.h * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#4ade80";
  ctx.beginPath();
  ctx.arc(x + o.w * 0.35, o.yTop + o.h * 0.55, 5, 0, Math.PI * 2);
  ctx.arc(x + o.w * 0.65, o.yTop + o.h * 0.55, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawPickup(ctx, p, screenX) {
  const { y, r, kind } = p;
  ctx.save();
  ctx.translate(screenX, y);
  if (kind === "giant") {
    ctx.fillStyle = "#fbbf24";
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.9);
    ctx.lineTo(r * 0.65, r * 0.85);
    ctx.lineTo(-r * 0.65, r * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fef08a";
    ctx.font = "bold 11px system-ui,sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("G", 0, 5);
  } else if (kind === "speed") {
    ctx.fillStyle = "#38bdf8";
    ctx.strokeStyle = "#0369a1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fefce8";
    ctx.font = "bold 14px system-ui,sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("⚡", 0, 1);
  } else {
    ctx.fillStyle = "#f87171";
    ctx.strokeStyle = "#991b1b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -r * 0.15, r * 0.75, Math.PI, 0);
    ctx.arc(-r * 0.55, r * 0.25, r * 0.35, 0, Math.PI);
    ctx.arc(r * 0.55, r * 0.25, r * 0.35, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/** 베어 젤리 스타일 (일반 점수) */
function drawJellyCollectible(ctx, screenX, y, r) {
  ctx.save();
  ctx.translate(screenX, y);
  ctx.scale(1, 0.92);
  ctx.fillStyle = "#f472b6";
  ctx.strokeStyle = "#9d174d";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fce7f3";
  ctx.beginPath();
  ctx.arc(-r * 0.35, -r * 0.25, r * 0.22, 0, Math.PI * 2);
  ctx.arc(r * 0.35, -r * 0.25, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.arc(-r * 0.35, -r * 0.22, r * 0.08, 0, Math.PI * 2);
  ctx.arc(r * 0.35, -r * 0.22, r * 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** 하트 젤리 (체력 회복) */
function drawHeartCollectible(ctx, screenX, y, r) {
  ctx.save();
  ctx.translate(screenX, y);
  ctx.fillStyle = "#f43f5e";
  ctx.strokeStyle = "#881337";
  ctx.lineWidth = 2;
  ctx.beginPath();
  const s = r * 0.85;
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s, -s * 0.2, -s, -s * 0.9, 0, -s * 0.45);
  ctx.bezierCurveTo(s, -s * 0.9, s, -s * 0.2, 0, s * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fecdd3";
  ctx.beginPath();
  ctx.arc(-s * 0.35, -s * 0.45, s * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createCanvasRunner(container) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D를 사용할 수 없습니다.");
  }

  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    const rect = container.getBoundingClientRect();
    const scale = Math.min(rect.width / GAME_WIDTH, rect.height / GAME_HEIGHT, 1);
    canvas.style.width = `${GAME_WIDTH * scale}px`;
    canvas.style.height = `${GAME_HEIGHT * scale}px`;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(GAME_WIDTH * dpr);
    canvas.height = Math.floor(GAME_HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  container.appendChild(canvas);
  resize();
  window.addEventListener("resize", resize);

  const playerBaseX = 200;

  let state = "menu";
  let difficultyIndex = 1;
  let terrainPoints = [];
  let distance = 0;
  let energy = BALANCE.maxEnergy;
  let playerVy = 0;
  let playerYBottom = BALANCE.baseGroundY;
  let slideMs = 0;
  let obstacles = [];
  let collectibles = [];
  let pickups = [];
  let jellyScore = 0;
  let spawnAcc = 0;
  let itemSpawnAcc = 0;
  let lastTs = 0;
  let rafId = 0;

  let buffGiantUntil = 0;
  let buffSpeedUntil = 0;
  let buffMagnetUntil = 0;

  let touchStart = null;
  let slideTriggered = false;

  /** 플레이 중 ← / → 홀드 상태 */
  let keyLeftHeld = false;
  let keyRightHeld = false;
  /** 1 기준, 난이도·버프와 곱해져 실제 스크롤에 반영 */
  let runSpeedMod = 1;
  /** 지면에서 떠난 뒤 한 번 더 점프 가능 */
  let doubleJumpAvailable = false;
  /** 이단점프 직후 스프라이트 킥 모션(ms) */
  let doubleJumpFlashMs = 0;

  /** 아틀라스 로드 성공 시 벡터 플레이어 대신 스프라이트 표시 */
  let playerAtlasImg = null;
  let playerAtlasLoaded = false;
  let playerAnimElapsedMs = 0;
  let lastPlayerAnimKey = "run";

  /** 파럴랙스 3레이어 로드 실패 시 null → 기존 그라데이션 배경 */
  let parallaxImages = null;

  /** VFX 전용 시트(실패 시 null — 이펙트만 생략) */
  let vfxSheetImg = null;
  const vfx = createVfxSystem({
    getImage: () => vfxSheetImg,
    getMaxHeights: () => ({
      jumpDust: BALANCE.vfxJumpDustMaxHeight,
      hitSpark: BALANCE.vfxHitSparkMaxHeight,
    }),
  });

  function getDiff() {
    return DIFFICULTY[DIFFICULTY_ORDER[difficultyIndex]];
  }

  function initTerrain() {
    const y0 = BALANCE.baseGroundY;
    terrainPoints = [
      { x: 0, y: y0 },
      { x: 900, y: y0 },
    ];
  }

  function ensureTerrain() {
    const last = terrainPoints[terrainPoints.length - 1];
    const need = distance + GAME_WIDTH + 800;
    let cur = last;
    while (cur.x < need) {
      const len =
        BALANCE.terrainSegmentMin +
        Math.random() * (BALANCE.terrainSegmentMax - BALANCE.terrainSegmentMin);
      const dy = (Math.random() * 2 - 1) * BALANCE.terrainSlopeMax * 1.4;
      let ny = cur.y + dy;
      ny = clamp(ny, BALANCE.terrainYMin, BALANCE.terrainYMax);
      const nx = cur.x + len;
      terrainPoints.push({ x: nx, y: ny });
      cur = terrainPoints[terrainPoints.length - 1];
    }
    while (terrainPoints.length > 2 && terrainPoints[1].x < distance - 200) {
      terrainPoints.shift();
    }
  }

  function footWorldX() {
    return distance + playerBaseX;
  }

  function groundAtPlayer() {
    return groundYAt(terrainPoints, footWorldX());
  }

  function isGiant(now) {
    return now < buffGiantUntil;
  }
  function isSpeed(now) {
    return now < buffSpeedUntil;
  }
  function isMagnet(now) {
    return now < buffMagnetUntil;
  }

  function scrollBuffMult(now) {
    return isSpeed(now) ? BALANCE.speedPotionMult : 1;
  }

  function effectiveScrollSpeed(now) {
    const d = getDiff();
    return (
      BALANCE.scrollSpeed * d.scrollMult * scrollBuffMult(now) * runSpeedMod
    );
  }

  function getPlayerScale(now) {
    return isGiant(now) ? BALANCE.giantScale : 1;
  }

  function getPlayerHitbox(now) {
    const scale = getPlayerScale(now);
    const sliding = slideMs > 0;
    const baseH = sliding ? BALANCE.slideHitboxHeight : BALANCE.playerSize.height;
    const baseW = BALANCE.playerSize.width;
    const h = baseH * scale;
    const w = baseW * scale;
    const top = playerYBottom - h;
    const left = playerBaseX - w / 2;
    return { left, top, w, h };
  }

  function spawnCollectiblesOnJump() {
    const min = BALANCE.coinMinPerJump;
    const max = BALANCE.coinMaxPerJump;
    const n = min + Math.floor(Math.random() * (max - min + 1));
    const r = BALANCE.collectRadius;
    for (let i = 0; i < n; i++) {
      const wx =
        footWorldX() +
        BALANCE.coinSpawnXMin +
        Math.random() * (BALANCE.coinSpawnXMax - BALANCE.coinSpawnXMin);
      const gy = groundYAt(terrainPoints, wx);
      const oy =
        gy -
        BALANCE.coinSpawnYMin -
        Math.random() * (BALANCE.coinSpawnYMax - BALANCE.coinSpawnYMin);
      const kind = Math.random() < BALANCE.heartSpawnChance ? "heart" : "jelly";
      collectibles.push({ worldX: wx, y: oy, r, kind });
    }
  }

  function spawnPickup() {
    const kinds = ["giant", "speed", "magnet"];
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    const wx = distance + GAME_WIDTH + 80;
    const gy = groundYAt(terrainPoints, wx);
    pickups.push({
      worldX: wx,
      y: gy - 110 - Math.random() * 260,
      r: BALANCE.itemRadius,
      kind,
    });
  }

  function spawnObstacle() {
    const w = BALANCE.obstacleSize.width;
    const h = BALANCE.obstacleSize.height;
    const wx = distance + GAME_WIDTH + 70;
    const gy = groundYAt(terrainPoints, wx);
    const d = getDiff();
    const moveShare = 0.28 * d.movingObstacleBias;
    const r = Math.random();

    if (r < 0.24) {
      obstacles.push({
        worldX: wx,
        yBase: gy - h,
        yTop: gy - h,
        w,
        h,
        kind: "tall",
      });
    } else if (r < 0.46) {
      const sh = BALANCE.slideObstacleHeight;
      obstacles.push({
        worldX: wx,
        yBase: gy - sh,
        yTop: gy - sh,
        w,
        h: sh,
        kind: "slide",
      });
    } else if (r < 0.46 + moveShare) {
      obstacles.push({
        worldX: wx,
        yBase: gy - h,
        yTop: gy - h,
        w,
        h,
        kind: "bobber",
        phase: Math.random() * Math.PI * 2,
        oscAmp: BALANCE.bobberOscAmp,
        oscSpeed: BALANCE.bobberOscSpeed,
      });
    } else {
      obstacles.push({
        worldX: wx,
        yBase: gy - h,
        yTop: gy - h,
        w,
        h,
        kind: "weaver",
        phase: Math.random() * Math.PI * 2,
        oscAmp: BALANCE.weaverLateralSpeed,
        phaseSpeed: BALANCE.weaverPhaseSpeed,
      });
    }
  }

  function resetPlayingFromMenu() {
    vfx.clear();
    state = "playing";
    initTerrain();
    distance = 0;
    energy = BALANCE.maxEnergy;
    playerVy = 0;
    playerYBottom = groundAtPlayer();
    slideMs = 0;
    obstacles = [];
    collectibles = [];
    pickups = [];
    jellyScore = 0;
    spawnAcc = 0;
    itemSpawnAcc = 0;
    buffGiantUntil = 0;
    buffSpeedUntil = 0;
    buffMagnetUntil = 0;
    runSpeedMod = 1;
    keyLeftHeld = false;
    keyRightHeld = false;
    doubleJumpAvailable = false;
    doubleJumpFlashMs = 0;
    playerAnimElapsedMs = 0;
    lastPlayerAnimKey = "run";
  }

  function goToMenu() {
    vfx.clear();
    state = "menu";
  }

  /** 지형 경사 때문에 gl이 프레임마다 바뀌면 발이 잠깐 지면 위(공중)로만 읽혀 슬라이드/점프가 막힐 수 있음 → 근접 허용 */
  function isGroundedForActions() {
    const gl = groundAtPlayer();
    const dy = playerYBottom - gl;
    return dy >= -14 && dy <= 4 && playerVy >= -40;
  }

  function tryJump() {
    if (state !== "playing") return;
    if (isGroundedForActions()) {
      playerVy = BALANCE.playerJumpVelocity;
      doubleJumpAvailable = true;
      spawnCollectiblesOnJump();
      vfx.spawnVfx(playerBaseX, playerYBottom, "jump-dust");
      return;
    }
    if (doubleJumpAvailable) {
      playerVy = BALANCE.playerDoubleJumpVelocity;
      doubleJumpAvailable = false;
      doubleJumpFlashMs = 280;
    }
  }

  function trySlide() {
    if (state !== "playing") return;
    if (isGroundedForActions()) {
      slideMs = BALANCE.slideDurationMs;
    }
  }

  function onKeyDown(e) {
    if (state === "menu") {
      if (e.code === "ArrowLeft") {
        e.preventDefault();
        difficultyIndex = (difficultyIndex + DIFFICULTY_ORDER.length - 1) % DIFFICULTY_ORDER.length;
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        difficultyIndex = (difficultyIndex + 1) % DIFFICULTY_ORDER.length;
      } else if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        resetPlayingFromMenu();
      }
      return;
    }
    if (state === "playing") {
      if (e.code === "ArrowLeft") {
        e.preventDefault();
        keyLeftHeld = true;
        return;
      }
      if (e.code === "ArrowRight") {
        e.preventDefault();
        keyRightHeld = true;
        return;
      }
    }
    if (e.code === "Space") {
      e.preventDefault();
      if (e.repeat) return;
      tryJump();
    } else if (e.code === "ArrowDown") {
      e.preventDefault();
      trySlide();
    } else if (e.code === "KeyR" && state === "gameover") {
      e.preventDefault();
      goToMenu();
    }
  }

  function onKeyUp(e) {
    if (e.code === "ArrowLeft") {
      keyLeftHeld = false;
    } else if (e.code === "ArrowRight") {
      keyRightHeld = false;
    }
  }

  function onPointerDown(e) {
    slideTriggered = false;
    touchStart = {
      x: e.clientX,
      y: e.clientY,
      t: performance.now(),
      moved: false,
    };
  }

  function onPointerMove(e) {
    if (!touchStart || state !== "playing") return;
    const dy = e.clientY - touchStart.y;
    if (dy > 40 && !slideTriggered) {
      slideTriggered = true;
      touchStart.moved = true;
      trySlide();
    }
  }

  function onPointerUp(e) {
    if (!touchStart) return;
    const dt = performance.now() - touchStart.t;
    const dx = e.clientX - touchStart.x;
    const dy = e.clientY - touchStart.y;
    const dist = Math.hypot(dx, dy);
    if (state === "playing" && dt < 320 && dist < 24 && !touchStart.moved) {
      tryJump();
    }
    touchStart = null;
    slideTriggered = false;
  }

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });

  function gameOver() {
    if (state !== "playing") return;
    state = "gameover";
  }

  function update(ts) {
    const now = performance.now();
    if (!lastTs) lastTs = ts;
    let dt = ts - lastTs;
    lastTs = ts;
    dt = clamp(dt, 0, 50);
    const sec = dt / 1000;
    const d = getDiff();

    vfx.update(dt);

    if (state === "playing") {
      ensureTerrain();
      if (slideMs > 0) {
        slideMs -= dt;
      }

      {
        const lo = BALANCE.runSpeedModMin;
        const hi = BALANCE.runSpeedModMax;
        const a = BALANCE.runSpeedAccelPerSec * sec;
        const ret = BALANCE.runSpeedReturnPerSec * sec;
        if (keyRightHeld && !keyLeftHeld) {
          runSpeedMod = clamp(runSpeedMod + a, lo, hi);
        } else if (keyLeftHeld && !keyRightHeld) {
          runSpeedMod = clamp(runSpeedMod - a, lo, hi);
        } else {
          const t = runSpeedMod > 1 ? -1 : runSpeedMod < 1 ? 1 : 0;
          if (t !== 0) {
            runSpeedMod = clamp(runSpeedMod + t * ret, lo, hi);
            if (Math.abs(runSpeedMod - 1) < 0.02) runSpeedMod = 1;
          }
        }
      }

      playerVy += BALANCE.gravityY * sec;
      playerYBottom += playerVy * sec;
      const gl = groundAtPlayer();
      if (playerYBottom >= gl && playerVy >= 0) {
        playerYBottom = gl;
        playerVy = 0;
        doubleJumpAvailable = false;
      } else if (playerYBottom < gl && playerVy >= 0) {
        const gap = gl - playerYBottom;
        if (gap > 0 && gap <= 12) {
          playerYBottom = gl;
          playerVy = 0;
          doubleJumpAvailable = false;
        }
      }

      distance += effectiveScrollSpeed(now) * sec;
      energy -= BALANCE.energyDrainPerSecond * d.energyDrainMult * sec;
      if (energy <= 0) {
        energy = 0;
        gameOver();
      }

      const spawnInt = BALANCE.obstacleSpawnIntervalMs * d.spawnIntervalMult;
      spawnAcc += dt;
      while (spawnAcc >= spawnInt) {
        spawnAcc -= spawnInt;
        spawnObstacle();
      }

      const itemInt = BALANCE.itemSpawnIntervalMs * d.itemIntervalMult;
      itemSpawnAcc += dt;
      while (itemSpawnAcc >= itemInt) {
        itemSpawnAcc -= itemInt;
        spawnPickup();
      }

      for (const o of obstacles) {
        if (o.kind === "bobber") {
          o.phase += sec * o.oscSpeed;
          const gBase = groundYAt(terrainPoints, o.worldX);
          o.yBase = gBase - o.h;
          o.yTop = o.yBase + Math.sin(o.phase) * o.oscAmp;
        } else if (o.kind === "weaver") {
          o.phase += sec * o.phaseSpeed;
          o.worldX += Math.sin(o.phase) * o.oscAmp * sec;
          const gBase = groundYAt(terrainPoints, o.worldX);
          o.yBase = gBase - o.h;
          o.yTop = o.yBase;
        } else {
          const gBase = groundYAt(terrainPoints, o.worldX);
          o.yTop = gBase - o.h;
          o.yBase = o.yTop;
        }
      }
      obstacles = obstacles.filter((o) => o.worldX - distance + o.w > -40);

      const targetWx = footWorldX();
      for (const c of collectibles) {
        if (isMagnet(now)) {
          const dxw = targetWx - c.worldX;
          const ph = getPlayerHitbox(now);
          const pcy = ph.top + ph.h / 2;
          const distWx = Math.abs(dxw);
          if (distWx < BALANCE.magnetRadius && distWx > 0.3) {
            const step = BALANCE.magnetPullSpeed * sec;
            c.worldX += (dxw / distWx) * Math.min(step, distWx);
          }
          const dy = pcy - c.y;
          const distY = Math.abs(dy);
          if (distY > 0.3) {
            const stepY = BALANCE.magnetPullSpeed * sec;
            c.y += (dy / distY) * Math.min(stepY, distY);
          }
        }
      }
      collectibles = collectibles.filter((c) => c.worldX - distance + c.r > -40);

      pickups = pickups.filter((p) => p.worldX - distance + p.r > -40);

      const ph = getPlayerHitbox(now);

      const nextCol = [];
      for (const c of collectibles) {
        const sx = c.worldX - distance;
        if (circleRectOverlap(sx, c.y, c.r, ph.left, ph.top, ph.w, ph.h)) {
          if (c.kind === "jelly") {
            jellyScore += BALANCE.jellyScoreValue;
          } else {
            energy = clamp(energy + BALANCE.heartEnergyRestore, 0, BALANCE.maxEnergy);
          }
        } else {
          nextCol.push(c);
        }
      }
      collectibles = nextCol;

      const nextPickups = [];
      for (const p of pickups) {
        const sx = p.worldX - distance;
        if (circleRectOverlap(sx, p.y, p.r, ph.left, ph.top, ph.w, ph.h)) {
          if (p.kind === "giant") {
            buffGiantUntil = now + BALANCE.giantDurationMs;
          } else if (p.kind === "speed") {
            buffSpeedUntil = now + BALANCE.speedDurationMs;
          } else {
            buffMagnetUntil = now + BALANCE.magnetDurationMs;
          }
        } else {
          nextPickups.push(p);
        }
      }
      pickups = nextPickups;

      if (!isGiant(now)) {
        for (const o of obstacles) {
          const sx = o.worldX - distance;
          if (aabbOverlap(ph.left, ph.top, ph.w, ph.h, sx, o.yTop, o.w, o.h)) {
            const ax1 = ph.left;
            const ay1 = ph.top;
            const ax2 = ph.left + ph.w;
            const ay2 = ph.top + ph.h;
            const bx1 = sx;
            const by1 = o.yTop;
            const bx2 = sx + o.w;
            const by2 = o.yTop + o.h;
            const ix1 = Math.max(ax1, bx1);
            const iy1 = Math.max(ay1, by1);
            const ix2 = Math.min(ax2, bx2);
            const iy2 = Math.min(ay2, by2);
            const hitX = (ix1 + ix2) / 2;
            const hitY = (iy1 + iy2) / 2;
            vfx.spawnVfx(hitX, hitY, "hit-spark");
            gameOver();
            break;
          }
        }
      }

      {
        const grounded = isGroundedForActions();
        const anim = resolvePlayerAnimState({
          gamePhase: "playing",
          slideMs,
          grounded,
          playerVy,
          doubleJumpFlashMs,
          runSpeedMod,
        });
        if (anim !== lastPlayerAnimKey) {
          lastPlayerAnimKey = anim;
          playerAnimElapsedMs = 0;
        } else {
          playerAnimElapsedMs += dt;
        }
      }

    }

    draw(now);

    if (state === "playing" && doubleJumpFlashMs > 0) {
      doubleJumpFlashMs = Math.max(0, doubleJumpFlashMs - dt);
    }

    rafId = requestAnimationFrame(update);
  }

  function drawEnergyBar(now) {
    const barW = 240;
    const barH = 16;
    const cx = GAME_WIDTH / 2;
    const x = cx - barW / 2;
    const y = 18;
    const ratio = energy / BALANCE.maxEnergy;

    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(x - 4, y - 4, barW + 8, barH + 8);
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 4, y - 4, barW + 8, barH + 8);

    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.arc(x - 2, y + barH / 2, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fca5a5";
    ctx.lineWidth = 1;
    ctx.stroke();

    const fillW = barW * ratio;
    const grd = ctx.createLinearGradient(x, y, x + barW, y + barH);
    grd.addColorStop(0, "#fbbf24");
    grd.addColorStop(0.5, "#f97316");
    grd.addColorStop(1, energyColor(ratio));
    ctx.fillStyle = grd;
    ctx.fillRect(x, y, fillW, barH);

    ctx.strokeStyle = "rgba(255,255,255,0.25)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      const sx = x + (i / 8) * barW;
      ctx.beginPath();
      ctx.moveTo(sx, y);
      ctx.lineTo(sx + 6, y + barH);
      ctx.stroke();
    }

    ctx.fillStyle = "#fff8";
    ctx.font = "10px system-ui,sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ENERGY", cx, y - 6);
  }

  function drawBuffBadges(now) {
    let tx = GAME_WIDTH / 2 - 80;
    const y = 44;
    ctx.font = "11px system-ui,sans-serif";
    ctx.textAlign = "left";
    if (isGiant(now)) {
      ctx.fillStyle = "#fde047";
      ctx.fillText("거대화", tx, y);
      tx += 52;
    }
    if (isSpeed(now)) {
      ctx.fillStyle = "#7dd3fc";
      ctx.fillText("스피드", tx, y);
      tx += 52;
    }
    if (isMagnet(now)) {
      ctx.fillStyle = "#fca5a5";
      ctx.fillText("자석", tx, y);
    }
  }

  function drawMenu() {
    ctx.fillStyle = "#1a0f28";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    ctx.fillStyle = "#faf8f5";
    ctx.font = "bold 36px system-ui,sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Cookie Run Style", GAME_WIDTH / 2, 140);
    ctx.font = "20px system-ui,sans-serif";
    ctx.fillStyle = "#c4b5fd";
    ctx.fillText("난이도 선택 (← →)  ·  Space 로 시작", GAME_WIDTH / 2, 200);

    const labels = DIFFICULTY_ORDER.map((k) => DIFFICULTY[k].label);
    const gap = 190;
    const startX = GAME_WIDTH / 2 - gap;
    for (let i = 0; i < 3; i++) {
      const x = startX + i * gap;
      const sel = i === difficultyIndex;
      if (sel) {
        ctx.fillStyle = "rgba(251, 191, 36, 0.2)";
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2;
        ctx.beginPath();
        if (typeof ctx.roundRect === "function") {
          ctx.roundRect(x - 72, GAME_HEIGHT / 2 - 36, 144, 52, 10);
        } else {
          ctx.rect(x - 72, GAME_HEIGHT / 2 - 36, 144, 52);
        }
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = sel ? "#fbbf24" : "#64748b";
      ctx.font = sel ? "bold 26px system-ui,sans-serif" : "22px system-ui,sans-serif";
      ctx.fillText(labels[i], x, GAME_HEIGHT / 2);
    }

    const dk = DIFFICULTY_ORDER[difficultyIndex];
    const dd = DIFFICULTY[dk];
    ctx.fillStyle = "#94a3b8";
    ctx.font = "15px system-ui,sans-serif";
    ctx.fillText(
      `속도 ${(dd.scrollMult * 100).toFixed(0)}% · 장애물 간격 ${(dd.spawnIntervalMult * 100).toFixed(0)}% · 체력감소 ${(dd.energyDrainMult * 100).toFixed(0)}%`,
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2 + 100,
    );
  }

  function draw(now) {
    if (state === "menu") {
      drawMenu();
      return;
    }

    ctx.fillStyle = "#1a0f28";
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    let minGy = 9999;
    for (let sx = 0; sx <= GAME_WIDTH; sx += 16) {
      minGy = Math.min(minGy, groundYAt(terrainPoints, distance + sx));
    }
    const skyBottom = clamp(minGy - 18, 220, 500);
    if (parallaxImages) {
      drawParallaxSkyAndMid({
        ctx,
        images: parallaxImages,
        distance,
        canvasW: GAME_WIDTH,
        skyBottom,
        balance: BALANCE,
      });
    } else {
      drawKitchenBackground(ctx, skyBottom);
    }
    drawTerrain(ctx, terrainPoints, distance);
    if (parallaxImages) {
      drawParallaxForegroundOnly({
        ctx,
        images: parallaxImages,
        distance,
        canvasW: GAME_WIDTH,
        canvasH: GAME_HEIGHT,
        balance: BALANCE,
      });
    }

    for (const o of obstacles) {
      const sx = o.worldX - distance;
      drawObstacleCookieStyle(ctx, o, sx);
    }

    for (const c of collectibles) {
      const sx = c.worldX - distance;
      if (c.kind === "heart") {
        drawHeartCollectible(ctx, sx, c.y, c.r);
      } else {
        drawJellyCollectible(ctx, sx, c.y, c.r);
      }
    }

    for (const p of pickups) {
      const sx = p.worldX - distance;
      drawPickup(ctx, p, sx);
    }

    vfx.draw(ctx, { layer: "below" });

    const ph = getPlayerHitbox(now);
    const scale = getPlayerScale(now);
    const sliding = slideMs > 0;
    const grounded = isGroundedForActions();
    const anim = resolvePlayerAnimState({
      gamePhase: state === "gameover" ? "gameover" : "playing",
      slideMs,
      grounded,
      playerVy,
      doubleJumpFlashMs,
      runSpeedMod,
    });
    const frameId = currentAnimationFrameId(
      anim,
      playerAnimElapsedMs,
      state === "gameover",
    );
    /** 표시 크기는 달리기·슬라이드 동일(충돌은 balance 슬라이드 히트박스 유지) */
    const hDraw = BALANCE.playerSize.height * scale;
    const drawn =
      playerAtlasLoaded &&
      playerAtlasImg &&
      drawMalaPlayerSprite(
        ctx,
        playerAtlasImg,
        frameId,
        playerBaseX,
        playerYBottom,
        hDraw,
      );
    if (!drawn) {
      drawGingerBrave(
        ctx,
        playerBaseX,
        playerYBottom,
        BALANCE.playerSize.width * scale,
        hDraw,
        sliding,
      );
    }

    vfx.draw(ctx, { layer: "above" });

    if (isGiant(now)) {
      ctx.strokeStyle = "rgba(250, 204, 21, 0.6)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(playerBaseX, ph.top + ph.h / 2, Math.max(ph.w, ph.h) * 0.65, 0, Math.PI * 2);
      ctx.stroke();
    }

    drawEnergyBar(now);
    drawBuffBadges(now);

    ctx.fillStyle = "#f5f0e8";
    ctx.font = "18px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.shadowBlur = 0;
    ctx.shadowColor = "transparent";
    ctx.fillText(`거리: ${Math.floor(distance)}`, 16, 58);

    ctx.textAlign = "right";
    ctx.fillStyle = "#f9a8d4";
    ctx.font = "bold 18px system-ui, sans-serif";
    ctx.fillText(`젤리 ${jellyScore}`, GAME_WIDTH - 16, 58);

    ctx.fillStyle = "#a09890";
    ctx.textAlign = "left";
    ctx.font = "13px system-ui, sans-serif";
    ctx.fillText(
      "Space 점프 · ↓ 슬라이드 · 핑크=점수 · 하트=체력 · 노랑/파랑/빨강=아이템",
      16,
      GAME_HEIGHT - 32,
    );

    if (state === "gameover") {
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 32px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("GAME OVER", GAME_WIDTH / 2, GAME_HEIGHT / 2 - 48);
      ctx.font = "22px system-ui, sans-serif";
      ctx.fillText(`거리: ${Math.floor(distance)}`, GAME_WIDTH / 2, GAME_HEIGHT / 2 - 8);
      ctx.fillText(`젤리 점수: ${jellyScore}`, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 28);
      ctx.font = "16px system-ui, sans-serif";
      ctx.fillStyle = "#e8dcc8";
      ctx.fillText("R키 — 난이도 선택 화면으로", GAME_WIDTH / 2, GAME_HEIGHT / 2 + 72);
    }
  }

  initTerrain();

  loadParallaxImages().then((layers) => {
    parallaxImages = layers;
  });

  loadPlayerAtlasAndEffects()
    .then(({ atlas, vfx: vfxSheet }) => {
      playerAtlasImg = atlas;
      playerAtlasLoaded = true;
      vfxSheetImg = vfxSheet;
    })
    .catch(() => {
      playerAtlasLoaded = false;
    });

  rafId = requestAnimationFrame(update);

  return function destroy() {
    cancelAnimationFrame(rafId);
    window.removeEventListener("resize", resize);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    canvas.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);
    canvas.remove();
  };
}
