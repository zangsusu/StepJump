/**
 * 单词管理器 - CET-4 词汇 + 键盘输入
 */
import { Config } from './config.js';

// ===== CET-4 词库（按长度/难度分级）=====
const WORD_BANK = [
  // Level 1-3 简单 (3-5字母)
  { word: 'risk',    cn: '风险；冒险' },
  { word: 'rate',    cn: '比率；速度' },
  { word: 'task',    cn: '任务' },
  { word: 'goal',    cn: '目标' },
  { word: 'mood',    cn: '心情' },
  { word: 'cure',    cn: '治愈；疗法' },
  { word: 'duty',    cn: '责任；义务' },
  { word: 'fame',    cn: '名声；声誉' },
  { word: 'debt',    cn: '债务' },
  { word: 'doubt',   cn: '怀疑' },
  { word: 'trend',   cn: '趋势' },
  { word: 'event',   cn: '事件' },
  { word: 'issue',   cn: '问题；期刊' },
  { word: 'youth',   cn: '青年；青春' },
  { word: 'range',   cn: '范围；山脉' },
  { word: 'scene',   cn: '场景；景色' },
  { word: 'sight',   cn: '视力；景象' },
  { word: 'peace',   cn: '和平；安宁' },
  { word: 'phase',   cn: '阶段' },
  { word: 'stock',   cn: '股票；库存' },
  { word: 'draft',   cn: '草案；草稿' },
  { word: 'claim',   cn: '声称；索赔' },
  { word: 'force',   cn: '力量；迫使' },
  { word: 'guide',   cn: '指南；引导' },
  { word: 'yield',   cn: '产出；屈服' },
  { word: 'scale',   cn: '规模；天平' },
  { word: 'shift',   cn: '转变；轮班' },
  { word: 'grant',   cn: '授予；拨款' },
  { word: 'crime',   cn: '犯罪' },
  { word: 'focus',   cn: '焦点；集中' },

  // Level 4-6 中等 (6-7字母)
  { word: 'profit',   cn: '利润；利益' },
  { word: 'impact',   cn: '影响；冲击' },
  { word: 'status',   cn: '状态；地位' },
  { word: 'debate',   cn: '辩论；争论' },
  { word: 'demand',   cn: '需求；要求' },
  { word: 'survey',   cn: '调查' },
  { word: 'career',   cn: '职业；生涯' },
  { word: 'signal',   cn: '信号' },
  { word: 'crisis',   cn: '危机' },
  { word: 'effort',   cn: '努力' },
  { word: 'talent',   cn: '才能；天赋' },
  { word: 'virtue',   cn: '美德' },
  { word: 'wealth',   cn: '财富' },
  { word: 'origin',   cn: '起源' },
  { word: 'motion',   cn: '运动；动作' },
  { word: 'method',   cn: '方法' },
  { word: 'launch',   cn: '发射；发起' },
  { word: 'expand',   cn: '扩展；膨胀' },
  { word: 'maintain', cn: '维持；维护' },
  { word: 'survive',  cn: '生存；幸存' },
  { word: 'display',  cn: '展示；显示' },
  { word: 'promote',  cn: '促进；晋升' },
  { word: 'achieve',  cn: '实现；达到' },
  { word: 'consume',  cn: '消耗；消费' },
  { word: 'expense',  cn: '费用；开支' },
  { word: 'revenue',  cn: '收入；税收' },
  { word: 'pattern',  cn: '模式；图案' },
  { word: 'release',  cn: '释放；发布' },
  { word: 'subject',  cn: '主题；科目' },
  { word: 'decline',  cn: '下降；婉拒' },
  { word: 'predict',  cn: '预测' },
  { word: 'conduct',  cn: '进行；行为' },
  { word: 'contrast', cn: '对比；反差' },
  { word: 'scandal',  cn: '丑闻' },
  { word: 'sponsor',  cn: '赞助；主办' },
  { word: 'therapy',  cn: '治疗；疗法' },
  { word: 'welfare',  cn: '福利' },
  { word: 'climate',  cn: '气候' },
  { word: 'species',  cn: '物种' },
  { word: 'feature',  cn: '特征；特色' },

  // Level 7-10 较难 (8+字母)
  { word: 'approach',   cn: '方法；接近' },
  { word: 'campaign',   cn: '运动；战役' },
  { word: 'company',    cn: '公司；陪伴' },
  { word: 'community',  cn: '社区；群体' },
  { word: 'authority',  cn: '权威；当局' },
  { word: 'financial',  cn: '金融的；财务的' },
  { word: 'challenge',  cn: '挑战' },
  { word: 'candidate',  cn: '候选人' },
  { word: 'education',  cn: '教育' },
  { word: 'percentage', cn: '百分比' },
  { word: 'atmosphere', cn: '气氛；大气层' },
  { word: 'generation', cn: '一代人；产生' },
  { word: 'influence',  cn: '影响' },
  { word: 'preference', cn: '偏好；优先' },
  { word: 'population', cn: '人口' },
  { word: 'technology', cn: '技术；科技' },
  { word: 'experience', cn: '经验；经历' },
  { word: 'independent', cn: '独立的' },
  { word: 'opportunity', cn: '机会' },
  { word: 'environment', cn: '环境' },
  { word: 'competition', cn: '竞争；比赛' },
  { word: 'responsible', cn: '负责的' },
  { word: 'consequence', cn: '后果；结果' },
  { word: 'significant', cn: '重要的；显著的' },
  { word: 'achievement', cn: '成就；达成' },
  { word: 'requirement', cn: '要求；必要条件' },
  { word: 'entertainment', cn: '娱乐' },
  { word: 'communication', cn: '交流；通信' },
  { word: 'determination', cn: '决心；决定' },
  { word: 'acknowledge',  cn: '承认；致谢' },
];

