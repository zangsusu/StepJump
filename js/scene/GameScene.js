/**
 * 游戏主场景 - 集成道具/障碍/Boss/成就/皮肤系统
 */
import { Config } from '../config.js';
import { UI } from '../ui.js';
import { Player } from '../player.js';
import { Stairs } from '../stairs.js';
import { WordManager } from '../word.js';
import { ItemManager } from '../items.js';
import { AchievementManager } from '../achievements.js';
import { SkinManager } from '../skins.js';
import { getComboMultiplier, createParticles, clamp } from '../utils.js';

// Boss 关卡编号
const BOSS_LEVELS = [3, 6, 9];

// Boss 专用长难词
const BOSS_WORDS = [
  'abandon', 'absolute', 'academic', 'accomplish', 'achievement',
  'acknowledge', 'acquisition', 'administrator', 'advantage', 'agriculture',
  'appropriate', 'architecture', 'basketball', 'bibliography', 'bureaucracy',
  'calculation', 'catastrophe', 'circumstance', 'civilization', 'collaborate',
  'communication', 'comprehensive', 'concentration', 'consequence', 'constitution',
  'contemporary', 'contribution', 'controversial', 'correspondence', 'demonstrate',
  'determination', 'discrimination', 'distinguished', 'electronic', 'encyclopedia',
  'entertainment', 'environmental', 'establishment', 'extraordinary', 'fundamental',
  'grateful', 'hallucination', 'hypothesis', 'identification', 'implementation',
];

export class GameScene {
  constructor(game) {
    this.game = game;
    this.player = new Player();
    this.stairs = new Stairs();
    this.wordMgr = new WordManager();
    this.itemMgr = new ItemManager();
    this.achievementMgr = new AchievementManager();
    this.skinMgr = new SkinManager();
    this.particles = [];
    this.floatingTexts = [];

    this.level = 1;
    this.score = 0;
    this._achievementsEarned = [];
    this.currentSteps = 0;
    this.combo = 0;
    this.timeLeft = 0;
    this.isPlaying = false;
    this.levelComplete = false;
    this.gameOver = false;
    this.levelCompleteTimer = 0;
    this.countdownTimer = 0;
    this.warningFlash = 0;
    this.comboAnim = 0;
    this.screenShake = 0;
    this.wordCount = 0;

    // Boss 系统
    this.isBossLevel = false;
    this.bossHP = 0;
    this.bossMaxHP = 0;
    this.bossDefeated = false;
    this.bossFlash = 0;

    // 成就弹窗
    this.achievementPopup = null;
    this.achievementPopupTimer = 0;

    // 道具效果飘字
    this.effectTexts = [];

    // 单词开始时间（用于成就统计）
    this._wordStartTime = 0;

    // 金币收集（本关）
    this._levelCoins = 0;

    // 冻结时间效果
    this._freezeTimer = 0;

    // 累积解锁的成就（用于结算展示）
    this._achievementsEarned = [];
  }

  enter() {
    this.level = 1;
    this.score = 0;
    this._achievementsEarned = [];
    this.skinMgr = new SkinManager();
    this.player.setSkin(this.skinMgr.getCurrentSkin());
    this._startLevel();
  }

  _startLevel() {
    const cfg = Config.LEVELS[clamp(this.level - 1, 0, Config.LEVELS.length - 1)];
    const cw = Config.DESIGN_WIDTH;
    const ch = Config.DESIGN_HEIGHT;

    this.currentSteps = 0;
    this.combo = 0;
    this.wordCount = 0;
    this.timeLeft = cfg.timeLimit;
    this.isPlaying = false;
    this.levelComplete = false;
    this.gameOver = false;
    this.levelCompleteTimer = 0;
    this.particles = [];
    this.floatingTexts = [];
    this.effectTexts = [];
    this.warningFlash = 0;
    this.comboAnim = 0;
    this.screenShake = 0;
    this._levelCoins = 0;
    this._freezeTimer = 0;

    // Boss 检测
    this.isBossLevel = BOSS_LEVELS.includes(this.level);
    this.bossDefeated = false;
    this.bossFlash = 0;

    // 生成台阶 + 道具/障碍
    this.stairs.generate(cfg.targetSteps, cw, ch * 0.75);
    this.itemMgr.reset();
    this.itemMgr.assignItems(this.stairs.steps, this.level);

    const startPos = this.stairs.getStepPosition(0);
    this.player.reset(startPos.x, startPos.y);
    this.player.setSkin(this.skinMgr.getCurrentSkin());

    // 成就重置
    this.achievementMgr.resetLevel();
    this._wordStartTime = 0;

    // Boss 级别用特殊单词
    if (this.isBossLevel) {
      this._generateBossWord();
    } else {
      this.wordMgr.generateRound(this.level);
    }

    this.countdownTimer = 3;
  }

