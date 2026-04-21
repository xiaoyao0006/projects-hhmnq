'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Clock, Calendar, Loader2, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { BlogPostMeta } from '@/lib/blog-db';

export default function BlogListPage() {
  const [posts, setPosts] = useState<BlogPostMeta[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('/api/blog/list')
      .then((res) => res.json())
      .then((data) => {
        if (data.posts) {
          setPosts(data.posts);
        }
        setIsLoading(false);
      })
      .catch(() => {
        setIsLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b bg-white/80 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-lg items-center gap-2">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <Link href="/">
            <Button variant="ghost" size="icon">
              <Home className="h-5 w-5" />
            </Button>
          </Link>
          <div className="ml-2">
            <h1 className="text-xl font-bold text-gray-800">恋爱攻略</h1>
            <p className="text-sm text-gray-500">吵架不慌，有招可循</p>
          </div>
        </div>
      </div>

      {/* 文章列表 */}
      <div className="mx-auto max-w-lg px-4 py-6">
        <div className="mb-6 text-center">
          <p className="text-gray-500">
            玩累了？来看看这些恋爱小技巧，助你感情升温💕
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-pink-400" />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            暂无文章，敬请期待...
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {posts.map((post) => (
              <Link key={post.id} href={`/blog/${post.id}`}>
                <article className="group cursor-pointer overflow-hidden rounded-2xl bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md">
                  <div className="mb-3 flex items-start gap-4">
                    {/* 封面emoji */}
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-pink-100 to-purple-100 text-3xl transition-transform group-hover:scale-110">
                      {post.cover_emoji}
                    </div>
                    <div className="flex-1">
                      {/* 标签 */}
                      <div className="mb-1 flex flex-wrap gap-1">
                        {post.tags?.slice(0, 2).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-pink-100 px-2 py-0.5 text-xs text-pink-600"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      {/* 标题 */}
                      <h2 className="mb-1 font-bold text-gray-800 group-hover:text-pink-600">
                        {post.title}
                      </h2>
                      {/* 摘要 */}
                      <p className="line-clamp-2 text-sm text-gray-500">
                        {post.summary}
                      </p>
                    </div>
                  </div>

                  {/* 底部信息 */}
                  <div className="flex items-center gap-4 text-xs text-gray-400">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      <span>{post.published_at}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{post.read_time} 分钟阅读</span>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        )}

        {/* 底部提示 */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-400">
            更多攻略陆续更新中...
          </p>
          <Link href="/" className="mt-4 inline-block">
            <Button variant="outline" className="border-pink-300 text-pink-600 hover:bg-pink-50">
              继续游戏
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
