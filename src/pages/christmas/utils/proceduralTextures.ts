import * as THREE from 'three';
import type { MemoryItem } from '../types/christmas';

/**
 * 生成柔和发光的圆形粒子贴图（雪花 / 星尘）
 */
export function createGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.25, 'rgba(255, 255, 255, 0.85)');
  grad.addColorStop(0.55, 'rgba(220, 240, 255, 0.25)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * 为相框生成冬日/圣诞艺术插画纹理（与参考图相框风格一致：月夜、雪山、极光、松林）
 */
export function createPresetMemoryTexture(style: MemoryItem['presetStyle']): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const palettes: Record<MemoryItem['presetStyle'], [string, string, string]> = {
    aurora: ['#0f3456', '#1b6b7a', '#5efce8'],
    moon: ['#12295c', '#24589c', '#88ccff'],
    cabin: ['#3b1b4a', '#7c2d68', '#ffb074'],
    reindeer: ['#12345e', '#266c8e', '#a3f0ff'],
    starlight: ['#26144d', '#542c96', '#ffe082'],
    snow: ['#153f5e', '#2b7a9e', '#bfefff'],
  };

  const [topCol, midCol, glowCol] = palettes[style];

  // 天空渐变
  const skyGrad = ctx.createLinearGradient(0, 0, 0, size);
  skyGrad.addColorStop(0, topCol);
  skyGrad.addColorStop(0.65, midCol);
  skyGrad.addColorStop(1, '#132d4c');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, size, size);

  // 极光光带
  const auroraGrad = ctx.createRadialGradient(size * 0.5, size * 0.35, 10, size * 0.5, size * 0.35, size * 0.58);
  auroraGrad.addColorStop(0, glowCol + '88');
  auroraGrad.addColorStop(0.5, glowCol + '33');
  auroraGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = auroraGrad;
  ctx.fillRect(0, 0, size, size);

  // 繁星
  ctx.fillStyle = '#e8f4ff';
  for (let i = 0; i < 45; i++) {
    const x = ((i * 97) % 480) + 16;
    const y = ((i * 61) % 240) + 16;
    const r = (i % 3) * 0.8 + 0.8;
    ctx.globalAlpha = 0.4 + (i % 5) * 0.12;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 柔和明月（避免纯白刺眼）
  const moonX = size * 0.5;
  const moonY = size * 0.32;
  const moonGlow = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 56);
  moonGlow.addColorStop(0, '#eef6ffbb');
  moonGlow.addColorStop(0.35, '#d6ecff55');
  moonGlow.addColorStop(1, 'transparent');
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 56, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e6f2ff';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 18, 0, Math.PI * 2);
  ctx.fill();

  // 远山剪影（冰蓝层次）
  ctx.fillStyle = '#173e66';
  ctx.beginPath();
  ctx.moveTo(0, size * 0.72);
  ctx.lineTo(size * 0.22, size * 0.52);
  ctx.lineTo(size * 0.42, size * 0.66);
  ctx.lineTo(size * 0.65, size * 0.48);
  ctx.lineTo(size * 0.85, size * 0.64);
  ctx.lineTo(size, size * 0.56);
  ctx.lineTo(size, size);
  ctx.lineTo(0, size);
  ctx.closePath();
  ctx.fill();

  // 近景雪山高光
  ctx.fillStyle = glowCol + '44';
  ctx.beginPath();
  ctx.moveTo(size * 0.65, size * 0.48);
  ctx.lineTo(size * 0.74, size * 0.58);
  ctx.lineTo(size * 0.67, size * 0.56);
  ctx.lineTo(size * 0.61, size * 0.59);
  ctx.closePath();
  ctx.fill();

  // 底部松林剪影
  ctx.fillStyle = '#05121f';
  for (let x = 15; x < size; x += 38) {
    const h = 50 + ((x * 13) % 45);
    ctx.beginPath();
    ctx.moveTo(x, size - 25);
    ctx.lineTo(x + 18, size - 25 - h);
    ctx.lineTo(x + 36, size - 25);
    ctx.closePath();
    ctx.fill();
  }

  // 雪地前景
  ctx.fillStyle = '#0b1e33';
  ctx.fillRect(0, size - 32, size, 32);

  // 如果是小屋风格，画一个温暖亮灯的小木屋
  if (style === 'cabin') {
    ctx.fillStyle = '#1b0f1e';
    ctx.fillRect(size * 0.42, size * 0.76, 80, 56);
    ctx.beginPath();
    ctx.moveTo(size * 0.4, size * 0.76);
    ctx.lineTo(size * 0.5, size * 0.66);
    ctx.lineTo(size * 0.6, size * 0.76);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffbe55';
    ctx.fillRect(size * 0.46, size * 0.8, 16, 18);
    ctx.fillRect(size * 0.52, size * 0.8, 16, 18);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
