/**
 * 字母目标显示
 */
import { Config } from './config.js';
import { randomLetters, shuffle } from './utils.js';

export class LetterManager {
  constructor() {
    this.targetLetter = '';      // 当前需要输入的字母
    this.letterOptions = [];     // 屏幕上显示的字母选项
    this.showingLetters = false; // 是否正在显示字母
    this.appearAnim = 0;        // 出现动画 0~1
    this.shakeAnim = 0;         // 抖动动画
    this.glowPhase = 0;         // 发光动画
  }

  generateRound(letterCount) {
    const letters = randomLetters(letterCount);
    this.targetLetter = letters[Math.floor(Math.random() * letters.length)];
    this.letterOptions = shuffle(letters);
    this.showingLetters = true;
    this.appearAnim = 0;
    this.glowPhase = 0;
  }

  update(dt) {
    if (this.appearAnim < 1) {
      this.appearAnim = Math.min(1, this.appearAnim + dt / 200);
    }
    this.glowPhase += dt * 0.003;
    if (this.shakeAnim > 0) {
      this.shakeAnim = Math.max(0, this.shakeAnim - dt / 150);
    }
  }

  // 检查输入是否正确
  checkInput(letter) {
    if (letter === this.targetLetter) {
      this.showingLetters = false;
      return true;
    }
    this.shakeAnim = 1;
    return false;
  }

  drawTarget(ctx, canvasWidth, canvasHeight) {
    if (!this.showingLetters) return;

    const centerX = canvasWidth / 2;
    const centerY = canvasHeight * 0.2;
    const t = Math.min(1, this.appearAnim * 1.5);

    // 背景光晕
    const glowSize = 50 + Math.sin(this.glowPhase) * 5;
    const grad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, glowSize);
    grad.addColorStop(0, 'rgba(108,92,231,0.15)');
    grad.addColorStop(1, 'rgba(108,92,231,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(centerX, centerY, glowSize, 0, Math.PI * 2);
    ctx.fill();

    // 目标字母
    ctx.save();
    ctx.translate(centerX, centerY);

    // 抖动
    if (this.shakeAnim > 0) {
      const shakeX = Math.sin(this.shakeAnim * 20) * 5 * this.shakeAnim;
      ctx.translate(shakeX, 0);
    }

    const scale = t;
    ctx.scale(scale, scale);

    // 字母背景圆
    ctx.fillStyle = Config.COLORS.btnPrimary;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();

    // 字母
    ctx.fillStyle = Config.COLORS.white;
    ctx.font = 'bold 36px "Arial", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.targetLetter, 0, 2);

    ctx.restore();

    // "输入这个字母" 提示
    ctx.fillStyle = Config.COLORS.textLight;
    ctx.font = '14px "Arial", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = t;
    ctx.fillText('输入这个字母 ↑', centerX, centerY + 45);
    ctx.globalAlpha = 1;
  }

  drawOptions(ctx, canvasWidth, canvasHeight) {
    if (!this.showingLetters) return;

    const options = this.letterOptions;
    const count = options.length;
    const cols = Config.LETTER.cols;
    const rows = Math.ceil(count / cols);
    const btnSize = Config.LETTER.size;
    const padding = Config.LETTER.padding;

    const gridWidth = cols * (btnSize + padding) - padding;
    const gridHeight = rows * (btnSize + padding) - padding;
    const startX = (canvasWidth - gridWidth) / 2;
    const startY = canvasHeight - gridHeight - 40;

    for (let i = 0; i < count; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * (btnSize + padding) + btnSize / 2;
      const y = startY + row * (btnSize + padding) + btnSize / 2;

      // 出现动画（延迟）
      const delay = i * 0.08;
      const t = Math.max(0, Math.min(1, (this.appearAnim - delay) * 3));
      if (t <= 0) continue;

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(t, t);

      // 按钮阴影
      ctx.fillStyle = 'rgba(0,0,0,0.1)';
      ctx.beginPath();
      ctx.arc(0, 3, btnSize / 2, 0, Math.PI * 2);
      ctx.fill();

      // 按钮背景
      const isTarget = options[i] === this.targetLetter;
      ctx.fillStyle = isTarget ? Config.COLORS.letterActive : Config.COLORS.letterBg;
      ctx.beginPath();
      ctx.arc(0, 0, btnSize / 2, 0, Math.PI * 2);
      ctx.fill();

      // 按钮文字
      ctx.fillStyle = Config.COLORS.white;
      ctx.font = 'bold 22px "Arial", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(options[i], 0, 1);

      ctx.restore();
    }

    // 存储按钮位置供点击检测
    this._buttonRects = [];
    for (let i = 0; i < count; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * (btnSize + padding);
      const y = startY + row * (btnSize + padding);
      this._buttonRects.push({
        x, y,
        w: btnSize, h: btnSize,
        letter: options[i],
      });
    }
  }

  // 检测点击了哪个字母按钮
  hitTest(touchX, touchY) {
    if (!this._buttonRects) return null;
    for (const rect of this._buttonRects) {
      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2;
      const r = rect.w / 2;
      const dx = touchX - cx;
      const dy = touchY - cy;
      if (dx * dx + dy * dy <= r * r) {
        return rect.letter;
      }
    }
    return null;
  }
}
