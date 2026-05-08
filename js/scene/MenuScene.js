/**
 * 主菜单场景 - 集成商店/成就入口
 */
import { Config } from '../config.js';
import { UI } from '../ui.js';
import { Ease } from '../utils.js';
import { SkinManager } from '../skins.js';
import { AchievementManager, ACHIEVEMENTS } from '../achievements.js';

export class MenuScene {
  constructor(game) {
    this.game = game;
    this.animProgress = 0;
    this.titleBounce = 0;
    this.bestLevel = 0;
    this.bestScore = 0;
    this.buttons = [];
    this._lastDt = 16;
    this._rabbitBounce = 0;
    this.skinMgr = new SkinManager();
    this.achievementMgr = new AchievementManager();
    // 叠加层: null | 'shop' | 'achievements'
    this.overlay = null;
    this.shopButtons = [];
    this.achScrollY = 0;
  }

  enter() {
    this.animProgress = 0;
    this.titleBounce = 0;
    this._rabbitBounce = 0;
    this.overlay = null;
    this.skinMgr = new SkinManager();
    this.achievementMgr = new AchievementManager();
    try {
      if (typeof wx !== 'undefined' && wx.getStorageSync) {
        this.bestLevel = wx.getStorageSync('bestLevel') || 0;
        this.bestScore = wx.getStorageSync('bestScore') || 0;
      } else {
        this.bestLevel = parseInt(localStorage.getItem('bestLevel') || '0');
        this.bestScore = parseInt(localStorage.getItem('bestScore') || '0');
      }
    } catch (e) { /* ignore */ }
  }

  update(dt) {
    this.animProgress = Math.min(1, this.animProgress + dt / 600);
    this.titleBounce += dt * 0.002;
    this._rabbitBounce += dt * 0.003;
    this._lastDt = dt;
  }

  draw(ctx, canvasWidth, canvasHeight) {
    if (this.overlay === 'shop') {
      this._drawShopOverlay(ctx, canvasWidth, canvasHeight);
      return;
    }
    if (this.overlay === 'achievements') {
      this._drawAchievementsOverlay(ctx, canvasWidth, canvasHeight);
      return;
    }

    UI.drawBackground(ctx, canvasWidth, canvasHeight, this._lastDt);

    const t = Ease.backOut(Math.min(1, this.animProgress * 1.2));

    // ===== 标题区域 =====
    ctx.save();
    const titleY = canvasHeight * 0.14 + Math.sin(this.titleBounce) * 6;
    ctx.translate(canvasWidth / 2, titleY);
    ctx.scale(t, t);

    const titleGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, 100);
    titleGlow.addColorStop(0, 'rgba(108,92,231,0.2)');
    titleGlow.addColorStop(1, 'rgba(108,92,231,0)');
    ctx.fillStyle = titleGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 100, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = '#6C5CE7';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 48px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('跳台阶', 0, -15);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#A29BFE';
    ctx.font = 'bold 18px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.fillText('STEP JUMP', 0, 25);

