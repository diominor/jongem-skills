import type { TapState } from './logic.ts';

const WIDTH = 540;
const HEIGHT = 960;

export function draw(ctx: CanvasRenderingContext2D, state: TapState): void {
  ctx.fillStyle = '#14110e';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = '#e8a317';
  ctx.beginPath();
  ctx.arc(WIDTH / 2, HEIGHT * 0.42, 70 + state.taps * 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4efe6';
  ctx.font = '28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${state.taps} / 3`, WIDTH / 2, HEIGHT * 0.62);
}