export class WordManager {
  constructor() {
    this.currentWord = null;
    this.typedIndex = 0;
    this.showingWord = false;
    this.appearAnim = 0;
    this.shakeAnim = 0;
    this.glowPhase = 0;
    this.usedWords = new Set();
    this._buttonRects = null;
    this._letterRects = [];
  }

  _getWordForLevel(level) {
    let pool;
    if (level <= 3) pool = WORD_BANK.filter(w => w.word.length <= 5);
    else if (level <= 6) pool = WORD_BANK.filter(w => w.word.length <= 7);
    else pool = WORD_BANK;

    if (this.usedWords.size >= pool.length) this.usedWords.clear();
    const available = pool.filter(w => !this.usedWords.has(w.word));
    const word = available[Math.floor(Math.random() * available.length)] || pool[0];
    this.usedWords.add(word.word);
    return word;
  }

  generateRound(level) {
    this.currentWord = this._getWordForLevel(level);
    this.typedIndex = 0;
    this.showingWord = true;
    this.appearAnim = 0;
    this.glowPhase = 0;
    this.shakeAnim = 0;
  }

  /**
   * 生成 Boss 专用单词（直接指定单词字符串）
   */
  generateBossWord(word) {
    this.currentWord = { word, cn: '🐉 Boss单词' };
    this.typedIndex = 0;
    this.showingWord = true;
    this.appearAnim = 0;
    this.glowPhase = 0;
    this.shakeAnim = 0;
  }

  update(dt) {
    if (this.appearAnim < 1) this.appearAnim = Math.min(1, this.appearAnim + dt / 250);
    this.glowPhase += dt * 0.003;
    if (this.shakeAnim > 0) this.shakeAnim = Math.max(0, this.shakeAnim - dt / 150);
  }

  handleKeyInput(key) {
    if (!this.showingWord || !this.currentWord) return 'idle';
    const expected = this.currentWord.word[this.typedIndex].toLowerCase();
    if (key.toLowerCase() === expected) {
      this.typedIndex++;
      if (this.typedIndex >= this.currentWord.word.length) {
        this.showingWord = false;
        return 'complete';
      }
      return 'correct';
    }
    this.shakeAnim = 1;
    // 输入错误，回退一格（最低到0）
    this.typedIndex = Math.max(0, this.typedIndex - 1);
    return 'wrong';
  }

