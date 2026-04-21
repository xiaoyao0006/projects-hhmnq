'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Clock, Calendar, Share2, Heart, Loader2, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { BlogPost } from '@/lib/blog-db';

export default function BlogDetailPage() {
  const params = useParams();
  const postId = parseInt(params.id as string, 10);
  const [post, setPost] = useState<BlogPost | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    if (!isNaN(postId)) {
      setIsLoading(true);
      fetch(`/api/blog/${postId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.post) {
            setPost(data.post);
          }
          setIsLoading(false);
        })
        .catch(() => {
          setIsLoading(false);
        });
    }
  }, [postId]);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: post?.title,
          text: post?.summary,
          url: window.location.href,
        });
      } catch {
        // 用户取消
      }
    } else {
      await navigator.clipboard.writeText(window.location.href);
      alert('链接已复制！');
    }
  };

  if (isNaN(postId)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-pink-50 to-white">
        <div className="text-center">
          <p className="mb-4 text-gray-500">文章不存在</p>
          <Link href="/blog">
            <Button>返回攻略列表</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-pink-50 to-white">
        <Loader2 className="h-8 w-8 animate-spin text-pink-400" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-pink-50 to-white">
        <div className="text-center">
          <p className="mb-4 text-gray-500">文章不存在</p>
          <Link href="/blog">
            <Button>返回攻略列表</Button>
          </Link>
        </div>
      </div>
    );
  }

  const tags = (post as unknown as { tags?: string[] }).tags || [];
  const coverEmoji = (post as unknown as { cover_emoji?: string }).cover_emoji || '📝';
  const readTime = (post as unknown as { read_time?: number }).read_time || 3;
  const publishedAt = (post as unknown as { published_at?: string }).published_at?.split('T')[0] || '';

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b bg-white/80 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <div className="flex items-center gap-1">
            <Link href="/blog">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/">
              <Button variant="ghost" size="icon">
                <Home className="h-5 w-5" />
              </Button>
            </Link>
          </div>
          <button
            onClick={handleShare}
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-gray-100"
          >
            <Share2 className="h-5 w-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* 文章内容 */}
      <article className="mx-auto max-w-2xl px-4 py-6">
        {/* 封面 */}
        <div className="mb-6 flex justify-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-100 to-purple-100 text-5xl shadow-lg">
            {coverEmoji}
          </div>
        </div>

        {/* 标题 */}
        <h1 className="mb-4 text-center text-2xl font-bold text-gray-800">
          {post.title}
        </h1>

        {/* 标签和信息 */}
        <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-pink-100 px-3 py-1 text-sm text-pink-600"
            >
              {tag}
            </span>
          ))}
          <span className="text-sm text-gray-400">|</span>
          <div className="flex items-center gap-1 text-sm text-gray-400">
            <Calendar className="h-4 w-4" />
            <span>{publishedAt}</span>
          </div>
          <div className="flex items-center gap-1 text-sm text-gray-400">
            <Clock className="h-4 w-4" />
            <span>{readTime} 分钟阅读</span>
          </div>
        </div>

        {/* 分隔线 */}
        <div className="mb-6 flex items-center justify-center gap-2">
          <div className="h-px w-12 bg-pink-200"></div>
          <span className="text-pink-300">💕</span>
          <div className="h-px w-12 bg-pink-200"></div>
        </div>

        {/* 正文内容 */}
        <div className="prose prose-pink max-w-none">
          {post.content.split('\n').map((paragraph, index) => (
            paragraph.trim() && (
              <p key={index} className="mb-4 leading-relaxed text-gray-700">
                {paragraph}
              </p>
            )
          ))}
        </div>

        {/* 点赞 */}
        <div className="mt-8 flex flex-col items-center gap-4">
          <button
            onClick={() => setLiked(!liked)}
            className={`flex items-center gap-2 rounded-full px-6 py-3 transition-all ${
              liked
                ? 'bg-pink-500 text-white'
                : 'bg-pink-100 text-pink-500 hover:bg-pink-200'
            }`}
          >
            <Heart className={`h-5 w-5 ${liked ? 'fill-current' : ''}`} />
            <span>{liked ? '已收藏' : '收藏文章'}</span>
          </button>

          <p className="text-sm text-gray-400">
            觉得有用？分享给需要的朋友吧 👇
          </p>
        </div>

        {/* 返回按钮 */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/blog" className="flex-1">
            <Button variant="outline" className="w-full border-pink-300 text-pink-600 hover:bg-pink-50">
              查看更多攻略
            </Button>
          </Link>
          <Link href="/" className="flex-1">
            <Button className="w-full bg-pink-500 hover:bg-pink-600">
              去玩游戏
            </Button>
          </Link>
        </div>
      </article>

      {/* 底部留白 */}
      <div className="h-20"></div>
    </div>
  );
}
