# Cookie Run Style (Web)

브라우저에서 동작하는 **무한 러너**(쿠키런 스타일) MVP. **순수 HTML + JavaScript + Canvas 2D**만 사용한다. **외부 게임 라이브러리(Phaser 등)는 사용하지 않는다.** 개발·번들은 Vite만 사용한다(런타임 의존성 없음).

## 기술 필수 규칙

- **렌더·게임 로직**: Canvas 2D API + `requestAnimationFrame`으로 프레임 루프(목표 60fps).
- **입력**: **시작 화면**에서 ← / → 난이도, Space·Enter 시작. 플레이 중 Space 점프, ↓ 슬라이드, 게임 오버 후 **R** 은 **난이도 화면**으로. **모바일 터치**(탭=점프, 아래로 스와이프=슬라이드).
- **HUD**: 상단 중앙 **에너지 바**. 좌측 거리, 우측 **젤리 점수**. 게임 오버 시 `GAME OVER`, 거리·젤리 점수, `R` 안내.

## 목표

- **코어 루프**: **난이도 선택** 후 가로 스크롤, **오르막·내리막 지형**, 점프·슬라이드로 장애물 회피, 거리·젤리 점수, 하트로 체력 회복, 에너지 소진 또는 충돌 시 게임 오버.
- **구조**: `src/game/` → Canvas 루프·입력·그리기, `src/data/` → 밸런스, `docs/` 및 `.cursor/skills/`로 품질 통제.

## 폴더 규칙

| 경로 | 용도 |
|------|------|
| `src/game/` | Canvas 러너, 충돌·스폰·HUD 그리기 |
| `src/data/` | `balance.js` 등 밸런스 상수 |
| `src/core/`, `src/gameplay/`, `src/world/` | (레거시 경로 유지 가능) 새 코드는 `src/game/` 우선 |
| `docs/` | 아키텍처·디자인 브리프 |
| `.cursor/skills/` | 에이전트용 스킬 |

**의존성**: 런타임 npm 패키지를 게임 로직에 두지 않는다. 수치·판정은 `balance.js`와 한 파일에서 맞춘다.

## 스크립트

- `npm run dev` — 개발 서버
- `npm run build` — `vite build`
- `npm run preview` — 프로덕션 빌드 미리보기

## 완료 정의 (DoD)

- `npm run build` 성공.
- 핵심 플레이: 난이도 선택(←→, Space), Space 점프, ↓ 슬라이드, 지형·젤리/하트·아이템, 에너지 0 또는 충돌 시 게임 오버, R로 난이도 화면.
- 밸런스 수치 변경 시 `src/data/balance.js`와 `docs/game-design-brief.md`를 함께 검토.

## 에이전트 라우팅

| 키워드 / 작업 | 스킬·문서 |
|----------------|-----------|
| 게임 루프, 상태(playing/gameover), 재시작, 점수 | `.cursor/skills/cookie-run-core-loop/SKILL.md` |
| 충돌, 히트박스, 점수 | `.cursor/skills/cookie-run-collision-score/SKILL.md` |
| FPS, 객체 수, draw 예산 | `.cursor/skills/cookie-run-performance/SKILL.md` |
| 스폰 간격·스크롤·지면 높이 | `.cursor/skills/cookie-run-world-scroll/SKILL.md` |
| 이미지 로드·폴백 | `.cursor/skills/cookie-run-assets/SKILL.md` |
| 아키텍처·모듈 경계 | `docs/architecture.md` |
| 입력·규칙·스코프 | `docs/game-design-brief.md` |
| 빌드·코딩 스타일 | `docs/coding-standards.md` |

## 코드 규칙

- UTF-8, 한글 주석·사용자 메시지 허용.
- 밸런스 값은 하드코딩 난립 대신 `src/data/balance.js` 우선.

## 단일 진실 원본

프로젝트 규칙의 본문은 **이 파일(`AGENTS.md`)** 이다. `AGENT.md`는 동일 위치를 가리키는 안내용이다.
