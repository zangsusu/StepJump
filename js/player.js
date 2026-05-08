/**
 * 小兔子角色 - 精致可爱的卡通兔子
 * 圆润造型 + 柔和渐变 + 丰富表情
 */
import { Config } from './config.js';
import { Ease, lerp } from './utils.js';

export class Player {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.width = 40;
    this.height = 50;
    this.currentStep = 0;
    this.isJumping = false;
    this.jumpProgress = 0;
    this.jumpStartX = 0;
    this.jumpStartY = 0;
    this.jumpPeakOffset = 0;
    this.facing = 1;
    this.bouncePhase = 0;
    this.squash = 1;
    this.stretch = 1;
    this.blinkTimer = 0;
    this.isBlinking = false;
    this.earPhase = 0;
    this.tailPhase = 0;
    this.breathPhase = 0;
    // 皮肤配色（默认白色兔子）
    this.skin = null;
  }

  setSkin(skin) {
    this.skin = skin;
  }

  // 获取皮肤颜色，无皮肤时用默认值
  get _c() {
    const s = this.skin;
    return {
      body: s ? s.body : '#FFFFFF',
      bodyInner: s ? s.bodyInner : '#F8F4FF',
      bodyEdge: s ? s.bodyEdge : '#EDE4F0',
      belly: s ? s.belly : '#FFF8F8',
      bellyInner: s ? s.bellyInner : '#FFE8E8',
      earInner: s ? s.earInner : '#FFB6C1',
      earInnerEnd: s ? s.earInnerEnd : '#FFD0D8',
      nose: s ? s.nose : '#FFAAA0',
      blush: s ? s.blush : 'rgba(255,170,180,0.45)',
      outline: s ? s.outline : '#DDD0D8',
      eye: s ? s.eye : '#2D1B0E',
    };
  }

  reset(startX, startY) {
    this.x = startX;
    this.y = startY;
    this.targetX = startX;
    this.targetY = startY;
    this.currentStep = 0;
    this.isJumping = false;
    this.jumpProgress = 0;
    this.bouncePhase = 0;
    this.squash = 1;
    this.stretch = 1;
    this.blinkTimer = 0;
    this.isBlinking = false;
    this.earPhase = 0;
    this.tailPhase = 0;
    this.breathPhase = 0;
  }

  jumpTo(tx, ty, steps = 1) {
    this.isJumping = true;
    this.jumpProgress = 0;
    this.jumpStartX = this.x;
    this.jumpStartY = this.y;
    this.targetX = tx;
    this.targetY = ty;
    this.jumpPeakOffset = Math.min(35 + steps * 12, 60);
    this.facing = tx > this.x ? 1 : -1;
  }

  update(dt) {
    // 眨眼
    this.blinkTimer += dt;
    if (!this.isBlinking && this.blinkTimer > 2500 + Math.random() * 2000) {
      this.isBlinking = true;
      this.blinkTimer = 0;
    }
    if (this.isBlinking && this.blinkTimer > 150) {
      this.isBlinking = false;
      this.blinkTimer = 0;
    }

    // 动画相位
    this.earPhase += dt * (this.isJumping ? 0.008 : 0.003);
    this.tailPhase += dt * 0.005;
    this.breathPhase += dt * 0.003;

    if (this.isJumping) {
      this.jumpProgress += dt / Config.PLAYER.jumpDuration;
      if (this.jumpProgress >= 1) {
        this.jumpProgress = 1;
        this.isJumping = false;
        this.x = this.targetX;
        this.y = this.targetY;
        this.squash = 1.25;
        this.stretch = 0.75;
      } else {
        const t = Ease.easeInOut(this.jumpProgress);
        this.x = lerp(this.jumpStartX, this.targetX, t);
        const linearY = lerp(this.jumpStartY, this.targetY, t);
        const arc = -4 * this.jumpPeakOffset * (t - 0.5) * (t - 0.5) + this.jumpPeakOffset;
        this.y = linearY - arc;
      }
    } else {
      this.bouncePhase += dt * 0.004;
      this.squash = lerp(this.squash, 1, 0.12);
      this.stretch = lerp(this.stretch, 1, 0.12);
    }
  }

  draw(ctx) {
    const w = this.width * this.squash;
    const h = this.height * this.stretch;
    const bounce = this.isJumping ? 0 : Math.sin(this.bouncePhase) * 2;
    const breath = Math.sin(this.breathPhase) * 1.5;

    ctx.save();
    ctx.translate(this.x, this.y + bounce);

    // ===== 地面阴影 =====
    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    ctx.beginPath();
    ctx.ellipse(0, 5 + (this.isJumping ? 10 : 0), w * 0.4, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // ===== 尾巴（蓬松毛球 + 渐变）=====
    const tailWag = Math.sin(this.tailPhase * 2) * 3;
    const tailX = -w * 0.15 + tailWag;
    const tailY = -h * 0.05;
    const c = this._c;
    const tailGrad = ctx.createRadialGradient(tailX - 2, tailY - 2, 0, tailX, tailY, 9);
    tailGrad.addColorStop(0, c.body);
    tailGrad.addColorStop(0.6, c.bodyInner);
    tailGrad.addColorStop(1, c.bodyEdge);
    ctx.fillStyle = tailGrad;
    ctx.beginPath();
    ctx.arc(tailX, tailY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c.outline;
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.globalAlpha = 1;

    // ===== 后腿（跳跃时伸展）=====
    const legKick = this.isJumping ? -6 : Math.sin(this.bouncePhase * 2) * 2;
    const bodyW = w * 0.45;
    const bodyH = h * 0.4 + breath * 0.3;
    const bodyY = -h * 0.15;

    ctx.fillStyle = c.body;
    ctx.strokeStyle = c.outline;
    ctx.lineWidth = 1.5;

    // 左后腿
    this._drawLimb(ctx, -bodyW * 0.3, bodyY + bodyH + 3 + legKick, 8, 7, c.body, c.outline);
    // 右后腿
    this._drawLimb(ctx, bodyW * 0.3, bodyY + bodyH + 3 - legKick, 8, 7, c.body, c.outline);

    // 脚掌肉垫（粉色小圆）
    ctx.fillStyle = c.earInner;
    ctx.beginPath();
    ctx.ellipse(-bodyW * 0.3, bodyY + bodyH + 7 + legKick, 4, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(bodyW * 0.3, bodyY + bodyH + 7 - legKick, 4, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // ===== 身体（椭圆 + 渐变）=====
    const bodyGrad = ctx.createRadialGradient(-3, bodyY - 3, 0, 0, bodyY, Math.max(bodyW, bodyH));
    bodyGrad.addColorStop(0, c.body);
    bodyGrad.addColorStop(0.7, c.bodyInner);
    bodyGrad.addColorStop(1, c.bodyEdge);
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = c.outline;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, bodyY, bodyW, bodyH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 肚皮（浅粉椭圆）
    const bellyGrad = ctx.createRadialGradient(0, bodyY + bodyH * 0.15, 0, 0, bodyY + bodyH * 0.15, bodyW * 0.5);
    bellyGrad.addColorStop(0, c.belly);
    bellyGrad.addColorStop(1, c.bellyInner);
    ctx.fillStyle = bellyGrad;
    ctx.beginPath();
    ctx.ellipse(0, bodyY + bodyH * 0.1, bodyW * 0.55, bodyH * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();

    // ===== 手臂（圆润）=====
    const armWave = this.isJumping ? -12 : Math.sin(this.bouncePhase * 1.5) * 3;

    ctx.fillStyle = c.body;
    ctx.strokeStyle = c.outline;
    ctx.lineWidth = 1.5;
    // 左臂
    ctx.beginPath();
    ctx.ellipse(-bodyW - 2, bodyY + bodyH * 0.2 + armWave, 5.5, 9, -0.3 + armWave * 0.02, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // 右臂
    ctx.beginPath();
    ctx.ellipse(bodyW + 2, bodyY + bodyH * 0.2 - armWave, 5.5, 9, 0.3 - armWave * 0.02, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 手掌粉色肉垫
    ctx.fillStyle = c.earInner;
    ctx.beginPath();
    ctx.arc(-bodyW - 2, bodyY + bodyH * 0.2 + armWave + 6, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bodyW + 2, bodyY + bodyH * 0.2 - armWave + 6, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // ===== 头部（圆润 + 渐变）=====
    const headR = w * 0.35;
    const headY = -h * 0.5;

    const headGrad = ctx.createRadialGradient(-2, headY - 3, 0, 0, headY, headR);
    headGrad.addColorStop(0, c.body);
    headGrad.addColorStop(0.6, c.bodyInner);
    headGrad.addColorStop(1, c.bodyEdge);
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = c.outline;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, headY, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // ===== 长耳朵（渐变 + 内侧粉色）=====
    const earWag = Math.sin(this.earPhase) * (this.isJumping ? 15 : 8);
    const earW = 10;
    const earH = 30;

    // 左耳
    ctx.save();
    ctx.translate(-headR * 0.35, headY - headR * 0.7);
    ctx.rotate(-0.15 + earWag * 0.01);
    const earGradL = ctx.createLinearGradient(0, earH * 0.3, 0, -earH);
    earGradL.addColorStop(0, c.bodyInner);
    earGradL.addColorStop(1, c.body);
    ctx.fillStyle = earGradL;
    ctx.strokeStyle = c.outline;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, -earH / 2, earW, earH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const innerGradL = ctx.createLinearGradient(0, earH * 0.2, 0, -earH * 0.8);
    innerGradL.addColorStop(0, c.earInnerEnd);
    innerGradL.addColorStop(1, c.earInner);
    ctx.fillStyle = innerGradL;
    ctx.beginPath();
    ctx.ellipse(0, -earH / 2, earW * 0.5, earH * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 右耳
    ctx.save();
    ctx.translate(headR * 0.35, headY - headR * 0.7);
    ctx.rotate(0.15 - earWag * 0.01);
    const earGradR = ctx.createLinearGradient(0, earH * 0.3, 0, -earH);
    earGradR.addColorStop(0, c.bodyInner);
    earGradR.addColorStop(1, c.body);
    ctx.fillStyle = earGradR;
    ctx.strokeStyle = c.outline;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, -earH / 2, earW, earH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const innerGradR = ctx.createLinearGradient(0, earH * 0.2, 0, -earH * 0.8);
    innerGradR.addColorStop(0, c.earInnerEnd);
    innerGradR.addColorStop(1, c.earInner);
    ctx.fillStyle = innerGradR;
    ctx.beginPath();
    ctx.ellipse(0, -earH / 2, earW * 0.5, earH * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // ===== 眼睛 =====
    const eyeOffX = headR * 0.32;
    const eyeY = headY - headR * 0.05;
    const eyeR = headR * 0.24;

    if (this.isBlinking) {
      // 闭眼 - 弯弯的笑眼
      ctx.strokeStyle = c.eye;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-eyeOffX, eyeY, eyeR * 0.5, 0.3, Math.PI - 0.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(eyeOffX, eyeY, eyeR * 0.5, 0.3, Math.PI - 0.3);
      ctx.stroke();
    } else {
      // 眼白（带微渐变）
      const eyeWhiteGrad = ctx.createRadialGradient(-eyeOffX, eyeY - 1, 0, -eyeOffX, eyeY, eyeR);
      eyeWhiteGrad.addColorStop(0, '#FFFFFF');
      eyeWhiteGrad.addColorStop(1, '#F0ECF5');
      ctx.fillStyle = eyeWhiteGrad;
      ctx.beginPath();
      ctx.ellipse(-eyeOffX, eyeY, eyeR, eyeR * 1.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(eyeOffX, eyeY, eyeR, eyeR * 1.15, 0, 0, Math.PI * 2);
      ctx.fill();

      // 瞳孔（大大的，更可爱）
      ctx.fillStyle = c.eye;
      const pupilOff = this.facing * 2;
      const pupilR = eyeR * 0.6;
      ctx.beginPath();
      ctx.arc(-eyeOffX + pupilOff, eyeY + 1, pupilR, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(eyeOffX + pupilOff, eyeY + 1, pupilR, 0, Math.PI * 2);
      ctx.fill();

      // 高光（双层：大光斑 + 小亮点）
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.arc(-eyeOffX + pupilOff + 1, eyeY + 2, pupilR * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(eyeOffX + pupilOff + 1, eyeY + 2, pupilR * 0.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-eyeOffX + pupilOff - 2, eyeY - 2, pupilR * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(eyeOffX + pupilOff - 2, eyeY - 2, pupilR * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }

    // ===== 腮红（柔和渐变）=====
    const blushY = eyeY + headR * 0.22;
    const blushGrad1 = ctx.createRadialGradient(-eyeOffX - headR * 0.12, blushY, 0, -eyeOffX - headR * 0.12, blushY, 8);
    blushGrad1.addColorStop(0, c.blush);
    blushGrad1.addColorStop(1, c.blush.replace(/[\d.]+\)$/, '0)'));
    ctx.fillStyle = blushGrad1;
    ctx.beginPath();
    ctx.ellipse(-eyeOffX - headR * 0.12, blushY, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    const blushGrad2 = ctx.createRadialGradient(eyeOffX + headR * 0.12, blushY, 0, eyeOffX + headR * 0.12, blushY, 8);
    blushGrad2.addColorStop(0, c.blush);
    blushGrad2.addColorStop(1, c.blush.replace(/[\d.]+\)$/, '0)'));
    ctx.fillStyle = blushGrad2;
    ctx.beginPath();
    ctx.ellipse(eyeOffX + headR * 0.12, blushY, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // ===== 鼻子（粉色水滴形）=====
    ctx.fillStyle = c.nose;
    ctx.beginPath();
    ctx.moveTo(0, headY + headR * 0.08);
    ctx.bezierCurveTo(-3.5, headY + headR * 0.08, -3.5, headY + headR * 0.18, 0, headY + headR * 0.2);
    ctx.bezierCurveTo(3.5, headY + headR * 0.18, 3.5, headY + headR * 0.08, 0, headY + headR * 0.08);
    ctx.fill();

    // ===== 嘴巴（小巧微笑）=====
    ctx.strokeStyle = c.nose;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 1.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-3, headY + headR * 0.24);
    ctx.quadraticCurveTo(0, headY + headR * 0.32, 3, headY + headR * 0.24);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // ===== 胡须（细线 + 微弧度）=====
    ctx.strokeStyle = 'rgba(200,190,200,0.5)';
    ctx.lineWidth = 0.8;
    const whiskerSway = Math.sin(this.breathPhase) * 1;
    // 左边
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(-headR * 0.4, headY + headR * (0.15 + i * 0.07));
      ctx.quadraticCurveTo(
        -headR * 0.6, headY + headR * (0.12 + i * 0.07) + whiskerSway,
        -headR * 0.78, headY + headR * (0.1 + i * 0.1)
      );
      ctx.stroke();
    }
    // 右边
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(headR * 0.4, headY + headR * (0.15 + i * 0.07));
      ctx.quadraticCurveTo(
        headR * 0.6, headY + headR * (0.12 + i * 0.07) - whiskerSway,
        headR * 0.78, headY + headR * (0.1 + i * 0.1)
      );
      ctx.stroke();
    }

    ctx.restore();
  }

  // 辅助：绘制圆润肢体
  _drawLimb(ctx, x, y, rw, rh, fill, stroke) {
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(x, y, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}
