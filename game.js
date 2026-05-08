/**
 * StepJump - 跳台阶小游戏
 * 主入口（已修复输入和计时）
 */
import { Config } from './js/config.js';
import { AudioManager } from './js/audio.js';
import { MenuScene } from './js/scene/MenuScene.js';
import { GameScene } from './js/scene/GameScene.js';
import { ResultScene } from './js/scene/ResultScene.js';

class Game {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.dpr = 1;
    this.scaleX = 1;
    this.scaleY = 1;
    this.canvasW = 0;   // CSS像素宽
    this.canvasH = 0;   // CSS像素高

    this.scenes = {};
    this.currentScene = null;

    this.lastTime = 0;
    this.audio = new AudioManager();

    this._init();
  }

  _init() {
    // 微信小游戏环境
    if (typeof wx !== 'undefined' && wx.createCanvas) {
      this.canvas = wx.createCanvas();
      this.ctx = this.canvas.getContext('2d');
      const info = wx.getSystemInfoSync();
      this.dpr = info.pixelRatio;
      this.canvasW = info.windowWidth;
      this.canvasH = info.windowHeight;
      this.canvas.width = this.canvasW * this.dpr;
      this.canvas.height = this.canvasH * this.dpr;
      this.scaleX = this.canvasW / Config.DESIGN_WIDTH;
      this.scaleY = this.canvasH / Config.DESIGN_HEIGHT;
      wx.onTouchStart(this._onTouchStart.bind(this));
    }
    // 浏览器环境
    else {
      this.canvas = document.getElementById('gameCanvas') || document.createElement('canvas');
      if (!this.canvas.id) {
        this.canvas.id = 'gameCanvas';
        document.body.appendChild(this.canvas);
      }
      this.ctx = this.canvas.getContext('2d');

      // 样式
      document.body.style.margin = '0';
      document.body.style.padding = '0';
      document.body.style.display = 'flex';
      document.body.style.justifyContent = 'center';
      document.body.style.alignItems = 'center';
      document.body.style.minHeight = '100vh';
      document.body.style.background = '#1a1a2e';
      document.body.style.overflow = 'hidden';
      this.canvas.style.borderRadius = '12px';
      this.canvas.style.boxShadow = '0 0 30px rgba(0,0,0,0.3)';
      this.canvas.style.display = 'block';
      this.canvas.style.touchAction = 'manipulation';

      const resize = () => {
        this.canvasW = Math.min(window.innerWidth, Config.DESIGN_WIDTH * 2);
        this.canvasH = Math.min(window.innerHeight, Config.DESIGN_HEIGHT * 2);
        this.dpr = window.devicePixelRatio || 1;
        this.canvas.style.width = this.canvasW + 'px';
        this.canvas.style.height = this.canvasH + 'px';
        this.canvas.width = this.canvasW * this.dpr;
        this.canvas.height = this.canvasH * this.dpr;
        this.scaleX = this.canvasW / Config.DESIGN_WIDTH;
        this.scaleY = this.canvasH / Config.DESIGN_HEIGHT;
      };
      resize();
      window.addEventListener('resize', resize);

      // 统一输入处理
      const handleInput = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.audio.resume();
        let clientX, clientY;
        if (e.touches && e.touches.length > 0) {
          clientX = e.touches[0].clientX;
          clientY = e.touches[0].clientY;
        } else {
          clientX = e.clientX;
          clientY = e.clientY;
        }
        const rect = this.canvas.getBoundingClientRect();
        // 屏幕坐标 → 设计坐标
        const x = (clientX - rect.left) / this.scaleX;
        const y = (clientY - rect.top) / this.scaleY;
        this._handleTouch(x, y);
      };

      this.canvas.addEventListener('touchstart', handleInput, { passive: false });
      this.canvas.addEventListener('mousedown', handleInput);

      // 键盘输入
      document.addEventListener('keydown', (e) => {
        this.audio.resume();
        this._handleKey(e);
      });
    }

    // 注册场景
    this.scenes = {
      menu: new MenuScene(this),
      game: new GameScene(this),
      result: new ResultScene(this),
    };

    // 开始游戏循环
    this.switchScene('menu');
    this.lastTime = 0;
    this._boundLoop = this._loop.bind(this);
    this._boundLoop(0);
  }

  _onTouchStart(e) {
    this.audio.resume();
    const touch = e.touches[0];
    const x = touch.clientX / this.scaleX;
    const y = touch.clientY / this.scaleY;
    this._handleTouch(x, y);
  }

  _handleTouch(x, y) {
    if (!this.currentScene || !this.currentScene.onTouch) return;
    const action = this.currentScene.onTouch(x, y);
    if (!action) return;
    this.audio.playClick();
    if (action === 'start' || action === 'retry') {
      this.switchScene('game');
    } else if (action === 'menu') {
      this.switchScene('menu');
    }
  }

  _handleKey(e) {
    if (!this.currentScene) return;
    const key = e.key;

    // Enter 键：菜单开始 / 结果重试
    if (key === 'Enter') {
      if (this.currentScene instanceof MenuScene) {
        this.audio.playClick();
        this.switchScene('game');
        return;
      }
      if (this.currentScene instanceof ResultScene) {
        this.audio.playClick();
        this.switchScene('game');
        return;
      }
    }

    // Esc 键：返回菜单
    if (key === 'Escape') {
      if (this.currentScene instanceof GameScene || this.currentScene instanceof ResultScene) {
        this.audio.playClick();
        this.switchScene('menu');
        return;
      }
    }

    // 字母键：游戏场景输入
    if (this.currentScene instanceof GameScene && key.length === 1 && /^[a-zA-Z]$/.test(key)) {
      e.preventDefault();
      this.currentScene.handleKeyInput(key);
    }
  }

  switchScene(name, data) {
    this.currentScene = this.scenes[name];
    if (this.currentScene && this.currentScene.enter) {
      this.currentScene.enter(data);
    }
  }

  _loop(timestamp) {
    // 使用 rAF 时间戳，首帧 dt=0
    const dt = this.lastTime === 0 ? 0 : Math.min(timestamp - this.lastTime, 50);
    this.lastTime = timestamp;

    try {
      if (this.currentScene && this.currentScene.update) {
        this.currentScene.update(dt);
      }

      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr * this.scaleX, this.dpr * this.scaleY);
      ctx.clearRect(0, 0, Config.DESIGN_WIDTH, Config.DESIGN_HEIGHT);

      if (this.currentScene && this.currentScene.draw) {
        this.currentScene.draw(ctx, Config.DESIGN_WIDTH, Config.DESIGN_HEIGHT);
      }

      ctx.restore();
    } catch (e) {
      console.error('Game loop error:', e);
    }

    requestAnimationFrame(this._boundLoop);
  }
}

// 启动
new Game();
