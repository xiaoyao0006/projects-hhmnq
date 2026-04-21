import { getSupabaseClient } from '@/storage/database/supabase-client';

// 博客文章类型
export interface BlogPost {
  id: number;
  title: string;
  summary: string;
  content: string;
  created_at: string;
}

// 博客文章元数据（列表页用）
export interface BlogPostMeta {
  id: number;
  title: string;
  summary: string;
  created_at: string;
  cover_emoji: string;
  read_time: number;
  published_at: string;
  tags: string[];
}

// 默认元数据
const POST_METAS: Record<number, Omit<BlogPostMeta, 'id' | 'title' | 'summary' | 'created_at'>> = {
  1: {
    cover_emoji: '⏰',
    read_time: 4,
    published_at: '2024-01-15',
    tags: ['吵架', '沟通', '冷静'],
  },
  2: {
    cover_emoji: '🙅',
    read_time: 3,
    published_at: '2024-01-12',
    tags: ['认错', '敷衍', '沟通'],
  },
  3: {
    cover_emoji: '🙏',
    read_time: 5,
    published_at: '2024-01-10',
    tags: ['道歉', '技巧', '和好'],
  },
};

/**
 * 获取所有文章元数据（不含正文，用于列表页）
 */
export async function getAllPostsMeta(): Promise<BlogPostMeta[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('blog_posts')
    .select('id, title, summary, created_at')
    .order('created_at', { ascending: false });

  if (error) throw new Error(`查询文章列表失败: ${error.message}`);

  // 合并元数据
  return (data || []).map((post) => ({
    ...post,
    ...(POST_METAS[post.id] || {
      cover_emoji: '📝',
      read_time: 3,
      published_at: post.created_at?.split('T')[0] || '',
      tags: ['恋爱'],
    }),
  }));
}

/**
 * 获取文章详情
 */
export async function getPostById(id: number): Promise<BlogPost | null> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('blog_posts')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw new Error(`查询文章失败: ${error.message}`);

  if (!data) return null;

  return {
    ...data,
    ...(POST_METAS[data.id] || {}),
  } as BlogPost;
}

/**
 * 创建文章
 */
export async function createPost(post: {
  title: string;
  summary: string;
  content: string;
}): Promise<BlogPost> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('blog_posts')
    .insert(post)
    .select()
    .single();

  if (error) throw new Error(`创建文章失败: ${error.message}`);

  return data as BlogPost;
}

/**
 * 获取文章总数
 */
export async function getPostCount(): Promise<number> {
  const client = getSupabaseClient();
  const { count, error } = await client
    .from('blog_posts')
    .select('*', { count: 'exact', head: true });

  if (error) throw new Error(`统计文章数量失败: ${error.message}`);

  return count || 0;
}
