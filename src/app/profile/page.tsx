'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, User, LogOut, Trophy, TrendingUp, Target, Clock, Loader2, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LoggedInUser {
  id: number;
  username: string;
}

interface GameRecord {
  id: number;
  user_id: number;
  scenario: string;
  final_score: number;
  result: 'win' | 'lose';
  played_at: string;
}

interface GameStats {
  totalGames: number;
  wins: number;
  losses: number;
  avgScore: number;
  bestScore: number;
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<LoggedInUser | null>(null);
  const [records, setRecords] = useState<GameRecord[]>([]);
  const [stats, setStats] = useState<GameStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 检查登录状态
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      
      // 获取游戏记录
      fetch(`/api/game/record?userId=${parsedUser.id}`)
        .then((res) => res.json())
        .then((data) => {
          setRecords(data.records || []);
          setStats(data.stats || null);
        })
        .catch(console.error)
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/');
  };

  // 未登录
  if (!isLoading && !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-pink-50 to-white">
        <div className="text-center">
          <div className="mb-4 flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-pink-100">
              <User className="h-10 w-10 text-pink-500" />
            </div>
          </div>
          <h2 className="mb-2 text-xl font-bold text-gray-800">请先登录</h2>
          <p className="mb-6 text-gray-500">登录后可查看您的游戏记录</p>
          <div className="flex justify-center gap-3">
            <Link href="/auth/login">
              <Button className="bg-pink-500 hover:bg-pink-600">登录</Button>
            </Link>
            <Link href="/auth/register">
              <Button variant="outline">注册</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 加载中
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
        <div className="mx-auto flex max-w-lg items-center justify-between">
          <div className="flex items-center gap-1">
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
          </div>
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-pink-500" />
            <span className="font-bold text-gray-800">个人中心</span>
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout} title="退出登录">
            <LogOut className="h-5 w-5 text-gray-500" />
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-lg px-4 py-6">
        {/* 用户信息 */}
        <div className="mb-6 flex items-center gap-4 rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-pink-100 to-purple-100 text-3xl">
            👤
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">{user?.username}</h2>
            <p className="text-sm text-gray-500">哄哄模拟器玩家</p>
          </div>
        </div>

        {/* 游戏统计 */}
        {stats && (
          <div className="mb-6 grid grid-cols-4 gap-3">
            <div className="rounded-xl bg-white p-4 text-center shadow-sm">
              <div className="mb-1 flex justify-center">
                <Trophy className="h-6 w-6 text-yellow-500" />
              </div>
              <p className="text-2xl font-bold text-gray-800">{stats.totalGames}</p>
              <p className="text-xs text-gray-500">总场次</p>
            </div>
            <div className="rounded-xl bg-white p-4 text-center shadow-sm">
              <div className="mb-1 flex justify-center">
                <TrendingUp className="h-6 w-6 text-green-500" />
              </div>
              <p className="text-2xl font-bold text-green-500">{stats.wins}</p>
              <p className="text-xs text-gray-500">胜利</p>
            </div>
            <div className="rounded-xl bg-white p-4 text-center shadow-sm">
              <div className="mb-1 flex justify-center">
                <Target className="h-6 w-6 text-red-400" />
              </div>
              <p className="text-2xl font-bold text-red-400">{stats.losses}</p>
              <p className="text-xs text-gray-500">失败</p>
            </div>
            <div className="rounded-xl bg-white p-4 text-center shadow-sm">
              <div className="mb-1 flex justify-center">
                <span className="text-2xl">🏆</span>
              </div>
              <p className="text-2xl font-bold text-pink-500">{stats.bestScore}</p>
              <p className="text-xs text-gray-500">最高分</p>
            </div>
          </div>
        )}

        {/* 游戏记录列表 */}
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-bold text-gray-800">历史记录</h3>
          {records.length > 0 && (
            <span className="text-sm text-gray-400">{records.length} 条记录</span>
          )}
        </div>

        {records.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
            <div className="mb-3 text-5xl">🎮</div>
            <p className="text-gray-500">还没有游戏记录</p>
            <p className="mt-1 text-sm text-gray-400">开始游戏，创造你的第一条记录吧！</p>
            <Link href="/" className="mt-4 inline-block">
              <Button className="bg-pink-500 hover:bg-pink-600">开始游戏</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {records.map((record) => (
              <div
                key={record.id}
                className={`rounded-xl bg-white p-4 shadow-sm transition-all hover:shadow-md ${
                  record.result === 'win' ? 'border-l-4 border-green-500' : 'border-l-4 border-red-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-800">{record.scenario}</p>
                    <div className="mt-1 flex items-center gap-2 text-sm text-gray-400">
                      <Clock className="h-3 w-3" />
                      <span>{new Date(record.played_at).toLocaleDateString('zh-CN')}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-bold ${record.result === 'win' ? 'text-green-500' : 'text-red-400'}`}>
                      {record.final_score}
                    </p>
                    <p className={`text-xs ${record.result === 'win' ? 'text-green-400' : 'text-red-300'}`}>
                      {record.result === 'win' ? '通关' : '失败'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 底部操作 */}
        <div className="mt-8">
          <Link href="/" className="block">
            <Button variant="outline" className="w-full border-pink-300 text-pink-600 hover:bg-pink-50">
              继续游戏
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
