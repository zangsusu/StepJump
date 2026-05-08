/**
 * 道具系统 - 台阶上随机出现的增益道具
 */
import { Config } from './config.js';

export const ITEM_TYPES = {
  TIME:     { id: 'time',     emoji: '⏱', color: '#4ECDC4', name: '加时+5s',   glow: '#A8FFE8' },
  DOUBLE:   { id: 'double',   emoji: '✖', color: '#FFD93D', name: '双倍得分',   glow: '#FFF3CC' },
  SHIELD:   { id: 'shield',   emoji: '🛡', color: '#6C5CE7', name: '防惩罚',     glow: '#D4BBFF' },
  COIN:     { id: 'coin',     emoji: '⭐', color: '#FFD700', name: '金币+10',    glow: '#FFF9E6' },
  FREEZE:   { id: 'freeze',   emoji: '❄', color: '#74B9FF', name: '冻结时间3s', glow: '#D6EFFF' },
};

const ALL_ITEMS = [ITEM_TYPES.TIME, ITEM_TYPES.DOUBLE, ITEM_TYPES.SHIELD, ITEM_TYPES.COIN, ITEM_TYPES.FREEZE];

export class ItemManager {
  constructor() {
    this.activeEffects = { double: false, shield: false };
    this.doubleTimer = 0;
    this.collected = []; // 本关收集的道具列表（用于UI显示）
  }

  reset() {
    this.activeEffects = { double: false, shield: false };
    this.doubleTimer = 0;
    this.collected = [];
  }

  /**
   * 为台阶分配道具/障碍物
   * @param {Array} steps - 台阶数组
   * @param {number} level - 当前关卡
   */
  assignItems(steps, level) {
    const itemChance = Math.min(0.25 + level * 0.02, 0.4);
    const obstacleChance = Math.min(0.08 + level * 0.015, 0.2);

    for (let i = 0; i < steps.length; i++) {
      steps[i].item = null;
      steps[i].obstacle = false;

      // 第0个台阶不放道具/障碍
      if (i === 0) continue;

      const rand = Math.random();
      if (rand < itemChance) {
        // 随机选一个道具
        const itemType = ALL_ITEMS[Math.floor(Math.random() * ALL_ITEMS.length)];
        steps[i].item = { ...itemType, collected: false };
      } else if (rand < itemChance + obstacleChance) {
        steps[i].obstacle = true;
      }
    }
  }

  /**
   * 玩家跳到某台阶时检查道具/障碍
   * @returns {{ type: string, action: string }|null}
   */
  checkStep(step) {
    if (!step) return null;

    // 障碍物
    if (step.obstacle) {
      return { type: 'obstacle', action: 'damage' };
    }

    // 道具
    if (step.item && !step.item.collected) {
      step.item.collected = true;
      const item = step.item;
      this.collected.push(item.id);

      switch (item.id) {
        case 'time':   return { type: 'item', action: 'time',   value: 5 };
        case 'double': return { type: 'item', action: 'double' };
        case 'shield': return { type: 'item', action: 'shield' };
        case 'coin':   return { type: 'item', action: 'coin',   value: 10 };
        case 'freeze': return { type: 'item', action: 'freeze', value: 3 };
      }
    }
    return null;
  }

  activateDouble(duration = 10000) {
    this.activeEffects.double = true;
    this.doubleTimer = duration;
  }

  activateShield() {
    this.activeEffects.shield = true;
  }

  consumeShield() {
    if (this.activeEffects.shield) {
      this.activeEffects.shield = false;
      return true;
    }
    return false;
  }

  isDoubleActive() {
    return this.activeEffects.double;
  }

  update(dt) {
    if (this.activeEffects.double) {
      this.doubleTimer -= dt;
      if (this.doubleTimer <= 0) {
        this.activeEffects.double = false;
        this.doubleTimer = 0;
      }
    }
  }

  /**
   * 绘制台阶上的道具
   */
  static drawItem(ctx, step, time) {
    if (!step.item || step.item.collected) return;

    const cx = step.x;
    const cy = step.y;
    const item = step.item;
    const bob = Math.sin(time * 3 + step.index) * 4;
    const scale = 0.8 + Math.sin(time * 4 + step.index) * 0.15;

    ctx.save();
    ctx.translate(cx, cy - 22 + bob);
    ctx.scale(scale, scale);

    // 发光背景
    const glow = 0.4 + Math.sin(time * 5 + step.index) * 0.3;
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 14);
    grad.addColorStop(0, item.color);
    grad.addColorStop(1, 'transparent');
    ctx.globalAlpha = glow;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // 道具圆盘背景
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();

    // Emoji
    ctx.font = '12px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.emoji, 0, 1);

    ctx.restore();
  }

  /**
   * 绘制台阶上的障碍物
   */
  static drawObstacle(ctx, step, time) {
    if (!step.obstacle) return;

    const cx = step.x;
    const cy = step.y;
    const pulse = 0.6 + Math.sin(time * 4 + step.index * 2) * 0.4;

    ctx.save();
    ctx.globalAlpha = pulse;

    // 红色警告圈
    ctx.fillStyle = 'rgba(225,112,85,0.15)';
    ctx.beginPath();
    ctx.arc(cx, cy - 8, 14, 0, Math.PI * 2);
    ctx.fill();

    // 尖刺
    ctx.fillStyle = '#E17055';
    ctx.strokeStyle = '#C0613B';
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const bx = cx + Math.cos(angle) * 6;
      const by = cy - 8 + Math.sin(angle) * 6;
      const tx = cx + Math.cos(angle) * 12;
      const ty = cy - 8 + Math.sin(angle) * 12;
      ctx.beginPath();
      ctx.moveTo(bx - Math.sin(angle) * 3, by + Math.cos(angle) * 3);
      ctx.lineTo(tx, ty);
      ctx.lineTo(bx + Math.sin(angle) * 3, by - Math.cos(angle) * 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 中心骷髅/警告
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', cx, cy - 8);

    ctx.globalAlpha = 1;
    ctx.restore();
  }
}
