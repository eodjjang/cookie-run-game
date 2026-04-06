# 아키텍처

## 개요

무한 러너는 **`requestAnimationFrame`** 으로 구동되는 **단일 게임 루프** 안에서 입력·물리(중력·지면)·장애물·수집품·에너지를 갱신하고, 매 프레임 **Canvas 2D**로 그린다. Phaser 등 외부 게임 엔진은 사용하지 않는다.

**상태**: `menu`(난이도 선택) → `playing` → `gameover`(R로 `menu` 복귀).

**월드 좌표**: 스크롤 누적값 `distance`와 화면 X로 월드 X를 정의하고, 지면 높이는 **제어점 배열**으로 보간한다. 장애물·수집품은 월드 X에 고정되고, 화면 좌표는 `worldX - distance`로 계산한다.

**난이도**: `src/data/balance.js`의 `DIFFICULTY`가 스크롤·스폰 간격·체력 감소·아이템 간격·움직이는 장애물 비중을 조정한다.

## 구조도 (Mermaid)

```mermaid
flowchart TB
  subgraph entry [진입점]
    main["main.js 부트스트랩"]
    boot["#game-container 에 Canvas 마운트"]
  end

  subgraph loop [게임 루프]
    raf["requestAnimationFrame"]
    update["상태 갱신 delta"]
    draw["Canvas clear + draw"]
  end

  subgraph gameplay [게임플레이]
    input["키보드 + Pointer 터치"]
    phys["중력·지면·슬라이드"]
    obs["장애물 스폰·이동·제거"]
    col["AABB 충돌"]
    score["거리 점수"]
    energy["에너지 감소"]
  end

  subgraph presentation [표현]
    canvas["Canvas 2D context"]
    hud["에너지 바·거리·게임오버 오버레이"]
  end

  subgraph data [데이터]
    balance["balance.js"]
  end

  main --> boot
  boot --> raf
  raf --> update
  update --> input
  update --> phys
  update --> obs
  update --> col
  update --> score
  update --> energy
  raf --> draw
  draw --> canvas
  draw --> hud
  balance --> obs
  balance --> phys
  balance --> energy
```

## 모듈 의존 규칙

1. `src/data/balance.js`는 순수 상수만 두고 DOM/Canvas에 의존하지 않는다.
2. 게임 상태(`playing` / `gameover`)는 한 곳에서 전환하고, 게임 오버 후 충돌·점수 갱신을 막는다.
3. 터치·키보드는 동일한 `tryJump` / `trySlide` / 재시작 경로로 모은다.

## 폴더와 런타임 매핑 (현재)

| 파일·디렉터리 | 역할 |
|----------------|------|
| `src/main.js` | 진입, `createCanvasRunner` 호출 |
| `src/game/CanvasRunner.js` | rAF 루프, 입력, 물리, 그리기 |
| `src/data/balance.js` | 중력, 스크롤, 스폰, 에너지, 슬라이드 |

## 빌드

- Vite가 ES 모듈을 번들한다. 게임 본문은 **런타임 외부 라이브러리 없음**.

## Cursor MCP (`.cursor/mcp.json`)

- Cursor에 연결할 **MCP 서버** 목록을 두는 설정 파일이다. 게임 코드와는 무관하며, 기본은 빈 `mcpServers`로 둔다.