  _generateBossWord() {
    const word = BOSS_WORDS[Math.floor(Math.random() * BOSS_WORDS.length)];
    this.bossHP = word.length;
    this.bossMaxHP = word.length;
    // 强制设置 Boss 单词
    this.wordMgr.generateBossWord(word);
  }

  _nextRound() {
    if (this.isBossLevel && !this.bossDefeated) {
      this._generateBossWord();
    } else {
      this.wordMgr.generateRound(this.level);
    }
    this._wordStartTime = Date.now();
  }

  update(dt) {
    this._lastDt = dt;

    // 成就弹窗计时
    if (this.achievementPopup) {
      this.achievementPopupTimer += dt;
      if (this.achievementPopupTimer > 3000) {
        this.achievementPopup = null;
        this.achievementPopupTimer = 0;
      }
    }

    // 检查下一个待弹出成就
    if (!this.achievementPopup) {
      const next = this.achievementMgr.popPending();
      if (next) {
        this.achievementPopup = next;
        this.achievementPopupTimer = 0;
        this._achievementsEarned.push(next);
      }
    }

    // 冻结时间
    if (this._freezeTimer > 0) {
      this._freezeTimer -= dt;
    }

    if (this.countdownTimer > 0) {
      this.countdownTimer -= dt / 1000;
      if (this.countdownTimer <= 0) {
        this.countdownTimer = 0;
        this.isPlaying = true;
        this._wordStartTime = Date.now();
      }
      this.player.update(dt);
      this.stairs.updateCamera(this.player.targetY, Config.DESIGN_HEIGHT, dt);
      this.wordMgr.update(dt);
      return;
    }

    if (this.levelComplete) {
      this.levelCompleteTimer += dt;
      if (this.levelCompleteTimer > 2000) {
        this.level++;
        if (this.level > Config.LEVELS.length) {
          this._saveRecord();
          this.game.switchScene('result', { level: this.level - 1, score: this.score, win: true, coins: this.skinMgr.coins, achievementsEarned: this._achievementsEarned, coinsEarned: this._levelCoins });
          return;
        }
        this._startLevel();
      }
      this._updateEffects(dt);
      return;
    }

    if (this.gameOver) {
      this.levelCompleteTimer += dt;
      if (this.levelCompleteTimer > 1500) {
        this._saveRecord();
        this.game.switchScene('result', { level: this.level, score: this.score, win: false, coins: this.skinMgr.coins, achievementsEarned: this._achievementsEarned, coinsEarned: this._levelCoins });
      }
      return;
    }

    if (!this.isPlaying) return;

    // 时间更新（冻结时不动）
    if (this._freezeTimer <= 0) {
      this.timeLeft -= dt / 1000;
    }
    if (this.timeLeft <= 5 && this.timeLeft > 0) {
      this.warningFlash += dt * 0.005;
      if (Math.floor(this.timeLeft + dt / 1000) !== Math.floor(this.timeLeft)) {
        this.game.audio.playWarning();
      }
    }
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.gameOver = true;
      this.levelCompleteTimer = 0;
      this.game.audio.playFail();
      return;
    }

    this.player.update(dt);
    this.stairs.update(dt);
    this.stairs.updateCamera(this.player.targetY, Config.DESIGN_HEIGHT, dt);
    this.wordMgr.update(dt);
    this.itemMgr.update(dt);
    this._updateEffects(dt);

