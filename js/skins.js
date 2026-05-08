/**
 * 皮肤系统 - 用金币解锁不同兔子外观
 */

export const SKINS = [
  {
    id: 'default', name: '小白兔', cost: 0,
    body: '#FFFFFF', bodyInner: '#F8F4FF', bodyEdge: '#EDE4F0',
    belly: '#FFF8F8', bellyInner: '#FFE8E8',
    earInner: '#FFB6C1', earInnerEnd: '#FFD0D8',
    nose: '#FFAAA0', blush: 'rgba(255,170,180,0.45)',
    outline: '#DDD0D8', eye: '#2D1B0E',
    unlocked: true,
  },
  {
    id: 'pink', name: '粉红兔', cost: 50,
    body: '#FFD0D8', bodyInner: '#FFE0E8', bodyEdge: '#FFB0C0',
    belly: '#FFF0F5', bellyInner: '#FFE0EA',
    earInner: '#FF8FA3', earInnerEnd: '#FFB6C1',
    nose: '#FF7090', blush: 'rgba(255,120,150,0.5)',
    outline: '#E8A0B0', eye: '#4A2040',
    unlocked: false,
  },
  {
    id: 'golden', name: '黄金兔', cost: 120,
    body: '#FFE89A', bodyInner: '#FFF3CC', bodyEdge: '#FFD56B',
    belly: '#FFF9E6', bellyInner: '#FFF0CC',
    earInner: '#FFB347', earInnerEnd: '#FFD56B',
    nose: '#FF9500', blush: 'rgba(255,180,80,0.45)',
    outline: '#E8C860', eye: '#5A3A00',
    unlocked: false,
  },
  {
    id: 'ninja', name: '忍者兔', cost: 200,
    body: '#4A4A6A', bodyInner: '#5A5A7A', bodyEdge: '#3A3A5A',
    belly: '#6A6A8A', bellyInner: '#5A5A7A',
    earInner: '#E17055', earInnerEnd: '#FF9F43',
    nose: '#FF6B6B', blush: 'rgba(255,100,100,0.3)',
    outline: '#2A2A4A', eye: '#FF4444',
    unlocked: false,
  },
  {
    id: 'rainbow', name: '彩虹兔', cost: 300,
    body: '#B8B0FF', bodyInner: '#D4BBFF', bodyEdge: '#8B7FE8',
    belly: '#FFB8C6', bellyInner: '#FFD6DE',
    earInner: '#6EFFD4', earInnerEnd: '#A8FFE8',
    nose: '#FF6B6B', blush: 'rgba(255,215,0,0.4)',
    outline: '#9B8FE8', eye: '#FF4444',
    unlocked: false,
  },
  {
    id: 'ghost', name: '幽灵兔', cost: 500,
    body: '#E8E8F0', bodyInner: '#F0F0F8', bodyEdge: '#D0D0E0',
    belly: '#F8F8FF', bellyInner: '#E8E8F8',
    earInner: '#B8B0FF', earInnerEnd: '#D4BBFF',
    nose: '#A29BFE', blush: 'rgba(162,155,254,0.3)',
    outline: '#C0C0D0', eye: '#6C5CE7',
    unlocked: false,
  },
];

export class SkinManager {
  constructor() {
    this.coins = 0;
    this.currentSkinId = 'default';
    this.unlocked = new Set(['default']);
    this._load();
  }

  _load() {
    try {
      this.coins = parseInt(localStorage.getItem('sj_coins') || '0');
      this.currentSkinId = localStorage.getItem('sj_skin') || 'default';
      const saved = localStorage.getItem('sj_skins');
      if (saved) JSON.parse(saved).forEach(id => this.unlocked.add(id));
    } catch (e) { /* ignore */ }
  }

  _save() {
    try {
      localStorage.setItem('sj_coins', this.coins.toString());
      localStorage.setItem('sj_skin', this.currentSkinId);
      localStorage.setItem('sj_skins', JSON.stringify([...this.unlocked]));
    } catch (e) { /* ignore */ }
  }

  addCoins(amount) {
    this.coins += amount;
    this._save();
  }

  getCurrentSkin() {
    return SKINS.find(s => s.id === this.currentSkinId) || SKINS[0];
  }

  selectSkin(id) {
    if (this.unlocked.has(id)) {
      this.currentSkinId = id;
      this._save();
      return true;
    }
    return false;
  }

  buySkin(id) {
    const skin = SKINS.find(s => s.id === id);
    if (!skin || this.unlocked.has(id)) return false;
    if (this.coins < skin.cost) return false;
    this.coins -= skin.cost;
    this.unlocked.add(id);
    this.currentSkinId = id;
    this._save();
    return true;
  }

