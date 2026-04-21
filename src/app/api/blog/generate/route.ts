import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config } from 'coze-coding-dev-sdk';
import { createPost } from '@/lib/blog-db';

// 文章主题库
const ARTICLE_TOPICS = [
  '为什么男生总是不懂暗示',
  '冷战应该怎么破',
  '如何在吵架后和好',
  '对方的心里到底在想什么',
  '约会时尴尬的沉默怎么办',
  '为什么他/她总是不主动',
  '恋爱中的边界感怎么把握',
  '如何优雅地表达不满',
  '对方的前任是个雷吗',
  '要不要查对方的手机',
];

function generateTopicPrompt(topic: string): string {
  return `请为恋爱沟通主题博客生成一篇有趣的文章。

主题：${topic}

要求：
1. 风格轻松幽默，像跟闺蜜/兄弟聊天
2. 300-500字
3. 包含具体可操作的建议或有趣的洞察
4. 用第一人称"我"来写，有代入感
5. 适当使用emoji增加趣味性
6. 段落不超过4行
7. 文章结构：开场吸引眼球+核心观点/建议（3-4点）+结尾小总结或金句

请直接输出JSON格式，包含以下字段：
- title: 文章标题（简短有趣，10-20字）
- summary: 文章摘要（20-40字，吸引人点击）
- content: 文章正文（按上面的要求写）

请直接输出JSON，不要其他内容。`;
}

export async function POST(request: NextRequest) {
  try {
    const { topic } = await request.json();

    // 如果没有指定主题，随机选一个
    const selectedTopic = topic || ARTICLE_TOPICS[Math.floor(Math.random() * ARTICLE_TOPICS.length)];

    // 调用 LLM 生成文章
    const config = new Config();
    const client = new LLMClient(config, {});

    const prompt = generateTopicPrompt(selectedTopic);
    const messages = [{ role: 'user' as const, content: prompt }];

    let fullContent = '';
    const stream = client.stream(messages, {
      model: 'doubao-seed-2-0-pro-260215',
      temperature: 0.8,
    });

    for await (const chunk of stream) {
      if (chunk.content) {
        fullContent += chunk.content.toString();
      }
    }

    // 解析 JSON
    let articleData;
    try {
      // 尝试提取 JSON
      const jsonMatch = fullContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        articleData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('无法解析文章数据');
      }
    } catch (parseError) {
      console.error('JSON解析失败:', parseError, '原始内容:', fullContent);
      return NextResponse.json(
        { error: '文章生成格式错误' },
        { status: 500 }
      );
    }

    // 保存到数据库
    const post = await createPost({
      title: articleData.title,
      summary: articleData.summary,
      content: articleData.content,
    });

    return NextResponse.json({
      message: '文章生成成功',
      post: {
        id: post.id,
        title: post.title,
        summary: post.summary,
      },
    });
  } catch (error) {
    console.error('生成文章失败:', error);
    return NextResponse.json(
      { error: '生成文章失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}
