/**
 * UI 渲染工具 - 优化版
 */
import { Config } from './config.js';
import { formatTime } from './utils.js';

// 星空粒子系统
class StarField {
  constructor() {
    this.stars = [];
    this.shootingStars = [];
    this.lastShootTime = 0;
    this._initStars();
  }

  _initStars() {
    for (let i = 0; i < 80; i++) {
      this.stars.push({
        x: Math.random() * Config.DESIGN_WIDTH,
        y: Math.random() * Config.DESIGN_HEIGHT,
        size: Math.random() * 2 + 0.5,
        twinkle: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random() * 1.5,
        brightness: 0.3 + Math.random() * 0.7,
      });
    }
  }

  update(dt) {
    const t = dt * 0.001;
    
    // 更新星星闪烁
    for (const star of this.stars) {
      star.twinkle += t * star.speed;
      star.brightness = 0.3 + Math.sin(star.twinkle) * 0.35 + 0.35;
    }

    // 随机生成流星
    this.lastShootTime += dt;
    if (this.lastShootTime > 3000 + Math.random() * 5000) {
      this.lastShootTime = 0;
      this.shootingStars.push({
        x: Math.random() * Config.DESIGN_WIDTH * 0.8,
        y: -10,
        vx: 3 + Math.random() * 4,
        vy: 2 + Math.random() * 3,
        life: 1.0,
        length: 30 + Math.random() * 40,
        size: 2 + Math.random() * 2,
      });
    }

    // 更新流星
    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const s = this.shootingStars[i];
      s.x += s.vx;
      s.y += s.vy;
      s.life -= 0.015;
      if (s.life <= 0 || s.y > Config.DESIGN_HEIGHT + 50) {
        this.shootingStars.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    // 绘制星星
    for (const star of this.stars) {
      ctx.globalAlpha = star.brightness;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fill();
      
      // 星星光晕
      if (star.size > 1.2) {
        ctx.globalAlpha = star.brightness * 0.3;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 绘制流星
    for (const s of this.shootingStars) {
      ctx.save();
      ctx.globalAlpha = s.life;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = s.size;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.length * (s.vx / 6), s.y - s.length * (s.vy / 4));
      ctx.stroke();

      // 流星头部光晕
      const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size * 4);
      grad.addColorStop(0, `rgba(255,255,255,${s.life})`);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
}

// 云朵系统
class CloudSystem {
  constructor() {
    this.clouds = [];
    this._initClouds();
  }

  _initClouds() {
    for (let i = 0; i < 6; i++) {
      this.clouds.push({
        x: Math.random() * Config.DESIGN_WIDTH * 1.5 - Config.DESIGN_WIDTH * 0.25,
        y: 30 + Math.random() * 120,
        size: 30 + Math.random() * 40,
        speed: 0.15 + Math.random() * 0.25,
        opacity: 0.15 + Math.random() * 0.25,
      });
    }
  }

  update(dt) {
    const t = dt * 0.001;
    for (const cloud of this.clouds) {
      cloud.x += cloud.speed * t * 10;
      if (cloud.x > Config.DESIGN_WIDTH + cloud.size * 3) {
        cloud.x = -cloud.size * 3;
        cloud.y = 30 + Math.random() * 120;
      }
    }
  }

  draw(ctx) {
    for (const cloud of this.clouds) {
      ctx.save();
      ctx.globalAlpha = cloud.opacity;
      ctx.fillStyle = '#FFFFFF';
      
      const s = cloud.size;
      ctx.beginPath();
      ctx.arc(cloud.x, cloud.y, s * 0.6, 0, Math.PI * 2);
      ctx.arc(cloud.x + s * 0.5, cloud.y - s * 0.2, s * 0.45, 0, Math.PI * 2);
      ctx.arc(cloud.x + s * 0.9, cloud.y, s * 0.35, 0, Math.PI * 2);
      ctx.arc(cloud.x - s * 0.3, cloud.y + s * 0.1, s * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

export const UI = {
  // 全局背景元素
  _starField: null,
  _cloudSystem: null,
  _bgGradient: null,

  _initBg() {
    if (!this._starField) {
      this._starField = new StarField();
      this._cloudSystem = new CloudSystem();
    }
  },

  // 绘制圆角矩形
  roundRect(ctx, x, y, w, h, r) {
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
  },

  // 绘制渐变按钮（玻璃拟态风格）
  drawButton(ctx, x, y, w, h, text, color, shadowColor, fontSize = 18) {
    ctx.save();
    
    // 按钮阴影（多层）
    ctx.shadowColor = 'rgba(0,0,0,0.2)';
    ctx.shadowBlur = 15;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    this.roundRect(ctx, x, y + 4, w, h, 14);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // 按钮主体渐变
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, this._lightenColor(color, 20));
    grad.addColorStop(0.5, color);
    grad.addColorStop(1, this._darkenColor(color, 15));
    ctx.fillStyle = grad;
    this.roundRect(ctx, x, y, w, h, 14);
    ctx.fill();

    // 玻璃高光效果
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    this.roundRect(ctx, x + 2, y + 2, w - 4, h * 0.45, 12);
    ctx.fill();

    // 边框高光
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, x, y, w, h, 14);
    ctx.stroke();

    // 文字（带阴影）
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 1;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${fontSize}px "Segoe UI", "Microsoft YaHei", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + w / 2, y + h / 2 + 1);
    
    ctx.restore();
  },

  // 绘制HUD（毛玻璃风格）
  drawHUD(ctx, canvasWidth, level, score, currentSteps, targetSteps, timeLeft) {
    const barH = 56;
    const padding = 12;

    ctx.save();
    
    // 毛玻璃背景
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.shadowColor = 'rgba(108,92,231,0.15)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 5;
    this.roundRect(ctx, padding, padding, canvasWidth - padding * 2, barH, 16);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // 边框
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1;
    this.roundRect(ctx, padding, padding, canvasWidth - padding * 2, barH, 16);
    ctx.stroke();

    // 关卡标签
    const tagW = 60;
    const tagH = 24;
    const tagX = padding + 12;
    const tagY = padding + (barH - tagH) / 2;
    const tagGrad = ctx.createLinearGradient(tagX, tagY, tagX + tagW, tagY + tagH);
    tagGrad.addColorStop(0, '#6C5CE7');
    tagGrad.addColorStop(1, '#A29BFE');
    ctx.fillStyle = tagGrad;
    this.roundRect(ctx, tagX, tagY, tagW, tagH, 8);
    ctx.fill();
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 13px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`第${level}关`, tagX + tagW / 2, tagY + tagH / 2);

    // 分数
    ctx.fillStyle = '#6C5CE7';
    ctx.font = 'bold 16px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(score.toString(), tagX + tagW + 15, padding + barH / 2 - 6);
    ctx.fillStyle = '#999';
    ctx.font = '11px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.fillText('分数', tagX + tagW + 15, padding + barH / 2 + 12);

    // 进度条（渐变风格）
    const barX = canvasWidth / 2 - 55;
    const barY = padding + 12;
    const barW = 110;
    const barH2 = 18;
    const progress = Math.min(1, currentSteps / targetSteps);

    // 进度条背景
    ctx.fillStyle = 'rgba(108,92,231,0.1)';
    this.roundRect(ctx, barX, barY, barW, barH2, 9);
    ctx.fill();

    // 进度条填充（渐变）
    if (progress > 0) {
      const progressGrad = ctx.createLinearGradient(barX, barY, barX + barW * progress, barY);
      progressGrad.addColorStop(0, '#6C5CE7');
      progressGrad.addColorStop(1, progress >= 1 ? '#00B894' : '#A29BFE');
      ctx.fillStyle = progressGrad;
      this.roundRect(ctx, barX, barY, barW * progress, barH2, 9);
      ctx.fill();

      // 进度条高光
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      this.roundRect(ctx, barX + 2, barY + 2, barW * progress - 4, barH2 * 0.4, 7);
      ctx.fill();
    }

    // 进度文字
    ctx.fillStyle = '#6C5CE7';
    ctx.font = 'bold 11px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${currentSteps}/${targetSteps}`, canvasWidth / 2, barY + barH2 + 14);

    // 计时器
    const timeColor = timeLeft <= 5 ? '#E17055' : '#6C5CE7';
    const timeSize = timeLeft <= 5 ? 22 : 18;
    
    ctx.fillStyle = timeColor;
    ctx.font = `bold ${timeSize}px "Segoe UI", "Microsoft YaHei", sans-serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(formatTime(timeLeft), canvasWidth - padding - 15, padding + barH / 2 - 4);

    // 计时器标签
    ctx.fillStyle = '#999';
    ctx.font = '11px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.fillText('剩余', canvasWidth - padding - 15, padding + barH / 2 + 14);

    // 低时间警告动画
    if (timeLeft <= 5 && timeLeft > 0) {
      const pulse = Math.sin(Date.now() * 0.008) * 0.3 + 0.7;
      ctx.globalAlpha = pulse;
      ctx.strokeStyle = '#E17055';
      ctx.lineWidth = 2;
      this.roundRect(ctx, padding, padding, canvasWidth - padding * 2, barH, 16);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  },

  // 绘制连击显示（更华丽）
  drawCombo(ctx, canvasWidth, combo, multiplier, animProgress) {
    if (combo < 2) return;

    const centerX = canvasWidth / 2;
    const y = 120;

    ctx.save();
    ctx.globalAlpha = Math.min(1, animProgress * 2);
    const scale = 1 + (1 - animProgress) * 0.4;
    ctx.translate(centerX, y);
    ctx.scale(scale, scale);

    // 连击背景光晕
    const glowSize = 60 + combo * 3;
    const glowGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, glowSize);
    glowGrad.addColorStop(0, `rgba(255,159,67,${0.3 * animProgress})`);
    glowGrad.addColorStop(1, 'rgba(255,159,67,0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(0, 0, glowSize, 0, Math.PI * 2);
    ctx.fill();

    // 连击数字
    ctx.fillStyle = '#FF9F43';
    ctx.font = 'bold 28px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(255,159,67,0.5)';
    ctx.shadowBlur = 10;
    ctx.fillText(`${combo} 连击!`, 0, 0);

    // 倍率
    if (multiplier > 1) {
      ctx.fillStyle = '#E17055';
      ctx.font = 'bold 16px "Segoe UI", "Microsoft YaHei", sans-serif';
      ctx.shadowColor = 'rgba(225,112,85,0.5)';
      ctx.fillText(`x${multiplier}`, 0, 24);
    }

    ctx.restore();
  },

  // 绘制飘字效果（带渐变）
  drawFloatingText(ctx, texts) {
    for (const ft of texts) {
      ctx.save();
      ctx.globalAlpha = ft.alpha;
      ctx.translate(ft.x, ft.y);
      ctx.scale(ft.scale, ft.scale);
      
      ctx.shadowColor = ft.color || '#00B894';
      ctx.shadowBlur = 8;
      ctx.fillStyle = ft.color || '#00B894';
      ctx.font = `bold ${ft.fontSize || 16}px "Segoe UI", "Microsoft YaHei", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ft.text, 0, 0);
      
      ctx.restore();
    }
  },

  // 绘制粒子（带光晕）
  drawParticles(ctx, particles) {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = p.life;
      
      // 粒子光晕
      const glowGrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * p.life * 2);
      glowGrad.addColorStop(0, p.color);
      glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life * 2, 0, Math.PI * 2);
      ctx.fill();

