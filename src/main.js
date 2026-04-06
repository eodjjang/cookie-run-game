import { createCanvasRunner } from "@/game/CanvasRunner.js";

const parent = document.getElementById("game-container");
if (!parent) {
  throw new Error("#game-container 가 없습니다.");
}

createCanvasRunner(parent);
