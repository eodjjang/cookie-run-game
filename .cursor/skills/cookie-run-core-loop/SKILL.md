---
name: cookie-run-core-loop
description: >-
  Canvas + requestAnimationFrame 기반 게임 상태(menu/playing/gameover), 난이도,
  재시작, 거리·젤리 점수·에너지 갱신을 변경할 때 따라야 할 체크리스트.
---

# 쿠키런 스타일 — 코어 루프

`AGENTS.md`의 DoD와 `docs/game-design-brief.md`를 기준으로 한다.

## 필수 확인

1. **menu**: ← / → 로 `difficultyIndex`만 바뀌고, Space·Enter로 `playing` 진입 시 `initTerrain`·`distance`·버프·배열이 초기화되는가.
2. **gameover → menu**: R 입력 시 `playing` 로직·스폰이 멈추는가.
3. **playing**: `worldScroll`(distance) 증가와 지형 `ensureTerrain`이 동기화되는가.
4. **delta**: 과도한 `delta` 상한.

## 금지

- `menu`에서 점프·장애물 스폰이 실행되는 것.

## 자가 검증

- 난이도 3종 각각 1판 → 게임 오버 → R → **메뉴**로 돌아가 난이도 변경이 유지되는지 확인한다.