      // 粒子核心
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.restore();
    }
  },

  // 绘制背景（星空夜景风格）
  drawBackground(ctx, canvasWidth, canvasHeight, dt = 16) {
    this._initBg();
    this._starField.update(dt);
    this._cloudSystem.update(dt);

    // 深色渐变天空
    const grad = ctx.createLinearGradient(0, 0, 0, canvasHeight);
    grad.addColorStop(0, '#0F0C29');
    grad.addColorStop(0.3, '#1A1A3E');
    grad.addColorStop(0.6, '#24243E');
    grad.addColorStop(1, '#302B63');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // 远处的山峦轮廓
    this._drawMountains(ctx, canvasWidth, canvasHeight);

    // 星星
    this._starField.draw(ctx);

    // 云朵
    this._cloudSystem.draw(ctx);

    // 月亮
    this._drawMoon(ctx, canvasWidth * 0.85, 60);
  },

  _drawMountains(ctx, cw, ch) {
    ctx.save();
    ctx.globalAlpha = 0.15;
    
    // 远山
    ctx.fillStyle = '#4A3F8A';
    ctx.beginPath();
    ctx.moveTo(0, ch);
    ctx.lineTo(0, ch * 0.75);
    ctx.lineTo(cw * 0.15, ch * 0.65);
    ctx.lineTo(cw * 0.3, ch * 0.72);
    ctx.lineTo(cw * 0.5, ch * 0.6);
    ctx.lineTo(cw * 0.7, ch * 0.68);
    ctx.lineTo(cw * 0.85, ch * 0.58);
    ctx.lineTo(cw, ch * 0.65);
    ctx.lineTo(cw, ch);
    ctx.closePath();
    ctx.fill();

    // 近山
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = '#2D2566';
    ctx.beginPath();
    ctx.moveTo(0, ch);
    ctx.lineTo(0, ch * 0.82);
    ctx.lineTo(cw * 0.2, ch * 0.75);
    ctx.lineTo(cw * 0.4, ch * 0.8);
    ctx.lineTo(cw * 0.6, ch * 0.72);
    ctx.lineTo(cw * 0.8, ch * 0.78);
    ctx.lineTo(cw, ch * 0.7);
    ctx.lineTo(cw, ch);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  },

  _drawMoon(ctx, x, y) {
    ctx.save();
    
    // 月亮光晕
    const glowGrad = ctx.createRadialGradient(x, y, 15, x, y, 80);
    glowGrad.addColorStop(0, 'rgba(255,255,200,0.3)');
    glowGrad.addColorStop(0.5, 'rgba(255,255,200,0.1)');
    glowGrad.addColorStop(1, 'rgba(255,255,200,0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(x, y, 80, 0, Math.PI * 2);
    ctx.fill();

    // 月亮主体
    ctx.fillStyle = '#FFFDE7';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    // 月亮阴影（制造弯月效果）
    ctx.fillStyle = '#24243E';
    ctx.beginPath();
    ctx.arc(x + 8, y - 3, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },

  // 颜色工具函数
  _lightenColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.min(255, (num >> 16) + amt);
    const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
    const B = Math.min(255, (num & 0x0000FF) + amt);
    return `#${(1 << 24 | R << 16 | G << 8 | B).toString(16).slice(1)}`;
  },

  _darkenColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.max(0, (num >> 16) - amt);
    const G = Math.max(0, ((num >> 8) & 0x00FF) - amt);
    const B = Math.max(0, (num & 0x0000FF) - amt);
    return `#${(1 << 24 | R << 16 | G << 8 | B).toString(16).slice(1)}`;
  },
};
