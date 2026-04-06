/** 밸런스·튜닝 — `docs/game-design-brief.md`와 맞출 것 */
export const BALANCE = {
  gravityY: 1800,
  playerJumpVelocity: -620,
  /** 공중에서 두 번째 점프(약한 킥) */
  playerDoubleJumpVelocity: -480,
  /** 슬라이드: 지속 시간·낮아진 히트박스 높이 */
  slideDurationMs: 520,
  /** 슬라이드 시 충돌 높이(서 있는 높이의 ~46% 근처) */
  slideHitboxHeight: 44,
  /** 지면에 깔린 낮은 장애(슬라이드로 통과). 플레이어 높이의 ~15% 내외 */
  slideObstacleHeight: 14,
  /** 플레이 중 ← / → 로 스크롤 속도 배율 조절 (기준 1) */
  runSpeedModMin: 0.62,
  runSpeedModMax: 1.42,
  /** 초당 배율 변화 (가속·감속·중립 복귀) */
  runSpeedAccelPerSec: 1.35,
  runSpeedReturnPerSec: 0.85,
  /** 기본 스크롤 속도(난이도 배율과 곱해짐) */
  scrollSpeed: 280,
  obstacleSpawnIntervalMs: 1600,
  /**
   * 장애물 기본 크기(px). 참고: 플레이어 대비 낮은 장애(슬라이드 통과)는 slideObstacleHeight,
   * 키 큰 장애·움직이는 장애는 이 크기 사용.
   */
  obstacleSize: { width: 52, height: 56 },
  /** 쿠키 히트박스(달리기). 화면 높이 대비 ~16% 높이 권장(쿠키런 느낌) */
  playerSize: { width: 60, height: 96 },
  /** 시작 지면 Y(월드) */
  baseGroundY: 520,
  groundHeight: 96,
  /** 초당 에너지 감소 (난이도 배율과 곱해짐) */
  energyDrainPerSecond: 4,
  maxEnergy: 100,
  /** 하트 젤리 1개당 체력 회복 */
  heartEnergyRestore: 12,
  /** 일반 젤리 1개당 점수 */
  jellyScoreValue: 25,
  /** 점프 시 스폰 개수 범위 */
  coinMinPerJump: 1,
  coinMaxPerJump: 5,
  /** 점프 시 하트 비율(0~1, 나머지는 일반 젤리) */
  heartSpawnChance: 0.28,
  /** 젤리·하트 수집 반경. 지름 ≈ 플레이어 높이의 0.2배 느낌 */
  collectRadius: 10,
  /** 점프 젤리 월드 X 오프셋 범위(플레이어 발 위치 기준) */
  coinSpawnXMin: 100,
  coinSpawnXMax: 320,
  coinSpawnYMin: 90,
  coinSpawnYMax: 280,

  /** 위아래 움직이는 장애 진폭(플레이어 키에 맞게 확대) */
  bobberOscAmp: 64,
  bobberOscSpeed: 2.4,
  weaverLateralSpeed: 80,
  weaverPhaseSpeed: 3.0,

  giantScale: 2.35,
  giantDurationMs: 8000,
  speedPotionMult: 2.25,
  speedDurationMs: 6000,
  magnetRadius: 280,
  magnetPullSpeed: 480,
  magnetDurationMs: 7500,

  itemSpawnIntervalMs: 4800,
  /** 픽업 지름 ≈ 플레이어 높이의 0.4배 느낌 */
  itemRadius: 20,

  /** 지형: 세그먼트 길이·높이 변화(px) */
  terrainSegmentMin: 200,
  terrainSegmentMax: 420,
  terrainSlopeMax: 48,
  /** 지면 Y 클램프 (화면 밖으로 나가지 않게) */
  terrainYMin: 420,
  terrainYMax: 540,

  /** VFX 스프라이트 표시 시 프레임 높이 기준 최대값(px) */
  vfxJumpDustMaxHeight: 76,
  vfxHitSparkMaxHeight: 96,

  /**
   * 3단 파럴랙스: `CanvasRunner`의 월드 스크롤 `distance`(px 누적)에 곱해 타일 이동량 결정.
   * 전경(바닥)은 게임 진행과 동일한 1.0.
   */
  parallaxBackgroundScrollMult: 0.2,
  parallaxMidgroundScrollMult: 0.5,
  parallaxForegroundScrollMult: 1.0,
};

/**
 * 난이도: scrollMult·spawnIntervalMult·energyDrainMult·itemIntervalMult
 * spawnIntervalMult 클수록 장애물 간격이 길어짐(쉬움). 어려움은 1 미만.
 */
export const DIFFICULTY = {
  easy: {
    id: "easy",
    label: "쉬움",
    scrollMult: 0.72,
    spawnIntervalMult: 1.45,
    energyDrainMult: 0.58,
    itemIntervalMult: 1.25,
    movingObstacleBias: 0.85,
  },
  normal: {
    id: "normal",
    label: "보통",
    scrollMult: 1,
    spawnIntervalMult: 1,
    energyDrainMult: 1,
    itemIntervalMult: 1,
    movingObstacleBias: 1,
  },
  hard: {
    id: "hard",
    label: "어려움",
    scrollMult: 1.38,
    spawnIntervalMult: 0.58,
    energyDrainMult: 1.38,
    itemIntervalMult: 0.72,
    movingObstacleBias: 1.35,
  },
};

export const DIFFICULTY_ORDER = ["easy", "normal", "hard"];