    if (this.comboAnim > 0) this.comboAnim = Math.max(0, this.comboAnim - dt / 800);
    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt / 200);
    if (this.bossFlash > 0) this.bossFlash = Math.max(0, this.bossFlash - dt / 500);
  }

  _updateEffects(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.1; p.life -= p.decay;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 1.5; ft.alpha -= 0.015; ft.scale *= 0.995;
      if (ft.alpha <= 0) this.floatingTexts.splice(i, 1);
    }
    for (let i = this.effectTexts.length - 1; i >= 0; i--) {
      const et = this.effectTexts[i];
      et.y -= 1; et.alpha -= 0.012;
      if (et.alpha <= 0) this.effectTexts.splice(i, 1);
    }
  }

  draw(ctx, canvasWidth, canvasHeight) {
    ctx.save();
    if (this.screenShake > 0) {
      ctx.translate((Math.random() - 0.5) * this.screenShake * 6, (Math.random() - 0.5) * this.screenShake * 6);
    }

    UI.drawBackground(ctx, canvasWidth, canvasHeight, this._lastDt || 16);
    this.stairs.draw(ctx, canvasWidth, canvasHeight);
    this._drawGate(ctx, canvasWidth);

    ctx.save();
    ctx.translate(0, this.stairs.cameraY);
    this.player.draw(ctx);
    UI.drawParticles(ctx, this.particles);
    UI.drawFloatingText(ctx, this.floatingTexts);
    ctx.restore();

    // 道具效果飘字
    for (const et of this.effectTexts) {
      ctx.globalAlpha = Math.max(0, et.alpha);
      ctx.fillStyle = et.color;
      ctx.font = `bold ${et.fontSize}px "Segoe UI", "Microsoft YaHei", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(et.text, et.x, et.y);
      ctx.globalAlpha = 1;
    }

    // 单词目标
    this.wordMgr.drawTarget(ctx, canvasWidth, canvasHeight);

    // Boss 血条
    if (this.isBossLevel && this.isPlaying && !this.levelComplete && !this.gameOver) {
      this._drawBossBar(ctx, canvasWidth);
    }

    if (this.combo >= 2) {
      UI.drawCombo(ctx, canvasWidth, this.combo, getComboMultiplier(this.combo), this.comboAnim);
    }

    const cfg = Config.LEVELS[clamp(this.level - 1, 0, Config.LEVELS.length - 1)];
    UI.drawHUD(ctx, canvasWidth, this.level, this.score, this.currentSteps, cfg.targetSteps, this.timeLeft);

    this._drawWordCount(ctx, canvasWidth);

    // 活跃效果指示
    this._drawActiveEffects(ctx, canvasWidth);

    if (this.timeLeft <= 5 && this.timeLeft > 0 && this.isPlaying && this._freezeTimer <= 0) {
      const flash = Math.sin(this.warningFlash) * 0.5 + 0.5;
      ctx.fillStyle = `rgba(225,112,85,${flash * 0.1})`;
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    }

    // 冻结效果覆盖
    if (this._freezeTimer > 0) {
      ctx.fillStyle = 'rgba(116,185,255,0.05)';
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    }

    ctx.restore();

    // 成就弹窗
    if (this.achievementPopup) {
      const progress = this.achievementPopupTimer / 3000;
      AchievementManager.drawPopup(ctx, this.achievementPopup, progress, canvasWidth);
    }

    if (this.countdownTimer > 0) this._drawCountdown(ctx, canvasWidth, canvasHeight);
    if (this.levelComplete) this._drawLevelComplete(ctx, canvasWidth, canvasHeight);
    if (this.gameOver) this._drawGameOver(ctx, canvasWidth, canvasHeight);
  }

  _drawWordCount(ctx, cw) {
    ctx.fillStyle = 'rgba(162,155,254,0.7)';
    ctx.font = '12px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(`已输入 ${this.wordCount} 个单词`, cw / 2, 90);
  }

  _drawBossBar(ctx, cw) {
    const barW = 200;
    const barH = 16;
    const barX = (cw - barW) / 2;
    const barY = 105;
    const hpRatio = Math.max(0, this.bossHP / this.bossMaxHP);

    // Boss 名字
    ctx.fillStyle = '#FF6B6B';
    ctx.font = 'bold 13px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`🐉 BOSS · 第${this.level}关`, cw / 2, barY - 4);

    // 背景
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.moveTo(barX + 8, barY);
    ctx.lineTo(barX + barW - 8, barY);
    ctx.quadraticCurveTo(barX + barW, barY, barX + barW, barY + 8);
    ctx.lineTo(barX + barW, barY + barH - 8);
    ctx.quadraticCurveTo(barX + barW, barY + barH, barX + barW - 8, barY + barH);
    ctx.lineTo(barX + 8, barY + barH);
    ctx.quadraticCurveTo(barX, barY + barH, barX, barY + barH - 8);
    ctx.lineTo(barX, barY + 8);
    ctx.quadraticCurveTo(barX, barY, barX + 8, barY);
    ctx.closePath();
    ctx.fill();

    // 血条
    if (hpRatio > 0) {
      const flash = this.bossFlash > 0 ? this.bossFlash : 0;
      const grad = ctx.createLinearGradient(barX, barY, barX + barW * hpRatio, barY);
      grad.addColorStop(0, '#FF4444');
      grad.addColorStop(0.5, flash > 0 ? '#FFD700' : '#FF6B6B');
      grad.addColorStop(1, '#FF9F43');
      ctx.fillStyle = grad;
      const fillW = barW * hpRatio;
      ctx.beginPath();
      ctx.moveTo(barX + 8, barY);
      ctx.lineTo(barX + fillW - 8, barY);
      ctx.quadraticCurveTo(barX + fillW, barY, barX + fillW, barY + 8);
      ctx.lineTo(barX + fillW, barY + barH - 8);
      ctx.quadraticCurveTo(barX + fillW, barY + barH, barX + fillW - 8, barY + barH);
      ctx.lineTo(barX + 8, barY + barH);
      ctx.quadraticCurveTo(barX, barY + barH, barX, barY + barH - 8);
      ctx.lineTo(barX, barY + 8);
      ctx.quadraticCurveTo(barX, barY, barX + 8, barY);
      ctx.closePath();
      ctx.fill();
    }

    // HP 数字
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${this.bossHP}/${this.bossMaxHP}`, barX + barW / 2, barY + barH / 2 + 1);
  }

  _drawActiveEffects(ctx, cw) {
    const effects = [];
    if (this.itemMgr.isDoubleActive()) effects.push({ emoji: '✖', color: '#FFD93D', name: '双倍', time: Math.ceil(this.itemMgr.doubleTimer / 1000) });
    if (this.itemMgr.activeEffects.shield) effects.push({ emoji: '🛡', color: '#6C5CE7', name: '护盾' });
    if (this._freezeTimer > 0) effects.push({ emoji: '❄', color: '#74B9FF', name: '冻结', time: Math.ceil(this._freezeTimer / 1000) });

    if (effects.length === 0) return;

    let y = 125;
    for (const eff of effects) {
      ctx.fillStyle = eff.color;
      ctx.globalAlpha = 0.8;
      ctx.font = '11px "Segoe UI", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const text = eff.time ? `${eff.emoji} ${eff.name} ${eff.time}s` : `${eff.emoji} ${eff.name}`;
      ctx.fillText(text, 10, y);
      ctx.globalAlpha = 1;
      y += 16;
    }
  }

  // ===== 键盘输入处理 =====
  handleKeyInput(key) {
    if (!this.isPlaying || this.levelComplete || this.gameOver) return;

    const result = this.wordMgr.handleKeyInput(key);

    switch (result) {
      case 'correct':
        this._onCorrectChar();
        break;
      case 'complete':
        this._onWordComplete();
        break;
      case 'wrong':
        this._onWrongChar();
        break;
    }
  }

  _onCorrectChar() {
    this.game.audio.playClick();
    this.particles.push(...createParticles(
      this.player.x, this.player.y - 10,
      '#7C6DE8', 3
    ));

    // Boss 扣血
    if (this.isBossLevel && !this.bossDefeated) {
      this.bossHP = Math.max(0, this.bossHP - 1);
      this.bossFlash = 1;
    }

    // 成就统计
    this.achievementMgr.update({ wrongInput: false });
  }

  _onWordComplete() {
    const cfg = Config.LEVELS[clamp(this.level - 1, 0, Config.LEVELS.length - 1)];
    this.combo++;
    this.wordCount++;

    // 成就：单词速度
    if (this._wordStartTime > 0) {
      const wordTime = Date.now() - this._wordStartTime;
      this.achievementMgr.update({ wordTime });
    }

    const mult = getComboMultiplier(this.combo);
    const doubleMult = this.itemMgr.isDoubleActive() ? 2 : 1;
    const steps = Math.ceil(1 * cfg.speed * mult);
    const stepScore = Math.floor(10 * mult * cfg.speed * doubleMult);
    this.score += stepScore;
    this.currentSteps += steps;

    // Boss 击败
    if (this.isBossLevel && this.bossHP <= 0 && !this.bossDefeated) {
      this.bossDefeated = true;
      this.achievementMgr.update({ bossDefeated: 1 });
      this._addCoins(30);
      this.effectTexts.push({
        text: '🐉 Boss击败! +30⭐', x: Config.DESIGN_WIDTH / 2, y: Config.DESIGN_HEIGHT * 0.4,
        alpha: 1, fontSize: 22, color: '#FFD700',
      });
      this.particles.push(...createParticles(Config.DESIGN_WIDTH / 2, Config.DESIGN_HEIGHT / 2, '#FFD700', 30));
    }

    // 跳跃到下一个台阶
    const nextStep = clamp(this.player.currentStep + steps, 0, this.stairs.totalSteps - 1);
    const targetPos = this.stairs.getStepPosition(nextStep);
    if (targetPos) {
      this.player.jumpTo(targetPos.x, targetPos.y, steps);
      this.player.currentStep = nextStep;

      // 检查道具/障碍
      const step = this.stairs.steps[nextStep];
      if (step) {
        const result = this.itemMgr.checkStep(step);
        if (result) this._handleStepResult(result);
      }
    }

    // 音效
    if (this.combo >= 3) this.game.audio.playCombo();
    else this.game.audio.playCorrect();

    // 语音朗读
    const completedWord = this.wordMgr.currentWord && this.wordMgr.currentWord.word;

    // 粒子
    this.particles.push(...createParticles(
      this.player.x, this.player.y - 20,
      this.combo >= 3 ? Config.COLORS.combo : Config.COLORS.success, 12
    ));

    // 飘字
    this.floatingTexts.push({
      text: `+${stepScore}`, x: this.player.x, y: this.player.y - 40,
      alpha: 1, scale: 1.2,
      color: this.combo >= 3 ? Config.COLORS.combo : Config.COLORS.success,
      fontSize: this.combo >= 3 ? 20 : 16,
    });

    // 每个单词 +5 金币
    this._addCoins(5);

    this.comboAnim = 1;
    this.screenShake = this.combo >= 5 ? 1 : 0;

    // 成就更新
    this.achievementMgr.update({
      maxCombo: this.combo,
      totalWords: 1,
      highestLevel: this.level,
    });

    // 检查过关
    if (this.currentSteps >= cfg.targetSteps) {
      this.levelComplete = true;
      this.levelCompleteTimer = 0;
      this.game.audio.playLevelUp();
      this.particles.push(...createParticles(Config.DESIGN_WIDTH / 2, Config.DESIGN_HEIGHT / 2, Config.COLORS.success, 20));

      // 成就：通关时剩余时间
      if (this.timeLeft <= 3) {
        this.achievementMgr.update({ levelWinUnder3s: true });
      }
      this.achievementMgr.update({ perfectLevel: true });
    } else {
      this._nextRound();
    }

    // 语音朗读
    if (completedWord) {
      try { this.game.audio.speakWord(completedWord); } catch (e) { /* TTS failure is non-critical */ }
    }
  }

  _onWrongChar() {
    // 护盾检查
    if (this.itemMgr.consumeShield()) {
      this.effectTexts.push({
        text: '🛡 护盾抵挡!', x: Config.DESIGN_WIDTH / 2, y: Config.DESIGN_HEIGHT * 0.35,
        alpha: 1, fontSize: 18, color: '#6C5CE7',
      });
      this.game.audio.playClick();
      this.achievementMgr.update({ wrongInput: true });
      return;
    }

    this.combo = 0;
    this.game.audio.playWrong();
    this.screenShake = 0.5;
    const cfg = Config.LEVELS[clamp(this.level - 1, 0, Config.LEVELS.length - 1)];
    this.timeLeft = Math.max(0, this.timeLeft - cfg.penalty);
    this.floatingTexts.push({
      text: `× -${cfg.penalty}s`, x: Config.DESIGN_WIDTH / 2, y: Config.DESIGN_HEIGHT * 0.32,
      alpha: 1, scale: 1.5, color: Config.COLORS.accent, fontSize: 20,
    });

    this.achievementMgr.update({ wrongInput: true });
  }

  _handleStepResult(result) {
    if (result.type === 'obstacle') {
      // 障碍物：扣时间
      const penalty = 3;
      this.timeLeft = Math.max(0, this.timeLeft - penalty);
      this.screenShake = 0.8;
      this.game.audio.playWrong();
      this.effectTexts.push({
        text: `⚠️ 陷阱! -${penalty}s`, x: this.player.x, y: this.player.y - 60,
        alpha: 1, fontSize: 18, color: '#E17055',
      });
      this.particles.push(...createParticles(this.player.x, this.player.y, '#E17055', 10));
    }

    if (result.type === 'item') {
      this.achievementMgr.update({ totalItems: 1 });

      switch (result.action) {
        case 'time':
          this.timeLeft += result.value;
          this.effectTexts.push({
            text: `⏱ +${result.value}s`, x: this.player.x, y: this.player.y - 60,
            alpha: 1, fontSize: 18, color: '#4ECDC4',
          });
          this.particles.push(...createParticles(this.player.x, this.player.y, '#4ECDC4', 8));
          break;

        case 'double':
          this.itemMgr.activateDouble(10000);
          this.effectTexts.push({
            text: '✖ 双倍得分 10s!', x: this.player.x, y: this.player.y - 60,
            alpha: 1, fontSize: 18, color: '#FFD93D',
          });
          this.particles.push(...createParticles(this.player.x, this.player.y, '#FFD93D', 8));
          break;

        case 'shield':
          this.itemMgr.activateShield();
          this.effectTexts.push({
            text: '🛡 护盾激活!', x: this.player.x, y: this.player.y - 60,
            alpha: 1, fontSize: 18, color: '#6C5CE7',
          });
          this.particles.push(...createParticles(this.player.x, this.player.y, '#6C5CE7', 8));
          break;

        case 'coin':
          this._addCoins(result.value);
          this.effectTexts.push({
            text: `⭐ +${result.value}`, x: this.player.x, y: this.player.y - 60,
            alpha: 1, fontSize: 18, color: '#FFD700',
          });
          this.particles.push(...createParticles(this.player.x, this.player.y, '#FFD700', 8));
          break;

        case 'freeze':
          this._freezeTimer = result.value * 1000;
          this.effectTexts.push({
            text: `❄ 时间冻结 ${result.value}s!`, x: this.player.x, y: this.player.y - 60,
            alpha: 1, fontSize: 18, color: '#74B9FF',
          });
          this.particles.push(...createParticles(this.player.x, this.player.y, '#74B9FF', 8));
          break;
      }

      this.game.audio.playClick();
    }
  }

  _addCoins(amount) {
    this._levelCoins += amount;
    this.skinMgr.addCoins(amount);
    this.achievementMgr.update({ totalCoins: amount });
  }

  // 触摸/点击
  onTouch(x, y) {
    if (!this.isPlaying || this.levelComplete || this.gameOver) return null;

    const letter = this.wordMgr.hitTestLetter(x, y);
    if (letter) {
      this.handleKeyInput(letter);
    }
    return null;
  }

  // ===== 绘制方法 =====

  _drawGate(ctx, canvasWidth) {
    const topStep = this.stairs.steps[this.stairs.steps.length - 1];
    if (!topStep) return;

    ctx.save();
    ctx.translate(0, this.stairs.cameraY);

    const gx = topStep.x;
    const gy = topStep.y;
    const t = Date.now() * 0.002;

    // Boss 关用红色门，普通关用金色门
    const gateColor1 = this.isBossLevel ? '#8B0000' : '#8B6914';
    const gateColor2 = this.isBossLevel ? '#FF4444' : '#DAA520';
    const gateColor3 = this.isBossLevel ? '#FF6666' : '#FFD700';

    for (let i = 0; i < 3; i++) {
      const r = 45 + i * 15 + Math.sin(t + i) * 5;
      ctx.fillStyle = `rgba(${this.isBossLevel ? '255,50,50' : '255,215,0'},${0.08 - i * 0.02})`;
      ctx.beginPath(); ctx.arc(gx, gy - 40, r, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = gateColor1;
    ctx.fillRect(gx - 35, gy - 60, 10, 60);
    ctx.fillStyle = gateColor2;
    ctx.fillRect(gx - 35, gy - 60, 10, 9);
    ctx.fillStyle = gateColor1;
    ctx.fillRect(gx + 25, gy - 60, 10, 60);
    ctx.fillStyle = gateColor2;
    ctx.fillRect(gx + 25, gy - 60, 10, 9);

    const gem1 = this.isBossLevel ? '#FF0000' : '#FF4444';
    const gem2 = this.isBossLevel ? '#FF6600' : '#4488FF';
    this._drawGem(ctx, gx - 30, gy - 65, 6, gem1, t);
    this._drawGem(ctx, gx + 30, gy - 65, 6, gem2, t + 1);

    ctx.strokeStyle = gateColor2; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(gx, gy - 55, 30, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = gateColor3; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(gx, gy - 55, 26, Math.PI, 0); ctx.stroke();

    this._drawGem(ctx, gx, gy - 85, 8, gateColor3, t * 1.5);

    for (let i = 0; i < 6; i++) {
      const angle = t + i * (Math.PI * 2 / 6);
      const dist = 35 + Math.sin(t * 2 + i) * 8;
      const sx = gx + Math.cos(angle) * dist;
      const sy = gy - 45 + Math.sin(angle) * dist * 0.5;
      const size = 2 + Math.sin(t * 3 + i) * 1;
      ctx.fillStyle = `rgba(${this.isBossLevel ? '255,50,50' : '255,215,0'},${0.5 + Math.sin(t + i) * 0.3})`;
      this._drawStarShape(ctx, sx, sy, size);
    }

    ctx.fillStyle = gateColor3;
    ctx.font = 'bold 11px "Arial", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(this.isBossLevel ? 'BOSS' : '终点', gx, gy - 45);
    ctx.restore();
  }

  _drawGem(ctx, x, y, r, color, phase) {
    const glow = 0.6 + Math.sin(phase * 3) * 0.4;
    ctx.save(); ctx.globalAlpha = glow;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, '#FFFFFF'); grad.addColorStop(0.3, color); grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = color; ctx.beginPath();
    ctx.moveTo(x, y - r * 0.7); ctx.lineTo(x + r * 0.5, y);
    ctx.lineTo(x, y + r * 0.5); ctx.lineTo(x - r * 0.5, y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
  }

  _drawStarShape(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (Math.PI / 2) * i;
      ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.4, 0, Math.PI * 2); ctx.fill();
  }

  _drawCountdown(ctx, cw, ch) {
    const num = Math.ceil(this.countdownTimer);
    const frac = this.countdownTimer - Math.floor(this.countdownTimer);

    ctx.fillStyle = 'rgba(15,12,41,0.7)';
    ctx.fillRect(0, 0, cw, ch);

    const ringScale = 1 + (1 - frac) * 2;
    ctx.save();
    ctx.translate(cw / 2, ch / 2);
    ctx.globalAlpha = frac * 0.3;
    ctx.strokeStyle = this.isBossLevel ? '#FF4444' : '#6C5CE7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 60 * ringScale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const scale = 1 + frac * 0.3;
    ctx.save();
    ctx.translate(cw / 2, ch / 2);
    ctx.scale(scale, scale);
    ctx.globalAlpha = frac;

    ctx.shadowColor = this.isBossLevel ? '#FF4444' : '#6C5CE7';
    ctx.shadowBlur = 30;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 90px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const text = num > 0 ? num.toString() : (this.isBossLevel ? 'BOSS!' : 'GO!');
    ctx.fillText(text, 0, 0);

    ctx.shadowBlur = 0;
    ctx.strokeStyle = `rgba(${this.isBossLevel ? '255,68,68' : '108,92,231'},0.5)`;
    ctx.lineWidth = 2;
    ctx.strokeText(text, 0, 0);

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  _drawLevelComplete(ctx, cw, ch) {
    const t = Math.min(1, this.levelCompleteTimer / 500);
    const bounce = Math.sin(t * Math.PI) * 0.1;

    ctx.fillStyle = 'rgba(15,12,41,0.6)';
    ctx.globalAlpha = t * 0.8;
    ctx.fillRect(0, 0, cw, ch);
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.translate(cw / 2, ch / 2);
    ctx.scale(t + bounce, t + bounce);

    const glowGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 120);
    glowGrad.addColorStop(0, 'rgba(0,184,148,0.3)');
    glowGrad.addColorStop(1, 'rgba(0,184,148,0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 120, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = '#00B894';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#00B894';
    ctx.font = 'bold 42px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.isBossLevel && this.bossDefeated ? 'Boss击败!' : '过关!', 0, -30);

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '16px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.fillText(`第 ${this.level} 关 完成`, 0, 15);

    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '14px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.fillText(`输入 ${this.wordCount} 个单词 · +${this._levelCoins}⭐`, 0, 40);

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  _drawGameOver(ctx, cw, ch) {
    const t = Math.min(1, this.levelCompleteTimer / 400);
    const shake = Math.sin(t * 10) * (1 - t) * 3;

    ctx.fillStyle = 'rgba(15,12,41,0.7)';
    ctx.globalAlpha = t * 0.8;
    ctx.fillRect(0, 0, cw, ch);
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.translate(cw / 2 + shake, ch / 2);
    ctx.scale(t, t);

    const glowGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 100);
    glowGrad.addColorStop(0, 'rgba(225,112,85,0.3)');
    glowGrad.addColorStop(1, 'rgba(225,112,85,0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 100, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = '#E17055';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#E17055';
    ctx.font = 'bold 42px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('时间到!', 0, -10);

    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '14px "Segoe UI", "Microsoft YaHei", sans-serif';
    ctx.fillText('按 Enter 再来一次', 0, 30);

    ctx.restore();
    ctx.globalAlpha = 1;
  }

  _saveRecord() {
    try {
      if (typeof wx !== 'undefined' && wx.setStorageSync) {
        if (this.level > (wx.getStorageSync('bestLevel') || 0)) wx.setStorageSync('bestLevel', this.level);
        if (this.score > (wx.getStorageSync('bestScore') || 0)) wx.setStorageSync('bestScore', this.score);
      } else if (typeof localStorage !== 'undefined') {
        if (this.level > parseInt(localStorage.getItem('bestLevel') || '0')) localStorage.setItem('bestLevel', this.level.toString());
        if (this.score > parseInt(localStorage.getItem('bestScore') || '0')) localStorage.setItem('bestScore', this.score.toString());
      }
    } catch (e) { /* ignore */ }
    // 金币已通过 SkinManager 实时保存
  }
}
