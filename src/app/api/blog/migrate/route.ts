import { NextResponse } from 'next/server';
import { LLMClient, Config } from 'coze-coding-dev-sdk';
import { createPost, getPostCount } from '@/lib/blog-db';

// 文章生成prompt
const POST_PROMPTS = [
  {
    title: '吵架之后的黄金 30 分钟',
    summary: '吵架后别急着认错或冷战，先给自己30分钟冷静时间。这30分钟该干嘛？',
    prompt: `请为博客文章《吵架之后的黄金30分钟》生成正文内容。

要求：
1. 风格轻松幽默，像跟闺蜜/兄弟聊天
2. 300-500字
3. 包含具体可操作的建议
4. 用第一人称"我"来写
5. 适当使用emoji增加趣味性
6. 段落不超过4行
7. 文章结构：开场+3-4个建议+结尾小总结

开场要吸引人，比如从某个生活场景切入。

请直接输出文章正文，不要标题，不要摘要，不要格式标记。`,
  },
  {
    title: '为什么「你说得对」是最烂的回复',
    summary: '你以为在认错，其实只是在敷衍。来聊聊那些让对方更生气的"认错方式"。',
    prompt: `请为博客文章《为什么「你说得对」是最烂的回复》生成正文内容。

要求：
1. 风格轻松幽默，像跟闺蜜/兄弟聊天
2. 300-500字
3. 分析为什么"你说得对"这种回复很敷衍
4. 给出真正有效的替代方案
5. 用第一人称"我"来写
6. 适当使用emoji
7. 段落不超过4行
8. 文章结构：开场引出问题+分析原因+正确做法+结尾

请直接输出文章正文，不要标题，不要摘要，不要格式标记。`,
  },
  {
    title: '道歉的正确打开方式',
    summary: '同样是道歉，为什么有人越道歉越糟糕？道歉的正确姿势了解一下~',
    prompt: `请为博客文章《道歉的正确打开方式》生成正文内容。

要求：
1. 风格轻松幽默，像跟闺蜜/兄弟聊天
2. 300-500字
3. 包含道歉的具体步骤或公式
4. 举1-2个生活中的例子
5. 用第一人称"我"来写
6. 适当使用emoji
7. 段落不超过4行
8. 文章结构：开场+道歉公式/步骤+例子+结尾鼓励

请直接输出文章正文，不要标题，不要摘要，不要格式标记。`,
  },
];

// 生成文章内容
async function generatePostContent(prompt: string): Promise<string> {
  const config = new Config();
  const client = new LLMClient(config, {});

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

  return fullContent.trim();
}

// 迁移所有文章到数据库
export async function POST() {
  try {
    // 检查是否已有文章
    const count = await getPostCount();
    if (count > 0) {
      return NextResponse.json({
        message: '文章已存在，跳过迁移',
        count,
      });
    }

    // 逐个生成并插入文章
    const results = [];
    for (const post of POST_PROMPTS) {
      console.log(`生成文章: ${post.title}`);
      const content = await generatePostContent(post.prompt);
      
      const created = await createPost({
        title: post.title,
        summary: post.summary,
        content,
      });
      
      results.push({
        id: created.id,
        title: created.title,
      });
      
      console.log(`文章创建成功: ${created.title}`);
    }

    return NextResponse.json({
      message: '文章迁移成功',
      posts: results,
    });
  } catch (error) {
    console.error('迁移失败:', error);
    return NextResponse.json(
      { error: '迁移失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}
