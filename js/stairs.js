/**
 * 台阶系统 - 精致卡通风格，左右交替向上
 * 立体3D平台 + 装饰花草 + 发光粒子
 */
import { Config } from './config.js';
import { lerp } from './utils.js';
import { ItemManager } from './items.js';

export class Stairs {
  constructor() {
    this.steps = [];
    this.totalSteps = 0;
    this.cameraY = 0;
    this.targetCameraY = 0;
    this.sparklePhase = 0;
  }

  generate(totalSteps, canvasWidth, startY) {
    this.steps = [];
    this.totalSteps = totalSteps;
    this.cameraY = 0;
    this.targetCameraY = 0;
    const sw = Config.STAIR.width;
    const sh = Config.STAIR.height;
    const leftX = canvasWidth * 0.22;
    const rightX = canvasWidth * 0.78;
    const layerH = sh + Config.STAIR.depth + 24;

    // 精致糖果色配色（带发光感）
    const palettes = [
      { top: '#B8B0FF', mid: '#8B7FE8', front: '#6C5CE7', side: '#4834D4', glow: '#D4BBFF', rim: '#E8DFFF' },
      { top: '#8EC8FF', mid: '#5BA3E6', front: '#2E86DE', side: '#1B6EC2', glow: '#B8E0FF', rim: '#D6EFFF' },
      { top: '#FFB8C6', mid: '#FF8FA3', front: '#E8567F', side: '#C73E6A', glow: '#FFD6DE', rim: '#FFE8ED' },
      { top: '#6EFFD4', mid: '#3EDBB0', front: '#00B894', side: '#009674', glow: '#A8FFE8', rim: '#D0FFF2' },
      { top: '#FFE89A', mid: '#FFD56B', front: '#F0B030', side: '#D4981A', glow: '#FFF3CC', rim: '#FFF9E6' },
    ];

    // 装饰类型（每层随机分配）
    const decoTypes = ['flower', 'mushroom', 'grass', 'gem', 'star', 'none'];

    let y = startY;
    for (let i = 0; i < totalSteps + 5; i++) {
      const side = i % 2 === 0 ? 'left' : 'right';
      const x = side === 'left' ? leftX : rightX;
      const palette = palettes[i % palettes.length];
      // 固定装饰类型（用 index 做伪随机，保证每次生成一致）
      const deco = decoTypes[(i * 7 + 3) % decoTypes.length];
      this.steps.push({ x, y, side, index: i, palette, deco });
      y -= layerH;
    }
  }

  getStepPosition(index) {
    if (index < 0 || index >= this.steps.length) return null;
    const s = this.steps[index];
    return { x: s.x, y: s.y };
  }

  updateCamera(targetY, canvasHeight, dt) {
    const targetScreenY = canvasHeight * 0.6;
    this.targetCameraY = targetScreenY - targetY;
    if (this.targetCameraY < 0) this.targetCameraY = 0;
    const factor = 1 - Math.pow(1 - 0.2, dt / 16.67);
    this.cameraY = lerp(this.cameraY, this.targetCameraY, factor);
  }

  update(dt) {
    this.sparklePhase += dt * 0.002;
  }

