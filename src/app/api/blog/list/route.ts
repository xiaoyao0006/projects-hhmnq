import { NextResponse } from 'next/server';
import { getAllPostsMeta } from '@/lib/blog-db';

export async function GET() {
  try {
    const posts = await getAllPostsMeta();
    return NextResponse.json({ posts });
  } catch (error) {
    console.error('获取文章列表失败:', error);
    return NextResponse.json(
      { error: '获取文章列表失败', details: error instanceof Error ? error.message : '未知错误' },
      { status: 500 }
    );
  }
}
