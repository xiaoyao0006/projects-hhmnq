import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { SCENES, GAME_CONFIG, type Option, type LLMGameResponse } from '@/lib/game-types';

// 性别对应的称呼
const GENDER_MAP = {
  girlfriend: { name: '女朋友', pronoun: '她', interest: '你' },
  boyfriend: { name: '男朋友', pronoun: '他', interest: '你' },
};

// 场景描述
const SCENE_MAP: Record<string, string> = {
  forgot_anniversary: '今天是用户和女朋友/男朋友在一起三周年，用户完全忘了这个纪念日。',
  no_reply_all_night: '用户昨晚打游戏到凌晨三点，女朋友/男朋友发了十几条消息用户都没回。',
  found_flirty_chat: '女朋友/男朋友发现用户和某个异性朋友有暧昧聊天记录。',
  lost_cat: '用户帮女朋友/男朋友照顾猫的时候，猫跑丢了。',
  embarrassing_public: '用户在朋友聚会上开了一个过分让女朋友/男朋友没面子的玩笑。',
};

// 获取情绪描述
function getEmotionDescription(affection: number, round: number): string {
  if (affection <= -50) return '非常生气，可能会说分手';
  if (affection <= 0) return '非常生气，冷漠或者激烈质问';
  if (affection <= 30) return '还在生气，但愿意听用户说几句';
  if (affection <= 60) return '开始软化，嘴上生气但语气缓和';
  if (affection <= 80) return '快被哄好了，可能会撒娇或小声说"哼"';
  return '已经被哄好了，但还是要用户保证不再犯';
}

// 生成prompt
function generatePrompt(
  gender: 'girlfriend' | 'boyfriend',
  sceneId: string,
  affection: number,
  round: number,
  conversationHistory: Array<{ role: string; content: string }>,
  lastUserChoice?: string
): string {
  const genderInfo = GENDER_MAP[gender];
  const sceneDesc = SCENE_MAP[sceneId] || SCENE_MAP.embarrassing_public;
  const emotion = getEmotionDescription(affection, round);
  const pronoun = genderInfo.pronoun;

  let historyContext = '';
  if (conversationHistory.length > 0) {
    historyContext = '\n\n对话历史：\n' + conversationHistory
      .map(m => `${m.role === 'ai' ? genderInfo.name : '用户'}说：${m.content}`)
      .join('\n');
    if (lastUserChoice) {
      historyContext += `\n用户选择了：${lastUserChoice}`;
    }
  }

  return `你是${genderInfo.name}的AI角色，正在模拟和用户的一场吵架后被哄的对话。

## 角色设定
- 你是${genderInfo.name}，${pronoun}现在正在生气
- 当前好感度：${affection}/100
- 当前轮次：${round}/10
- ${pronoun}的情绪状态：${emotion}
- 语气要符合当前情绪，但不要过于刻薄，要有一点点可爱感
- 对话要用口语化的中文，不要太正式

## 场景背景
${sceneDesc}
${round === 1 ? '这是对话的开始，你要说出第一句话来表达生气。' : '继续对话，你的回复要和前面的对话保持连贯。'}

## 输出要求（JSON格式）
{
  "aiMessage": "你说的话（20-60字，要符合当前情绪和场景）",
  "options": [
    {"id": "opt1", "content": "加分选项1：真诚道歉或具体弥补方案", "isPositive": true, "affectionChange": 15},
    {"id": "opt2", "content": "加分选项2：提起共同美好回忆", "isPositive": true, "affectionChange": 12},
    {"id": "opt3", "content": "减分选项1：敷衍或找借口", "isPositive": false, "affectionChange": -8},
    {"id": "opt4", "content": "减分选项2：转移话题", "isPositive": false, "affectionChange": -12},
    {"id": "opt5", "content": "搞笑选项1：离谱但好笑的回应", "isPositive": false, "affectionChange": -18},
    {"id": "opt6", "content": "搞笑选项2：更离谱的回应", "isPositive": false, "affectionChange": -25}
  ],
  "newAffection": 新的好感度数值,
  "isGameOver": 是否游戏结束,
  "isWin": 是否用户获胜,
  "endingMessage": "如果游戏结束，说一句结束语（成功说甜蜜的话，失败说绝情但有点可爱的话）"
}

## 好感度规则
- 初始值：${GAME_CONFIG.INITIAL_AFFECTION}分
- 胜利条件：10轮内好感度 >= ${GAME_CONFIG.WIN_AFFECTION}
- 失败条件：好感度降到 ${GAME_CONFIG.MIN_AFFECTION} 以下，或10轮用完好感度仍 < ${GAME_CONFIG.WIN_AFFECTION}
- 加分选项：+5到+20（真诚道歉、具体方案、甜蜜回忆）
- 减分选项：-5到-30（敷衍、转移话题、奇葩搞笑选项）

## 选项设计要求
- 6个选项，2个加分，4个减分
- 加分选项要真诚、可执行、有诚意
- 减分选项中1-2个是普通减分（敷衍、找借口），2-3个是搞笑选项（离谱到好笑）
- 搞笑选项例子：
  - "要不我给你跳一段舞？"
  - "我错了，但你也有错啊你不应该生气"
  - "我请你吃疯狂星期四行不行？"
  - "要不我们一起来吐槽？"
  - "（发送一张狗狗认错的表情包）"
  - "我错了，下次还敢（不是）"
- 选项顺序要随机，不要把加分项放在一起
- 选项要口语化，不要太正式${historyContext}

请只输出JSON，不要输出其他内容。`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { gender, sceneId, affection, round, conversationHistory, lastUserChoice } = body;

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    const prompt = generatePrompt(gender, sceneId, affection, round, conversationHistory, lastUserChoice);

    const messages = [
      {
        role: 'user' as const,
        content: prompt,
      },
    ];

    // 使用流式输出
    const stream = client.stream(messages, {
      model: 'doubao-seed-2-0-pro-260215',
      temperature: 0.8,
    });

    let fullContent = '';
    for await (const chunk of stream) {
      if (chunk.content) {
        fullContent += chunk.content.toString();
      }
    }

    // 解析JSON响应
    // 尝试提取JSON
    let jsonStr = fullContent.trim();
    // 移除可能的markdown代码块
    if (jsonStr.startsWith('```json')) {
      jsonStr = jsonStr.slice(7);
    } else if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.slice(3);
    }
    if (jsonStr.endsWith('```')) {
      jsonStr = jsonStr.slice(0, -3);
    }
    jsonStr = jsonStr.trim();

    const response = JSON.parse(jsonStr) as LLMGameResponse;

    return NextResponse.json(response);
  } catch (error) {
    console.error('LLM API Error:', error);
    return NextResponse.json(
      { error: '对话生成失败，请重试' },
      { status: 500 }
    );
  }
}
