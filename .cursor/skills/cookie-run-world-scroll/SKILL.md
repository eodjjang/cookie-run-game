---
name: cookie-run-world-scroll
description: >-
  월드 지형(오르막·내리막), 스크롤 distance, 장애물·수집품 월드 좌표, 스폰 간격·
  난이도 배율을 바꿀 때 적용한다.
---

# 월드 스크롤·지형·스폰

## 필수 확인

1. 장애물·수집품은 **월드 X 고정**(스크롤은 `distance`만 증가). 화면 X = `worldX - distance`.
2. `groundYAt(terrainPoints, wx)`와 플레이어 `footWorldX = distance + playerBaseX`가 **같은 좌표계**인가.
3. `DIFFICULTY.*.spawnIntervalMult`·`scrollMult`가 의도대로 체감 난이도에 반영되는가.
4. 지형 제어점이 화면 앞쪽까지 **선행 생성**되는가(`ensureTerrain`).

## 자가 검증

- 오르막·내리막에서 발이 지면을 **뚫거나 뜨지** 않는지, 장애물 발밑이 지면과 맞는지 확인한다.