  hitTest() { return null; }
  checkInput() { return false; }

  /**
   * 检测触摸/点击是否命中当前待输入的字母
   * @param {number} x - 设计坐标 x
   * @param {number} y - 设计坐标 y
   * @returns {string|null} 命中的字母字符，未命中返回 null
   */
  hitTestLetter(x, y) {
    if (!this.showingWord || !this.currentWord || this.typedIndex >= this.currentWord.word.length) return null;
    // 扩大触摸区域以便点击
    const pad = 10;
    for (let i = 0; i < this._letterRects.length; i++) {
      const r = this._letterRects[i];
      if (x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad) {
        return this.currentWord.word[i];
      }
    }
    return null;
  }

  drawTarget(ctx, canvasWidth, canvasHeight) {
    if (!this.showingWord || !this.currentWord) return;

    const centerX = canvasWidth / 2;
    const centerY = canvasHeight * 0.2;
    const t = Math.min(1, this.appearAnim * 1.5);

    ctx.save();
    ctx.translate(centerX, centerY);
    if (this.shakeAnim > 0) ctx.translate(Math.sin(this.shakeAnim * 20) * 5 * this.shakeAnim, 0);
    ctx.scale(t, t);

    // 背景卡片（毛玻璃风格）
    const cardW = canvasWidth * 0.88;
    const cardH = 130;
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.shadowColor = 'rgba(108,92,231,0.2)';
    ctx.shadowBlur = 25;
    ctx.shadowOffsetY = 8;
    this._roundRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 16);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // 边框高光
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 1.5;
    this._roundRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 16);
    ctx.stroke();

    // 内部高光
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    this._roundRect(ctx, -cardW / 2 + 2, -cardH / 2 + 2, cardW - 4, cardH * 0.45, 14);
    ctx.fill();

    // 中文释义（更大更明显）
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = 'bold 20px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.currentWord.cn, 0, -38);

    // 英文单词逐字符绘制（更大更明显）
    const word = this.currentWord.word;
    const fontSize = word.length > 8 ? 26 : word.length > 6 ? 28 : 32;
    const charW = fontSize + 6;
    const startX = -(word.length * charW) / 2 + charW / 2;

    // 记录字母位置用于触摸命中检测
    this._letterRects = [];

    for (let i = 0; i < word.length; i++) {
      const cx = startX + i * charW;
      // 存储字母在设计坐标系中的位置（考虑 drawTarget 中的 translate）
      this._letterRects.push({
        x: centerX + cx - charW / 2,
        y: centerY + 10 - fontSize / 2,
        w: charW,
        h: fontSize,
      });

      const isTyped = i < this.typedIndex;
      const isCurrent = i === this.typedIndex;

      // 当前字符光标
      if (isCurrent && t >= 1) {
        const blink = Math.sin(this.glowPhase * 4) > 0;
        if (blink) {
          ctx.fillStyle = '#A29BFE';
          ctx.globalAlpha = 0.8;
          ctx.fillRect(cx - 1.5, 6, 3, 22);
          ctx.globalAlpha = 1;
        }
      }

      // 字符颜色（浅色主题）
      ctx.fillStyle = isTyped ? '#00B894' : isCurrent ? '#A29BFE' : 'rgba(255,255,255,0.95)';
      ctx.font = `bold ${isTyped ? fontSize - 2 : fontSize}px "Segoe UI", "Courier New", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(word[i].toUpperCase(), cx, 10);

      // 已输入字符底部绿色标记
      if (isTyped) {
        ctx.fillStyle = '#00B894';
        ctx.fillRect(cx - 10, 28, 20, 4);
      }
    }

    // 提示文字
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '13px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.fillText('点击字母 或 用键盘输入', 0, 50);

    ctx.restore();
  }

  drawOptions() { }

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
