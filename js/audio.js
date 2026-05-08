/**
 * 音效管理器 - 使用 Web Audio API 生成简单音效
 */
export class AudioManager {
  constructor() {
    this.enabled = true;
    this.ctx = null;
    this._initCtx();
  }

  _initCtx() {
    try {
      if (typeof wx !== 'undefined' && wx.createWebAudioContext) {
        this.ctx = wx.createWebAudioContext();
      } else if (typeof AudioContext !== 'undefined') {
        this.ctx = new AudioContext();
      } else if (typeof webkitAudioContext !== 'undefined') {
        this.ctx = new webkitAudioContext();
      }
    } catch (e) {
      this.ctx = null;
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  _playTone(freq, duration, type = 'sine', volume = 0.3) {
    if (!this.enabled || !this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(volume, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(this.ctx.currentTime);
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) { /* ignore */ }
  }

  // 正确输入音效
  playCorrect() {
    this._playTone(523, 0.15, 'sine', 0.3);
    setTimeout(() => this._playTone(659, 0.15, 'sine', 0.3), 80);
    setTimeout(() => this._playTone(784, 0.2, 'sine', 0.25), 160);
  }

  // 错误输入音效
  playWrong() {
    this._playTone(200, 0.3, 'square', 0.15);
  }

  // 跳跃音效
  playJump() {
    this._playTone(400, 0.1, 'sine', 0.2);
    setTimeout(() => this._playTone(600, 0.1, 'sine', 0.2), 50);
  }

  // 连击音效
  playCombo() {
    this._playTone(880, 0.1, 'sine', 0.25);
    setTimeout(() => this._playTone(1100, 0.1, 'sine', 0.2), 60);
    setTimeout(() => this._playTone(1320, 0.15, 'sine', 0.2), 120);
  }

  // 过关音效
  playLevelUp() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => {
      setTimeout(() => this._playTone(f, 0.2, 'sine', 0.3), i * 120);
    });
  }

  // 失败音效
  playFail() {
    this._playTone(300, 0.3, 'sawtooth', 0.15);
    setTimeout(() => this._playTone(200, 0.5, 'sawtooth', 0.1), 200);
  }

  // 按钮点击
  playClick() {
    this._playTone(800, 0.08, 'sine', 0.15);
  }

  // 倒计时警告
  playWarning() {
    this._playTone(440, 0.1, 'square', 0.12);
  }

  // TTS 语音朗读单词
  speakWord(word) {
    if (!word) return;
    try {
      if (typeof wx !== 'undefined' && wx.createInnerAudioContext) {
        // 微信环境暂不支持 TTS，跳过
        return;
      }
      if (typeof speechSynthesis !== 'undefined') {
        const utter = new SpeechSynthesisUtterance(word);
        utter.lang = 'en-US';
        utter.rate = 0.85;
        utter.pitch = 1.1;
        utter.volume = 1;
        // 尝试选英文语音
        const voices = speechSynthesis.getVoices();
        const enVoice = voices.find(v => v.lang.startsWith('en'));
        if (enVoice) utter.voice = enVoice;
        speechSynthesis.cancel();
        speechSynthesis.speak(utter);
      }
    } catch (e) { /* ignore */ }
  }
}
