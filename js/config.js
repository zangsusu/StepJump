/**
 * 游戏全局配置 - 优化版
 */
export const Config = {
  // 画布尺寸（逻辑像素，会自动适配）
  DESIGN_WIDTH: 375,
  DESIGN_HEIGHT: 667,

  // 颜色（深色主题）
  COLORS: {
    bg: '#0F0C29',
    sky: '#1A1A3E',
    ground: '#2D2566',
    stair: '#6C5CE7',
    stairSide: '#5A4BD1',
    stairTop: '#A29BFE',
    player: '#FFFFFF',
    playerOutline: '#E0D0D0',
    letter: '#FFFFFF',
    letterBg: '#6C5CE7',
    letterActive: '#FF9F43',
    text: '#FFFFFF',
    textLight: 'rgba(255,255,255,0.6)',
    accent: '#E17055',
    success: '#00B894',
    combo: '#FF9F43',
    timer: '#E17055',
    white: '#FFFFFF',
    shadow: 'rgba(0,0,0,0.3)',
    overlay: 'rgba(15,12,41,0.7)',
    btnPrimary: '#6C5CE7',
    btnPrimaryShadow: '#5A4BD1',
    btnDanger: '#E17055',
    btnDangerShadow: '#C0613B',
  },

  // 玩家
  PLAYER: {
    width: 40,
    height: 50,
    jumpDuration: 350,   // 跳跃动画时长 ms
  },

  // 台阶
  STAIR: {
    width: 65,
    height: 18,
    depth: 10,
  },

  // 字母按钮
  LETTER: {
    size: 48,
    radius: 24,
    padding: 8,
    cols: 4,
  },

  // 关卡配置
  LEVELS: [
    // 关卡1: 入门 (短单词, 宽裕时间)
    { targetSteps: 10,  timeLimit: 40, letterCount: 4, spawnInterval: 3000, speed: 1.0, penalty: 1.5 },
    // 关卡2
    { targetSteps: 15,  timeLimit: 38, letterCount: 4, spawnInterval: 2500, speed: 1.2, penalty: 1.5 },
    // 关卡3
    { targetSteps: 20,  timeLimit: 36, letterCount: 5, spawnInterval: 2200, speed: 1.4, penalty: 2.0 },
    // 关卡4 (中等单词)
    { targetSteps: 25,  timeLimit: 35, letterCount: 5, spawnInterval: 2000, speed: 1.6, penalty: 2.0 },
    // 关卡5
    { targetSteps: 30,  timeLimit: 35, letterCount: 6, spawnInterval: 1800, speed: 1.8, penalty: 2.5 },
    // 关卡6
    { targetSteps: 35,  timeLimit: 33, letterCount: 6, spawnInterval: 1600, speed: 2.0, penalty: 2.5 },
    // 关卡7 (长单词)
    { targetSteps: 40,  timeLimit: 32, letterCount: 6, spawnInterval: 1400, speed: 2.2, penalty: 3.0 },
    // 关卡8
    { targetSteps: 45,  timeLimit: 30, letterCount: 7, spawnInterval: 1200, speed: 2.4, penalty: 3.0 },
    // 关卡9
    { targetSteps: 50,  timeLimit: 28, letterCount: 7, spawnInterval: 1000, speed: 2.6, penalty: 3.5 },
    // 关卡10: 终极挑战
    { targetSteps: 60,  timeLimit: 25, letterCount: 8, spawnInterval: 800,  speed: 3.0, penalty: 4.0 },
  ],

  // 连击
  COMBO: {
    thresholds: [3, 6, 10, 15, 20],  // 连击阈值
    multipliers: [1, 1.5, 2, 2.5, 3], // 对应倍率
  },

  // 物理
  GRAVITY: 0.5,
};