  isUnlocked(id) {
    return this.unlocked.has(id);
  }

  /**
   * 绘制皮肤商店界面
   * @returns {Array} 可点击区域列表 [{x,y,w,h,action,id}]
   */
  drawShop(ctx, cw, ch) {
    const rects = [];

    // 标题
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 22px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🐰 兔子商店', cw / 2, 50);

    // 金币显示
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 16px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.fillText(`⭐ ${this.coins} 金币`, cw / 2, 80);

    // 皮肤网格 (2列)
    const cols = 2;
    const cardW = 155;
    const cardH = 120;
    const gap = 12;
    const startX = (cw - (cols * cardW + (cols - 1) * gap)) / 2;
    const startY = 105;

    for (let i = 0; i < SKINS.length; i++) {
      const skin = SKINS[i];
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * (cardW + gap);
      const y = startY + row * (cardH + gap);
      const owned = this.unlocked.has(skin.id);
      const selected = this.currentSkinId === skin.id;

      // 卡片背景
      ctx.fillStyle = selected ? 'rgba(108,92,231,0.3)' : 'rgba(255,255,255,0.08)';
      ctx.strokeStyle = selected ? '#6C5CE7' : 'rgba(255,255,255,0.15)';
      ctx.lineWidth = selected ? 2 : 1;
      roundRect(ctx, x, y, cardW, cardH, 10);
      ctx.fill();
      ctx.stroke();

      // 迷你兔子预览
      this._drawMiniBunny(ctx, x + 35, y + 50, skin);

      // 名字
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 13px "Segoe UI", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(skin.name, x + 65, y + 30);

      // 状态
      if (selected) {
        ctx.fillStyle = '#00B894';
        ctx.font = '12px "Segoe UI", "Microsoft YaHei", sans-serif';
        ctx.fillText('使用中', x + 65, y + 50);
      } else if (owned) {
        ctx.fillStyle = '#4ECDC4';
        ctx.font = '12px "Segoe UI", "Microsoft YaHei", sans-serif';
        ctx.fillText('已拥有 · 点击使用', x + 65, y + 50);
        rects.push({ x, y, w: cardW, h: cardH, action: 'select', id: skin.id });
      } else {
        ctx.fillStyle = '#FFD700';
        ctx.font = '12px "Segoe UI", "Microsoft YaHei", sans-serif';
        ctx.fillText(`⭐ ${skin.cost} 金币`, x + 65, y + 50);
        if (this.coins >= skin.cost) {
          ctx.fillStyle = '#6C5CE7';
          ctx.font = 'bold 11px "Segoe UI", "Microsoft YaHei", sans-serif';
          ctx.fillText('点击购买', x + 65, y + 70);
          rects.push({ x, y, w: cardW, h: cardH, action: 'buy', id: skin.id });
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.4)';
          ctx.font = '11px "Segoe UI", "Microsoft YaHei", sans-serif';
          ctx.fillText('金币不足', x + 65, y + 70);
        }
      }
    }

    // 返回按钮
    const btnY = startY + Math.ceil(SKINS.length / cols) * (cardH + gap) + 10;
    const btnW = 120;
    const btnH = 40;
    const btnX = (cw - btnW) / 2;

    ctx.fillStyle = '#6C5CE7';
    roundRect(ctx, btnX, btnY, btnW, btnH, 8);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('返回菜单', btnX + btnW / 2, btnY + btnH / 2);
    rects.push({ x: btnX, y: btnY, w: btnW, h: btnH, action: 'back' });

    return rects;
  }

  _drawMiniBunny(ctx, x, y, skin) {
    ctx.save();
    ctx.translate(x, y);
    const s = 0.45;
    ctx.scale(s, s);

    // 身体
    ctx.fillStyle = skin.body;
    ctx.strokeStyle = skin.outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 30, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 头
    ctx.fillStyle = skin.body;
    ctx.beginPath();
    ctx.arc(0, -28, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 耳朵
    ctx.fillStyle = skin.body;
    ctx.beginPath();
    ctx.ellipse(-8, -55, 7, 18, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(8, -55, 7, 18, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 耳朵内部
    ctx.fillStyle = skin.earInner;
    ctx.beginPath();
    ctx.ellipse(-8, -55, 3.5, 12, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(8, -55, 3.5, 12, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // 眼睛
    ctx.fillStyle = skin.eye;
    ctx.beginPath();
    ctx.arc(-7, -30, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(7, -30, 3, 0, Math.PI * 2);
    ctx.fill();

    // 鼻子
    ctx.fillStyle = skin.nose;
    ctx.beginPath();
    ctx.arc(0, -23, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

function roundRect(ctx, x, y, w, h, r) {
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