  draw(ctx, canvasWidth, canvasHeight) {
    ctx.save();
    ctx.translate(0, this.cameraY);

    const sw = Config.STAIR.width;
    const sh = Config.STAIR.height;
    const sd = Config.STAIR.depth;
    const viewTop = -this.cameraY - 100;
    const viewBottom = -this.cameraY + canvasHeight + 100;

    for (let i = 0; i < this.steps.length; i++) {
      const step = this.steps[i];
      if (step.y < viewTop || step.y > viewBottom) continue;

      const cx = step.x;
      const cy = step.y;
      const pal = step.palette;
      const left = cx - sw / 2;
      const r = 10;

      // ===== 台阶底部阴影（柔和椭圆）=====
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + sh + sd + 4, sw * 0.45, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // ===== 台阶右侧面（3D深度）=====
      const sideW = 8;
      ctx.fillStyle = pal.side;
      ctx.beginPath();
      ctx.moveTo(left + sw, cy + r);
      ctx.lineTo(left + sw + sideW, cy + r - 3);
      ctx.lineTo(left + sw + sideW, cy + sh + sd - 3);
      ctx.lineTo(left + sw, cy + sh + sd);
      ctx.closePath();
      ctx.fill();

      // 右侧面高光
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath();
      ctx.moveTo(left + sw, cy + r);
      ctx.lineTo(left + sw + sideW, cy + r - 3);
      ctx.lineTo(left + sw + sideW, cy + r + (sh + sd) * 0.4);
      ctx.lineTo(left + sw, cy + r + (sh + sd) * 0.4);
      ctx.closePath();
      ctx.fill();

      // ===== 台阶正面（圆角矩形 + 渐变）=====
      const frontGrad = ctx.createLinearGradient(left, cy, left, cy + sh + sd);
      frontGrad.addColorStop(0, pal.mid);
      frontGrad.addColorStop(0.4, pal.front);
      frontGrad.addColorStop(1, pal.side);
      ctx.fillStyle = frontGrad;
      this._roundRect(ctx, left, cy, sw, sh + sd, r);
      ctx.fill();

      // ===== 台阶顶面（更亮的渐变）=====
      const topGrad = ctx.createLinearGradient(left, cy, left + sw, cy + sh);
      topGrad.addColorStop(0, pal.rim);
      topGrad.addColorStop(0.3, pal.top);
      topGrad.addColorStop(0.7, pal.mid);
      topGrad.addColorStop(1, pal.front);
      ctx.fillStyle = topGrad;
      this._roundRect(ctx, left, cy, sw, sh, r);
      ctx.fill();

      // ===== 顶面玻璃高光 =====
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      this._roundRect(ctx, left + 3, cy + 1, sw - 6, sh * 0.4, r - 1);
      ctx.fill();

      // ===== 顶面亮边 =====
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(left + r, cy + 1);
      ctx.lineTo(left + sw - r, cy + 1);
      ctx.stroke();

      // ===== 外轮廓柔光 =====
      ctx.strokeStyle = pal.glow;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.4;
      this._roundRect(ctx, left - 1, cy - 1, sw + 2, sh + sd + 2, r + 1);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // ===== 台阶编号（每5级）=====
      if (i > 0 && i <= this.totalSteps && i % 5 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.font = 'bold 10px "Segoe UI", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(i.toString(), cx, cy + sh / 2);
      }

      // ===== 顶部装饰物 =====
      this._drawDecoration(ctx, step, sw, sh);

      // ===== 道具 & 障碍物 =====
      ItemManager.drawItem(ctx, step, this.sparklePhase);
      ItemManager.drawObstacle(ctx, step, this.sparklePhase);

      // ===== 连接路径 =====
      if (i < this.steps.length - 1) {
        const next = this.steps[i + 1];
        if (next.y >= viewTop && next.y <= viewBottom) {
          this._drawPath(ctx, step, next, sw, sh);
        }
      }
    }

    // ===== 全局闪烁粒子 =====
    this._drawSparkles(ctx, viewTop, viewBottom, sw, sh);

    ctx.restore();
  }

