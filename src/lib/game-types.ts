// 性别类型
export type Gender = 'girlfriend' | 'boyfriend';

// 场景配置
export interface Scene {
  id: string;
  title: string;
  description: string;
  emoji: string;
}

export const SCENES: Scene[] = [
  {
    id: 'forgot_anniversary',
    title: '忘记纪念日',
    description: '今天是你们在一起三周年，你完全忘了',
    emoji: '💔',
  },
  {
    id: 'no_reply_all_night',
    title: '深夜不回消息',
    description: '你昨晚打游戏到凌晨三点，对方发了十几条消息你都没回',
    emoji: '📱',
  },
  {
    id: 'found_flirty_chat',
    title: '被发现和异性聊天',
    description: '对方看到你和异性朋友的暧昧聊天记录',
    emoji: '😰',
  },
  {
    id: 'lost_cat',
    title: '把对方的猫弄丢了',
    description: '你帮对方照顾猫的时候，猫跑丢了',
    emoji: '🐱',
  },
  {
    id: 'embarrassed_in_public',
    title: '当众让对方没面子',
    description: '你在朋友聚会上开了一个过分的玩笑',
    emoji: '😬',
  },
];

// 声音配置
export interface VoiceOption {
  id: string;
  name: string;
  description: string;
  speaker: string;
  emoji: string;
}

export const VOICE_OPTIONS: VoiceOption[] = [
  {
    id: 'gentle_female',
    name: '温柔女声',
    description: '软萌温柔，适合甜系男友',
    speaker: 'zh_female_xiaohe_uranus_bigtts',
    emoji: '🌸',
  },
  {
    id: 'domineering_female',
    name: '霸道御姐',
    description: '御姐范儿，气场全开',
    speaker: 'zh_female_vv_uranus_bigtts',
    emoji: '👑',
  },
  {
    id: 'cute_female',
    name: '可爱软妹',
    description: '软萌可爱，让人想保护',
    speaker: 'saturn_zh_female_keainvsheng_tob',
    emoji: '🍰',
  },
  {
    id: 'deep_male',
    name: '低沉男声',
    description: '磁性低音，魅力十足',
    speaker: 'zh_male_m191_uranus_bigtts',
    emoji: '🎩',
  },
  {
    id: 'gentle_male',
    name: '温柔男声',
    description: '暖男音，让人安心',
    speaker: 'zh_male_taocheng_uranus_bigtts',
    emoji: '☀️',
  },
];

// 游戏状态
export interface GameState {
  gender: Gender;
  sceneId: string;
  voiceId: string;
  currentRound: number;
  maxRounds: number;
  affection: number; // 好感度：20 ~ 100, -50 以下失败
  isGameOver: boolean;
  isWin: boolean;
}

// 对话消息
export interface Message {
  id: string;
  role: 'ai' | 'user';
  content: string;
  timestamp: number;
}

// 选项
export interface Option {
  id: string;
  content: string;
  isPositive: boolean;
  affectionChange?: number; // 不暴露给用户
}

// LLM 响应格式
export interface LLMGameResponse {
  aiMessage: string;
  options: Option[];
  newAffection: number;
  isGameOver: boolean;
  isWin: boolean;
  endingMessage?: string;
}

// 游戏常量
export const GAME_CONFIG = {
  INITIAL_AFFECTION: 20,
  MAX_AFFECTION: 100,
  MIN_AFFECTION: -50,
  WIN_AFFECTION: 80,
  MAX_ROUNDS: 10,
};
