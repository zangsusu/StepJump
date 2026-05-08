/**
 * 结算场景 - 集成成就/金币显示
 */
import { Config } from '../config.js';
import { UI } from '../ui.js';
import { Ease, createParticles } from '../utils.js';

export class ResultScene {
  constructor(game) {
    this.game = game;
    this.result = null;
    this.animProgress = 0;
    this.particles = [];
    this.buttons = [];
    this.starPhase = 0;
    this._lastDt = 16;
  }

  enter(result) {
    this.result = result || { level: 1, score: 0, win: false, achievementsEarned: [], coinsEarned: 0 };
    this.animProgress = 0;
    this.particles = [];
    this.starPhase = 0;
  }

  update(dt) {
    this.animProgress = Math.min(1, this.animProgress + dt / 800);
    this.starPhase += dt * 0.003;
    this._lastDt = dt;

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.05;
      p.life -= p.decay;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    if (this.result.win && Math.random() < 0.05) {
      this.particles.push(...createParticles(
        Math.random() * Config.DESIGN_WIDTH,
        -10,
        ['#FFD700', '#FF6B6B', '#6C5CE7', '#00B894'][Math.floor(Math.random() * 4)],
        3
      ));
    }
  }

  draw(ctx, canvasWidth, canvasHeight) {
    UI.drawBackground(ctx, canvasWidth, canvasHeight, this._lastDt);
    UI.drawParticles(ctx, this.particles);

    const t = Ease.backOut(Math.min(1, this.animProgress * 1.3));
    const { level, score, win, achievementsEarned = [], coinsEarned = 0 } = this.result;

    // ===== 标题 =====
    ctx.save();
    ctx.translate(canvasWidth / 2, canvasHeight * 0.12);
    ctx.scale(t, t);
    if (win) {
      const glowGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 80);
      glowGrad.addColorStop(0, 'rgba(0,184,148,0.3)');
      glowGrad.addColorStop(1, 'rgba(0,184,148,0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 80, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = '#00B894';
      ctx.shadowBlur = 20;
      ctx.fillStyle = '#00B894';
      ctx.font = 'bold 36px "Segoe UI", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🎉 全部通关!', 0, 0);
    } else {
      ctx.shadowColor = '#E17055';
      ctx.shadowBlur = 15;
      ctx.fillStyle = '#E17055';
      ctx.font = 'bold 34px "Segoe UI", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('挑战结束', 0, 0);
    }
    ctx.restore();

    // ===== 数据卡片 =====
    const cardW = 280;
    const cardH = 160;
    const cardX = (canvasWidth - cardW) / 2;
    const cardY = canvasHeight * 0.25;
    const cardAlpha = Ease.easeOut(Math.max(0, (this.animProgress - 0.2) / 0.8));
    ctx.globalAlpha = cardAlpha;

    ctx.shadowColor = 'rgba(0,0,0,0.2)';
    ctx.shadowBlur = 25;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    UI.roundRect(ctx, cardX, cardY, cardW, cardH, 20);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1.5;
    UI.roundRect(ctx, cardX, cardY, cardW, cardH, 20);
    ctx.stroke();

    // 关卡标签
    const tagW = 80;
    const tagH = 24;
    const tagX = (canvasWidth - tagW) / 2;
    const tagY = cardY + 18;
    const tagGrad = ctx.createLinearGradient(tagX, tagY, tagX + tagW, tagY + tagH);
    tagGrad.addColorStop(0, '#6C5CE7');
    tagGrad.addColorStop(1, '#A29BFE');
    ctx.fillStyle = tagGrad;
    UI.roundRect(ctx, tagX, tagY, tagW, tagH, 10);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 12px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('到达关卡', tagX + tagW / 2, tagY + tagH / 2);

    // 关卡数字
    ctx.fillStyle = '#6C5CE7';
    ctx.font = 'bold 32px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.fillText(`第 ${level} 关`, canvasWidth / 2, cardY + 60);

    // 分隔线
    ctx.strokeStyle = 'rgba(108,92,231,0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cardX + 30, cardY + 80);
    ctx.lineTo(cardX + cardW - 30, cardY + 80);
    ctx.stroke();

    // 分数
    ctx.fillStyle = '#999';
    ctx.font = '12px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.fillText('总得分', canvasWidth / 2, cardY + 96);

    ctx.fillStyle = '#FF9F43';
    ctx.font = 'bold 30px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.shadowColor = 'rgba(255,159,67,0.3)';
    ctx.shadowBlur = 10;
    ctx.fillText(score.toString(), canvasWidth / 2, cardY + 128);
    ctx.shadowBlur = 0;

    ctx.globalAlpha = 1;

    // ===== 金币收入 =====
    if (coinsEarned > 0) {
      const coinY = cardY + cardH + 12;
      ctx.globalAlpha = cardAlpha;
      ctx.fillStyle = 'rgba(255,215,0,0.1)';
      UI.roundRect(ctx, cardX, coinY, cardW, 30, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,215,0,0.3)';
      ctx.lineWidth = 1;
      UI.roundRect(ctx, cardX, coinY, cardW, 30, 10);
      ctx.stroke();
      ctx.fillStyle = '#FFD700';
      ctx.font = 'bold 14px "Segoe UI", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`⭐ 本轮获得 ${coinsEarned} 金币`, canvasWidth / 2, coinY + 15);
      ctx.globalAlpha = 1;
    }

    // ===== 获得的成就 =====
    if (achievementsEarned.length > 0) {
      const achBaseY = canvasHeight * 0.62;
      const achAlpha = Ease.easeOut(Math.max(0, (this.animProgress - 0.4) / 0.6));
      ctx.globalAlpha = achAlpha;

      ctx.fillStyle = '#FFD700';
      ctx.font = 'bold 14px "Segoe UI", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🏆 获得成就', canvasWidth / 2, achBaseY);

      for (let i = 0; i < achievementsEarned.length; i++) {
        const ach = achievementsEarned[i];
        const ay = achBaseY + 25 + i * 28;
        ctx.fillStyle = 'rgba(255,215,0,0.08)';
        UI.roundRect(ctx, cardX + 10, ay - 10, cardW - 20, 24, 6);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '12px "Segoe UI", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${ach.icon} ${ach.name}`, canvasWidth / 2, ay + 2);
      }
      ctx.globalAlpha = 1;
    }

    // ===== 按钮 =====
    const btnAlpha = Ease.easeOut(Math.max(0, (this.animProgress - 0.5) / 0.5));
    ctx.globalAlpha = btnAlpha;

    const btnW = 200;
    const btnH = 48;
    const btnX = (canvasWidth - btnW) / 2;
    const baseBtnY = canvasHeight * (achievementsEarned.length > 0 ? 0.82 : 0.72);

    UI.drawButton(ctx, btnX, baseBtnY, btnW, btnH, '再来一次', '#6C5CE7', '#5A4BD1', 17);
    this.buttons = [{ x: btnX, y: baseBtnY, w: btnW, h: btnH, action: 'retry' }];

    const menuY = baseBtnY + 56;
    UI.drawButton(ctx, btnX, menuY, btnW, btnH, '回到主菜单', '#636E72', '#555555', 15);
    this.buttons.push({ x: btnX, y: menuY, w: btnW, h: btnH, action: 'menu' });

    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.font = '11px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Enter 再来一次 | Esc 回主菜单', canvasWidth / 2, menuY + 50);
    ctx.globalAlpha = 1;
  }

  onTouch(x, y) {
    for (const btn of this.buttons) {
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        return btn.action;
      }
    }
    return null;
  }
}
