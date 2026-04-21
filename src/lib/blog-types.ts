// 博客文章类型
export interface BlogPost {
  id: string;
  title: string;
  summary: string;
  content: string;
  coverEmoji: string;
  readTime: number; // 阅读时间（分钟）
  publishedAt: string;
  tags: string[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'golden-30-minutes',
    title: '吵架之后的黄金 30 分钟',
    summary: '吵架后别急着认错或冷战，先给自己30分钟冷静时间。这30分钟该干嘛？',
    coverEmoji: '⏰',
    readTime: 4,
    publishedAt: '2024-01-15',
    tags: ['吵架', '沟通', '冷静'],
    content: '',
  },
  {
    id: 'you-are-right-sucks',
    title: '为什么「你说得对」是最烂的回复',
    summary: '你以为在认错，其实只是在敷衍。来聊聊那些让对方更生气的"认错方式"。',
    coverEmoji: '🙅',
    readTime: 3,
    publishedAt: '2024-01-12',
    tags: ['认错', '敷衍', '沟通'],
    content: '',
  },
  {
    id: 'correct-apology',
    title: '道歉的正确打开方式',
    summary: '同样是道歉，为什么有人越道歉越糟糕？道歉的正确姿势了解一下~',
    coverEmoji: '🙏',
    readTime: 5,
    publishedAt: '2024-01-10',
    tags: ['道歉', '技巧', '和好'],
    content: '',
  },
];
