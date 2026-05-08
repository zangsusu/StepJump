/**
 * 工具函数
 */
import { Config } from './config.js';

// 获取连击倍率
export function getComboMultiplier(combo) {
  const { thresholds, multipliers } = Config.COMBO;
  let mult = multipliers[0];
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if (combo >= thresholds[i]) {
      mult = multipliers[i];
      break;
    }
  }
  return mult;
}

// 缓动函数
export const Ease = {
  linear: t => t,
  easeIn: t => t * t,
  easeOut: t => t * (2 - t),
  easeInOut: t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
  bounceOut: t => {
    if (t < 1 / 2.75) return 7.5625 * t * t;
    if (t < 2 / 2.75) return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75;
    if (t < 2.5 / 2.75) return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375;
    return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375;
  },
  backOut: t => {
    const s = 1.70158;
    return --t * t * ((s + 1) * t + s) + 1;
  },
};

// 随机整数
export function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 随机打乱数组
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 生成随机字母（大写）
export function randomLetters(count) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const result = [];
  const used = new Set();
  while (result.length < count && result.length < 26) {
    const idx = randInt(0, 25);
    const ch = alphabet[idx];
    if (!used.has(ch)) {
      used.add(ch);
      result.push(ch);
    }
  }
  return result;
}

// lerp
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

// clamp
export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

// 格式化时间
export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// 粒子效果数据
export function createParticles(x, y, color, count = 8) {
  const particles = [];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 / count) * i + Math.random() * 0.5;
    const speed = 2 + Math.random() * 3;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      life: 1.0,
      decay: 0.02 + Math.random() * 0.02,
      size: 3 + Math.random() * 4,
      color,
    });
  }
  return particles;
}
