'use client';

import Link from 'next/link';
import { ArrowLeft, Trophy, Crown, Medal, Loader2, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';

interface LoggedInUser {
  id: number;
  username: string;
}

interface LeaderboardEntry {
  rank: number;
  userId: number;
  username: string;
  bestScore: number;
  achievedAt: string;
}

// 获取排名图标
function getRankIcon(rank: number) {
  if (rank === 1) {
    return <Crown className="h-6 w-6 text-yellow-500" />;
  } else if (rank <= 3) {
    return <Medal className="h-6 w-6 text-gray-500" />;
  }
  return <span className="text-sm font-bold text-gray-500">{rank}</span>;
}

// 获取排名徽章背景
function getRankBgClass(rank: number) {
  if (rank === 1) return 'border-yellow-400 bg-yellow-50';
  if (rank === 2) return 'border-gray-300 bg-gray-50';
  if (rank === 3) return 'border-amber-500 bg-amber-50';
  return 'border-transparent';
}

// 获取排名标签
function getRankLabel(rank: number) {
  if (rank <= 3) return '榜上有名';
  return '继续加油';
}

// 格式化日期
function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${month}月${day}日`;
}

export default function LeaderboardPage() {
  const [user, setUser] = useState<LoggedInUser | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // 检查登录状态
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    // 获取排行榜数据
    fetch('/api/game/leaderboard')
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setLeaderboard(data.leaderboard);
        }
      })
      .catch((err) => {
        console.error('获取排行榜失败:', err);
        setError('获取排行榜失败');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-pink-50 to-white">
        <Loader2 className="h-8 w-8 animate-spin text-pink-400" />
      </div>
    );
  }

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
          <div className="ml-2 flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            <span className="font-bold text-gray-800">排行榜</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-lg px-4 py-6">
        {/* 提示信息 */}
        {leaderboard.length === 0 && !error && (
          <div className="mb-6 rounded-2xl bg-gradient-to-r from-pink-100 to-purple-100 p-6 text-center">
            <div className="mb-3 text-4xl">🏆</div>
            <h3 className="mb-2 font-bold text-gray-800">排行榜空无一人</h3>
            <p className="text-sm text-gray-500">
              还没有人上榜，快去完成游戏成为第一个吧！
            </p>
            <Link href="/" className="mt-4 inline-block">
              <Button size="sm" className="bg-pink-500 hover:bg-pink-600">
                开始游戏
              </Button>
            </Link>
          </div>
        )}

        {/* 排行榜列表 */}
        {leaderboard.length > 0 && (
          <div className="space-y-3">
            {leaderboard.map((entry) => {
              const isCurrentUser = user && user.id === entry.userId;
              
              return (
                <div
                  key={`${entry.rank}-${entry.userId}`}
                  className={`relative flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm transition-all hover:shadow-md ${
                    entry.rank <= 3 ? 'border-2' : 'border'
                  } ${getRankBgClass(entry.rank)} ${
                    isCurrentUser ? 'ring-2 ring-pink-400 ring-offset-2' : ''
                  }`}
                >
                  {/* 当前用户标识 */}
                  {isCurrentUser && (
                    <div className="absolute -right-1 -top-1 rounded-full bg-pink-500 px-2 py-0.5 text-xs text-white">
                      你
                    </div>
                  )}

                  {/* 排名 */}
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pink-100 to-purple-100">
                    {getRankIcon(entry.rank)}
                  </div>

                  {/* 用户信息 */}
                  <div className="flex flex-1 items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-pink-100 text-xl">
                      {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : '👤'}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{entry.username}</p>
                      <p className="text-xs text-gray-400">
                        {getRankLabel(entry.rank)} · {formatDate(entry.achievedAt)}
                      </p>
                    </div>
                  </div>

                  {/* 分数 */}
                  <div className="text-right">
                    <p className="text-lg font-bold text-pink-500">{entry.bestScore}</p>
                    <p className="text-xs text-gray-400">最高分</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 错误提示 */}
        {error && (
          <div className="rounded-2xl bg-red-50 p-6 text-center">
            <div className="mb-3 text-4xl">😢</div>
            <h3 className="mb-2 font-bold text-gray-800">加载失败</h3>
            <p className="text-sm text-gray-500">{error}</p>
          </div>
        )}

        {/* 底部提示 */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-400">
            展示你的最佳成绩！ 🔥
          </p>
          <Link href="/" className="mt-4 inline-block">
            <Button variant="outline" className="border-pink-300 text-pink-600 hover:bg-pink-50">
              开始游戏
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
