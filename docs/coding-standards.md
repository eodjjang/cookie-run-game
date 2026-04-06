# 코딩 표준

## 스택

- **게임 본문**: 순수 **JavaScript(ES 모듈)** + **Canvas 2D**. 런타임 **외부 게임 라이브러리 금지**.
- **번들·개발 서버**: Vite만 사용(`npm run dev` / `vite build`).
- **게임 루프**: `requestAnimationFrame` 단일 루프, 프레임 `delta`는 상한을 두어 스파이크 완화.

## 모듈·경로

- 경로 별칭: `@/` → `src/` (`vite.config.ts`와 일치).
- 밸런스·튜닝은 `src/data/balance.js`에 둔다.

## 빌드·검증

```bash
npm run build
```

- PR·작업 완료 전 로컬에서 위 명령이 성공해야 한다.

## Canvas

- 해상도: 내부 논리 해상도(예: 800×600) + CSS 스케일 + `devicePixelRatio` 고려 시 `ctx.setTransform`으로 선명도 유지.
- 입력: 키보드와 **Pointer**(터치·마우스)를 같은 동작으로 묶는다.

## 에셋

- MVP는 도형 채우기로 표현. 이미지를 넣을 때는 `Image` 로드 실패 시 폴백을 두고, `.cursor/skills/cookie-run-assets/SKILL.md`를 따른다.

## 네이밍

- 러너 진입: `createCanvasRunner` 등 역할이 드러나게.
