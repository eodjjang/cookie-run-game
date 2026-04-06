import { MALA_ANIMATIONS } from "../data/malaSpriteAtlas.js";

/**
 * 애니메이션 키·프레임만 담당한다.
 * 지면에서 점프할 때 발밑 `jump-dust` VFX는 `CanvasRunner.js`의 `tryJump`(지면 분기)에서 스폰한다.
 */

export type PlayerAnimKey =
  | "run"
  | "runBoost"
  | "jump"
  | "fall"
  | "slide"
  | "jumpDouble";

export type GamePhase = "menu" | "playing" | "gameover";

export type ResolveAnimInput = {
  gamePhase: GamePhase;
  /** 슬라이드 남은 시간(ms) > 0 이면 슬라이드 우선 */
  slideMs: number;
  /** 점프/슬라이드 판정과 동일한 기준의 지면 접촉 */
  grounded: boolean;
  playerVy: number;
  /** 이단점프 직후 남은 시간(ms) — 킥 모션 우선 */
  doubleJumpFlashMs: number;
  /** 플레이 중 가속(→ 키 등). 기본 1 초과 시 가속 달리기 스프라이트 */
  runSpeedMod: number;
};

/** 공중에서 상승/하강 구분(정점 근처 깜빡임 완화) */
const AIR_JUMP_VY_MAX = 32;

/** 이 값 초과 시 가속 달리기(runBoost / sprite3) */
export const RUN_BOOST_ANIM_THRESHOLD = 1.05;

/**
 * 플레이어 표시용 애니메이션 키. 물리·히트박스는 CanvasRunner 쪽 balance 그대로.
 */
export function resolvePlayerAnimState(input: ResolveAnimInput): PlayerAnimKey {
  if (input.gamePhase === "gameover") {
    return "fall";
  }
  if (input.slideMs > 0) {
    return "slide";
  }
  if (!input.grounded) {
    if (input.doubleJumpFlashMs > 0) {
      return "jumpDouble";
    }
    return input.playerVy < AIR_JUMP_VY_MAX ? "jump" : "fall";
  }
  if (input.runSpeedMod > RUN_BOOST_ANIM_THRESHOLD) {
    return "runBoost";
  }
  return "run";
}

/**
 * 경과 시간과 FPS로 현재 프레임 id. gameover 등에서 freeze면 첫 프레임 고정.
 */
export function currentAnimationFrameId(
  anim: PlayerAnimKey,
  elapsedMs: number,
  freeze: boolean,
): string {
  const def = MALA_ANIMATIONS[anim];
  const ids = def.frameIds;
  if (ids.length === 0) {
    return "sprite2";
  }
  if (freeze) {
    return ids[0];
  }
  const frameIndex =
    Math.floor((elapsedMs / 1000) * def.fps) % ids.length;
  return ids[frameIndex];
}
