'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, Loader2, Sparkles, CheckCircle2, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminPage() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<{ id: number; title: string; summary: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/blog/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '生成失败');
      }

      setResult(data.post);
    } catch (err) {
      setError(err instanceof Error ? err.message : '生成失败');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b bg-white/80 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-lg items-center gap-2">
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
          <div className="ml-2">
            <h1 className="text-xl font-bold text-gray-800">博客管理</h1>
            <p className="text-sm text-gray-500">AI 辅助创作</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-lg px-4 py-8">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-gray-800">
            AI 生成恋爱攻略文章
          </h2>
          <p className="mb-6 text-sm text-gray-500">
            点击按钮，AI 将根据随机主题自动生成一篇有趣的恋爱沟通技巧文章，并保存到数据库。
          </p>

          <Button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white hover:from-pink-600 hover:to-purple-600"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                正在生成...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                生成新文章
              </>
            )}
          </Button>

          {error && (
            <div className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {result && (
            <div className="mt-4 rounded-lg bg-green-50 p-4">
              <div className="mb-2 flex items-center gap-2 text-green-600">
                <CheckCircle2 className="h-5 w-5" />
                <span className="font-medium">文章生成成功！</span>
              </div>
              <div className="text-sm">
                <p className="font-medium text-gray-800">{result.title}</p>
                <p className="mt-1 text-gray-500">{result.summary}</p>
                <Link href={`/blog/${result.id}`} className="mt-2 inline-block">
                  <Button variant="outline" size="sm" className="mt-2 border-green-300 text-green-600 hover:bg-green-50">
                    查看文章
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* 提示 */}
        <div className="mt-6 rounded-2xl bg-purple-50 p-4">
          <p className="text-sm text-purple-600">
            <strong>提示：</strong>生成的文章会自动添加到博客列表中，用户可以立即查看。
          </p>
        </div>
      </div>
    </div>
  );
}
