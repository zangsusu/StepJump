/**
 * 成就系统 - 解锁条件 + 持久化存储
 */

export const ACHIEVEMENTS = [
  { id: 'combo3',    icon: '🔥',  name: '小试牛刀',   desc: '达成3连击',           check: s => s.maxCombo >= 3 },
  { id: 'combo10',   icon: '💥',  name: '连击大师',   desc: '达成10连击',          check: s => s.maxCombo >= 10 },
  { id: 'combo20',   icon: '⚡',  name: '连击之王',   desc: '达成20连击',          check: s => s.maxCombo >= 20 },
  { id: 'speed3',    icon: '💨',  name: '快手',       desc: '3秒内完成一个单词',    check: s => s.fastestWord <= 3000 },
  { id: 'speed1',    icon: '🚀',  name: '闪电侠',     desc: '1秒内完成一个单词',    check: s => s.fastestWord <= 1000 },
  { id: 'survivor',  icon: '❤️',  name: '绝处逢生',   desc: '剩余不到3秒通关',      check: s => s.levelWinUnder3s },
  { id: 'perfect',   icon: '💎',  name: '完美通关',   desc: '一关零失误',           check: s => s.perfectLevel },
  { id: 'boss3',     icon: '🐉',  name: '屠龙勇士',   desc: '击败第3关Boss',       check: s => s.bossDefeated >= 1 },
  { id: 'boss6',     icon: '👑',  name: '王者归来',   desc: '击败第6关Boss',       check: s => s.bossDefeated >= 2 },
  { id: 'words50',   icon: '📚',  name: '词汇达人',   desc: '累计输入50个单词',     check: s => s.totalWords >= 50 },
  { id: 'words100',  icon: '🎓',  name: '词汇大师',   desc: '累计输入100个单词',    check: s => s.totalWords >= 100 },
  { id: 'coins100',  icon: '💰',  name: '小富翁',     desc: '累计收集100金币',      check: s => s.totalCoins >= 100 },
  { id: 'coins500',  icon: '🏦',  name: '大富豪',     desc: '累计收集500金币',      check: s => s.totalCoins >= 500 },
  { id: 'item10',    icon: '🎁',  name: '道具收集者', desc: '累计收集10个道具',     check: s => s.totalItems >= 10 },
  { id: 'level5',    icon: '⭐',  name: '初露锋芒',   desc: '通过第5关',           check: s => s.highestLevel >= 5 },
  { id: 'level10',   icon: '🏆',  name: '通关达人',   desc: '通过全部10关',        check: s => s.highestLevel >= 10 },
];

export class AchievementManager {
  constructor() {
    this.unlocked = new Set();
    this.pending = []; // 本局待弹出的成就
    this.stats = {
      maxCombo: 0,
      fastestWord: Infinity,
      levelWinUnder3s: false,
      perfectLevel: false,
      bossDefeated: 0,
      totalWords: 0,
      totalCoins: 0,
      totalItems: 0,
      highestLevel: 0,
    };
    this._levelWrongCount = 0;
    this._load();
  }

  _load() {
    try {
      const saved = localStorage.getItem('sj_achievements');
      if (saved) {
        const arr = JSON.parse(saved);
        arr.forEach(id => this.unlocked.add(id));
      }
      const stats = localStorage.getItem('sj_achievement_stats');
      if (stats) {
        Object.assign(this.stats, JSON.parse(stats));
      }
    } catch (e) { /* ignore */ }
  }

  _save() {
    try {
      localStorage.setItem('sj_achievements', JSON.stringify([...this.unlocked]));
      localStorage.setItem('sj_achievement_stats', JSON.stringify(this.stats));
    } catch (e) { /* ignore */ }
  }

  resetLevel() {
    this._levelWrongCount = 0;
  }

  /**
   * 更新统计并检查成就
   * @param {object} updates - 需要更新的统计字段
   * @returns {Array} 新解锁的成就列表
   */
  update(updates) {
    if (updates.wrongInput) this._levelWrongCount++;

    if (updates.maxCombo !== undefined) this.stats.maxCombo = Math.max(this.stats.maxCombo, updates.maxCombo);
    if (updates.wordTime !== undefined) this.stats.fastestWord = Math.min(this.stats.fastestWord, updates.wordTime);
    if (updates.totalWords) this.stats.totalWords += updates.totalWords;
    if (updates.totalCoins) this.stats.totalCoins += updates.totalCoins;
    if (updates.totalItems) this.stats.totalItems += updates.totalItems;
    if (updates.highestLevel) this.stats.highestLevel = Math.max(this.stats.highestLevel, updates.highestLevel);
    if (updates.bossDefeated) this.stats.bossDefeated += updates.bossDefeated;
    if (updates.levelWinUnder3s) this.stats.levelWinUnder3s = true;
    if (updates.perfectLevel && this._levelWrongCount === 0) this.stats.perfectLevel = true;

    // 检查新解锁
    const newUnlocks = [];
    for (const ach of ACHIEVEMENTS) {
      if (!this.unlocked.has(ach.id) && ach.check(this.stats)) {
        this.unlocked.add(ach.id);
        newUnlocks.push(ach);
        this.pending.push(ach);
      }
    }

    this._save();
    return newUnlocks;
  }

  /** 获取下一个待弹出的成就 */
  popPending() {
    return this.pending.shift() || null;
  }

  getUnlockedCount() {
    return this.unlocked.size;
  }

  getTotalCount() {
    return ACHIEVEMENTS.length;
  }

  isUnlocked(id) {
    return this.unlocked.has(id);
  }

  /**
   * 绘制成就弹窗
   */
  static drawPopup(ctx, ach, progress, cw) {
    if (!ach) return;

    const alpha = progress < 0.1 ? progress * 10 : progress > 0.8 ? (1 - progress) * 5 : 1;
    const slideY = progress < 0.1 ? (1 - progress * 10) * 30 : 0;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.translate(0, slideY);

    // 背景卡片
    const cardW = 200;
    const cardH = 50;
    const cardX = (cw - cardW) / 2;
    const cardY = 130;

    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 2;
    roundRect(ctx, cardX, cardY, cardW, cardH, 12);
    ctx.fill();
    ctx.stroke();

    // 图标
    ctx.font = '22px "Segoe UI Emoji", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(ach.icon, cardX + 12, cardY + cardH / 2);

    // 文字
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 13px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.fillText('成就解锁!', cardX + 42, cardY + 16);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '12px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.fillText(`${ach.name} - ${ach.desc}`, cardX + 42, cardY + 34);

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