  // ===== 台阶顶部装饰 =====
  _drawDecoration(ctx, step, sw, sh) {
    const cx = step.x;
    const cy = step.y;
    const pal = step.palette;
    const t = this.sparklePhase;

    ctx.save();
    switch (step.deco) {
      case 'flower': {
        // 小花朵
        const fx = cx + (step.side === 'left' ? sw * 0.3 : -sw * 0.3);
        const fy = cy - 3;
        const fSize = 5 + Math.sin(t + step.index) * 1;
        // 茎
        ctx.strokeStyle = '#6ABF69';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx, fy - 8);
        ctx.stroke();
        // 花瓣
        const petalColor = step.index % 2 === 0 ? '#FF8FA3' : '#FFD56B';
        for (let p = 0; p < 5; p++) {
          const angle = (p / 5) * Math.PI * 2 + t * 0.3;
          ctx.fillStyle = petalColor;
          ctx.beginPath();
          ctx.ellipse(
            fx + Math.cos(angle) * fSize, fy - 8 + Math.sin(angle) * fSize,
            3, 2, angle, 0, Math.PI * 2
          );
          ctx.fill();
        }
        // 花芯
        ctx.fillStyle = '#FFF3CC';
        ctx.beginPath();
        ctx.arc(fx, fy - 8, 2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'mushroom': {
        const mx = cx + (step.side === 'left' ? -sw * 0.25 : sw * 0.25);
        const my = cy - 2;
        // 蘑菇柄
        ctx.fillStyle = '#FFF5E6';
        ctx.fillRect(mx - 2, my - 6, 4, 6);
        // 蘑菇帽
        ctx.fillStyle = pal.glow;
        ctx.beginPath();
        ctx.arc(mx, my - 7, 6, Math.PI, 0);
        ctx.fill();
        // 斑点
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.beginPath();
        ctx.arc(mx - 2, my - 9, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(mx + 2, my - 8, 1, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'grass': {
        const gx = cx;
        const gy = cy - 1;
        ctx.strokeStyle = '#6ABF69';
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        for (let g = -2; g <= 2; g++) {
          const sway = Math.sin(t * 2 + g + step.index) * 2;
          ctx.beginPath();
          ctx.moveTo(gx + g * 4, gy);
          ctx.quadraticCurveTo(gx + g * 4 + sway, gy - 6, gx + g * 4 + sway * 0.5, gy - 10 - Math.abs(g));
          ctx.stroke();
        }
        break;
      }
      case 'gem': {
        const gx = cx + (step.side === 'left' ? sw * 0.2 : -sw * 0.2);
        const gy = cy - 5;
        const glow = 0.6 + Math.sin(t * 3 + step.index) * 0.4;
        ctx.globalAlpha = glow;
        const gemColor = step.index % 3 === 0 ? '#FF6B6B' : step.index % 3 === 1 ? '#4ECDC4' : '#FFE66D';
        const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, 6);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.4, gemColor);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(gx, gy, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        // 宝石本体
        ctx.fillStyle = gemColor;
        ctx.beginPath();
        ctx.moveTo(gx, gy - 4);
        ctx.lineTo(gx + 3, gy);
        ctx.lineTo(gx, gy + 3);
        ctx.lineTo(gx - 3, gy);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'star': {
        const sx = cx + (step.side === 'left' ? sw * 0.25 : -sw * 0.25);
        const sy = cy - 6;
        const sGlow = 0.5 + Math.sin(t * 2.5 + step.index) * 0.5;
        ctx.globalAlpha = sGlow;
        ctx.fillStyle = '#FFD700';
        this._drawTinyStar(ctx, sx, sy, 4);
        ctx.globalAlpha = 1;
        break;
      }
    }
    ctx.restore();
  }

  // ===== 连接路径（虚线 + 箭头）=====
  _drawPath(ctx, step, next, sw, sh) {
    const fromEdge = step.side === 'left' ? step.x + sw / 2 : step.x - sw / 2;
    const toEdge = next.side === 'left' ? next.x + sw / 2 : next.x - sw / 2;
    const fromY = step.y + sh / 2;
    const toY = next.y + sh / 2;
    const midX = (fromEdge + toEdge) / 2;
    const midY = (fromY + toY) / 2 + 18;

    // 虚线路径
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 7]);
    ctx.beginPath();
    ctx.moveTo(fromEdge, fromY);
    ctx.quadraticCurveTo(midX, midY, toEdge, toY);
    ctx.stroke();
    ctx.setLineDash([]);

    // 路径上的小光点
    const dotCount = 3;
    for (let d = 1; d <= dotCount; d++) {
      const t = d / (dotCount + 1);
      const dx = (1 - t) * (1 - t) * fromEdge + 2 * (1 - t) * t * midX + t * t * toEdge;
      const dy = (1 - t) * (1 - t) * fromY + 2 * (1 - t) * t * midY + t * t * toY;
      const pulse = 0.3 + Math.sin(this.sparklePhase * 3 + d * 2) * 0.3;
      ctx.fillStyle = `rgba(255,255,255,${pulse})`;
      ctx.beginPath();
      ctx.arc(dx, dy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ===== 全局闪烁粒子 =====
  _drawSparkles(ctx, viewTop, viewBottom, sw, sh) {
    for (let i = 0; i < this.steps.length; i++) {
      const step = this.steps[i];
      if (step.y < viewTop || step.y > viewBottom) continue;
      if (i % 3 !== 0) continue;

      const sparkle = Math.sin(this.sparklePhase * 2 + i * 1.7) * 0.5 + 0.5;
      if (sparkle > 0.4) {
        const sx = step.x + Math.sin(i * 3.7) * sw * 0.35;
        const sy = step.y - sh - 8 + Math.sin(this.sparklePhase * 2 + i) * 4;
        ctx.fillStyle = `rgba(255,255,255,${sparkle * 0.5})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.5 + sparkle, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // ===== 小星星 =====
  _drawTinyStar(ctx, x, y, size) {
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.lineTo(x + Math.cos(a) * size, y + Math.sin(a) * size);
      const mid = a + Math.PI / 4;
      ctx.lineTo(x + Math.cos(mid) * size * 0.35, y + Math.sin(mid) * size * 0.35);
    }
    ctx.closePath();
    ctx.fill();
  }

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}