    const lineW = 80;
    const lineGrad = ctx.createLinearGradient(-lineW, 0, lineW, 0);
    lineGrad.addColorStop(0, 'rgba(108,92,231,0)');
    lineGrad.addColorStop(0.5, 'rgba(108,92,231,0.5)');
    lineGrad.addColorStop(1, 'rgba(108,92,231,0)');
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-lineW, 45);
    ctx.lineTo(lineW, 45);
    ctx.stroke();
    ctx.restore();

    // ===== 装饰兔子 =====
    this._drawDecorativeRabbit(ctx, canvasWidth / 2, canvasHeight * 0.35, t);

    // ===== 金币显示 =====
    const coinAlpha = Ease.easeOut(Math.max(0, (this.animProgress - 0.2) / 0.8));
    ctx.globalAlpha = coinAlpha;
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 14px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`⭐ ${this.skinMgr.coins} 金币`, canvasWidth / 2, canvasHeight * 0.46);
    ctx.globalAlpha = 1;

    // ===== 最高记录卡片 =====
    if (this.bestLevel > 0) {
      const recordY = canvasHeight * 0.50;
      const recordAlpha = Ease.easeOut(Math.max(0, (this.animProgress - 0.3) / 0.7));
      ctx.globalAlpha = recordAlpha;

      const cardW = 220;
      const cardH = 40;
      const cardX = (canvasWidth - cardW) / 2;

      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      UI.roundRect(ctx, cardX, recordY, cardW, cardH, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 1;
      UI.roundRect(ctx, cardX, recordY, cardW, cardH, 10);
      ctx.stroke();

      ctx.fillStyle = '#A29BFE';
      ctx.font = '12px "Segoe UI", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`🏆 最高: 第${this.bestLevel}关 · ${this.bestScore}分`, canvasWidth / 2, recordY + cardH / 2);

      ctx.globalAlpha = 1;
    }

    // ===== 按钮区域 =====
    this.buttons = [];
    const btnAlpha = Ease.easeOut(Math.max(0, (this.animProgress - 0.3) / 0.7));
    ctx.globalAlpha = btnAlpha;

    // 开始游戏按钮
    const btnW = 200;
    const btnH = 50;
    const btnX = (canvasWidth - btnW) / 2;
    const startY = canvasHeight * 0.58;
    const pulse = Math.sin(Date.now() * 0.003) * 0.03 + 1;

    ctx.save();
    ctx.translate(btnX + btnW / 2, startY + btnH / 2);
    ctx.scale(pulse, pulse);
    ctx.translate(-(btnX + btnW / 2), -(startY + btnH / 2));
    UI.drawButton(ctx, btnX, startY, btnW, btnH, '🎮 开始游戏', '#6C5CE7', '#5A4BD1', 18);
    ctx.restore();
    this.buttons.push({ x: btnX, y: startY, w: btnW, h: btnH, action: 'start' });

    // 商店按钮
    const shopY = startY + btnH + 12;
    UI.drawButton(ctx, btnX, shopY, btnW, btnH, '🐰 兔子商店', '#E17055', '#C0613B', 16);
    this.buttons.push({ x: btnX, y: shopY, w: btnW, h: btnH, action: 'shop' });

    // 成就按钮
    const achY = shopY + btnH + 12;
    const achCount = this.achievementMgr.getUnlockedCount();
    const achTotal = this.achievementMgr.getTotalCount();
    UI.drawButton(ctx, btnX, achY, btnW, btnH, `🏆 成就 ${achCount}/${achTotal}`, '#00B894', '#009674', 16);
    this.buttons.push({ x: btnX, y: achY, w: btnW, h: btnH, action: 'achievements' });

    ctx.globalAlpha = 1;

    // ===== 底部提示 =====
    const helpY = canvasHeight * 0.92;
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.font = '12px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Enter 开始 · Esc 返回', canvasWidth / 2, helpY);
  }

  // ===== 商店叠加层 =====
  _drawShopOverlay(ctx, cw, ch) {
    UI.drawBackground(ctx, cw, ch, this._lastDt);
    this.shopButtons = this.skinMgr.drawShop(ctx, cw, ch);
  }

  // ===== 成就叠加层 =====
  _drawAchievementsOverlay(ctx, cw, ch) {
    UI.drawBackground(ctx, cw, ch, this._lastDt);

    // 标题
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 22px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🏆 成就', cw / 2, 40);

    const unlocked = this.achievementMgr.getUnlockedCount();
    const total = this.achievementMgr.getTotalCount();
    ctx.fillStyle = '#A29BFE';
    ctx.font = '14px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.fillText(`已解锁 ${unlocked}/${total}`, cw / 2, 65);

    // 成就列表
    const startY = 90;
    const itemH = 48;
    const padX = 15;

    for (let i = 0; i < ACHIEVEMENTS.length; i++) {
      const ach = ACHIEVEMENTS[i];
      const y = startY + i * itemH;
      if (y > ch - 70) break;
      const isUnlocked = this.achievementMgr.isUnlocked(ach.id);

      // 背景
      ctx.fillStyle = isUnlocked ? 'rgba(255,215,0,0.1)' : 'rgba(255,255,255,0.05)';
      UI.roundRect(ctx, padX, y, cw - padX * 2, itemH - 4, 8);
      ctx.fill();

      // 图标
      ctx.font = '20px "Segoe UI Emoji", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.globalAlpha = isUnlocked ? 1 : 0.3;
      ctx.fillText(ach.icon, padX + 10, y + itemH / 2 - 2);

      // 名称和描述
      ctx.fillStyle = isUnlocked ? '#FFFFFF' : 'rgba(255,255,255,0.4)';
      ctx.font = 'bold 13px "Segoe UI", "Microsoft YaHei", sans-serif';
      ctx.fillText(ach.name, padX + 42, y + 16);

      ctx.fillStyle = isUnlocked ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.3)';
      ctx.font = '11px "Segoe UI", "Microsoft YaHei", sans-serif';
      ctx.fillText(ach.desc, padX + 42, y + 33);

      if (isUnlocked) {
        ctx.fillStyle = '#00B894';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('✓', cw - padX - 10, y + itemH / 2);
      }

      ctx.globalAlpha = 1;
    }

    // 返回按钮
    const btnW = 120;
    const btnH = 38;
    const btnX = (cw - btnW) / 2;
    const btnY = ch - 55;
    UI.drawButton(ctx, btnX, btnY, btnW, btnH, '返回菜单', '#6C5CE7', '#5A4BD1', 14);
    this.buttons = [{ x: btnX, y: btnY, w: btnW, h: btnH, action: 'back' }];
  }

  _drawDecorativeRabbit(ctx, cx, cy, t) {
    ctx.save();
    ctx.translate(cx, cy);
    const bounce = Math.sin(this._rabbitBounce) * 8;
    const scale = 0.85 + Math.sin(this._rabbitBounce * 0.7) * 0.05;
    ctx.translate(0, bounce);
    ctx.scale(scale, scale);

    const glowGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 50);
    glowGrad.addColorStop(0, 'rgba(255,255,255,0.15)');
    glowGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 50, 0, Math.PI * 2);
    ctx.fill();

    // 使用当前皮肤颜色
    const skin = this.skinMgr.getCurrentSkin();

    // 身体
    ctx.fillStyle = skin.body;
    ctx.beginPath();
    ctx.ellipse(0, 5, 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = skin.outline;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 肚皮
    ctx.fillStyle = skin.belly;
    ctx.beginPath();
    ctx.ellipse(0, 8, 12, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // 头
    ctx.fillStyle = skin.body;
    ctx.beginPath();
    ctx.arc(0, -20, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = skin.outline;
    ctx.stroke();

    // 耳朵
    const earWag = Math.sin(this._rabbitBounce * 1.5) * 10;
    ctx.save();
    ctx.translate(-7, -33);
    ctx.rotate(-0.15 + earWag * 0.005);
    ctx.fillStyle = skin.body;
    ctx.beginPath();
    ctx.ellipse(0, -12, 5, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = skin.outline;
    ctx.stroke();
    ctx.fillStyle = skin.earInner;
    ctx.beginPath();
    ctx.ellipse(0, -12, 3, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(7, -33);
    ctx.rotate(0.15 - earWag * 0.005);
    ctx.fillStyle = skin.body;
    ctx.beginPath();
    ctx.ellipse(0, -12, 5, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = skin.outline;
    ctx.stroke();
    ctx.fillStyle = skin.earInner;
    ctx.beginPath();
    ctx.ellipse(0, -12, 3, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 眼睛
    const eyeBlink = Math.sin(Date.now() * 0.002) > 0.95;
    if (eyeBlink) {
      ctx.strokeStyle = skin.eye;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-6, -22, 3, 0.2, Math.PI - 0.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(6, -22, 3, 0.2, Math.PI - 0.2);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-6, -22, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(6, -22, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = skin.eye;
      ctx.beginPath();
      ctx.arc(-6, -21.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(6, -21.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-7, -23, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(5, -23, 1, 0, Math.PI * 2);
      ctx.fill();
    }

    // 腮红
    ctx.fillStyle = skin.blush;
    ctx.beginPath();
    ctx.ellipse(-11, -18, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(11, -18, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // 鼻子
    ctx.fillStyle = skin.nose;
    ctx.beginPath();
    ctx.moveTo(0, -17);
    ctx.lineTo(-2, -14);
    ctx.lineTo(2, -14);
    ctx.closePath();
    ctx.fill();

    // 嘴巴
    ctx.strokeStyle = skin.nose;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(-1.5, -12, 2, 0.1, Math.PI - 0.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(1.5, -12, 2, 0.1, Math.PI - 0.1);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  onTouch(x, y) {
    // 叠加层点击
    if (this.overlay === 'shop') {
      for (const btn of this.shopButtons) {
        if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
          if (btn.action === 'back') {
            this.overlay = null;
            return null;
          }
          if (btn.action === 'buy') {
            this.skinMgr.buySkin(btn.id);
            return null;
          }
          if (btn.action === 'select') {
            this.skinMgr.selectSkin(btn.id);
            return null;
          }
        }
      }
      return null;
    }

    if (this.overlay === 'achievements') {
      for (const btn of this.buttons) {
        if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
          if (btn.action === 'back') {
            this.overlay = null;
            return null;
          }
        }
      }
      return null;
    }

    // 主菜单点击
    for (const btn of this.buttons) {
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        if (btn.action === 'shop') {
          this.overlay = 'shop';
          return null;
        }
        if (btn.action === 'achievements') {
          this.overlay = 'achievements';
          return null;
        }
        return btn.action;
      }
    }
    return null;
  }
}
