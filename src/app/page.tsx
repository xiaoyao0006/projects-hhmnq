'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, BookOpen, User, LogOut, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGame } from '@/hooks/use-game';
import { type Gender } from '@/lib/game-types';

interface LoggedInUser {
  id: number;
  username: string;
}

export default function HomePage() {
  const router = useRouter();
  const { state, setGender } = useGame();
  const [user, setUser] = useState<LoggedInUser | null>(null);

  useEffect(() => {
    // 检查登录状态
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleSelectGender = (gender: Gender) => {
    setGender(gender);
    router.push('/setup/scene');
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-pink-50 to-white p-4">
      {/* User info bar */}
      <div className="absolute top-4 right-4 flex items-center gap-2">
        {user ? (
          <>
            <Link href="/profile">
              <div className="flex items-center gap-2 rounded-full bg-pink-100 px-4 py-2 cursor-pointer hover:bg-pink-200 transition-colors">
                <User className="h-4 w-4 text-pink-500" />
                <span className="text-sm font-medium text-pink-600">{user.username}</span>
              </div>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              className="rounded-full"
              title="退出登录"
            >
              <LogOut className="h-4 w-4 text-gray-500" />
            </Button>
          </>
        ) : (
          <>
            <Link href="/auth/login">
              <Button variant="ghost" size="sm" className="text-pink-600">
                登录
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button size="sm" className="bg-pink-500 hover:bg-pink-600">
                注册
              </Button>
            </Link>
          </>
        )}
      </div>

      <div className="w-full max-w-md text-center">
        {/* Logo */}
        <div className="mb-8 flex justify-center">
          <div className="relative">
            <Heart className="h-20 w-20 text-pink-500 animate-pulse" />
            <div className="absolute -top-2 -right-2 h-8 w-8 rounded-full bg-pink-200 flex items-center justify-center">
              <span className="text-lg">💕</span>
            </div>
          </div>
        </div>

        {/* Title */}
        <h1 className="mb-2 text-3xl font-bold text-purple-600">哄哄模拟器</h1>
        <p className="mb-8 text-gray-500">情侣吵架后不知道怎么哄？来试试吧！</p>

        {/* Gender Selection */}
        <div className="mb-6">
          <p className="mb-4 text-lg font-medium text-gray-700">你的TA是...</p>
          <div className="flex gap-4 justify-center">
            <GenderCard
              gender="girlfriend"
              emoji="👩"
              label="女朋友"
              onClick={() => handleSelectGender('girlfriend')}
            />
            <GenderCard
              gender="boyfriend"
              emoji="👨"
              label="男朋友"
              onClick={() => handleSelectGender('boyfriend')}
            />
          </div>
        </div>

        {/* 功能入口按钮 */}
        <div className="mb-8 grid grid-cols-2 gap-4">
          {/* 恋爱攻略入口 */}
          <Link href="/blog" className="contents">
            <Button
              variant="outline"
              size="lg"
              className="border-pink-300 text-pink-600 hover:bg-pink-50 gap-2 h-auto py-4 flex-col"
            >
              <BookOpen className="h-6 w-6" />
              <span>恋爱攻略</span>
            </Button>
          </Link>
          {/* 排行榜入口 */}
          <Link href="/leaderboard" className="contents">
            <Button
              variant="outline"
              size="lg"
              className="border-pink-300 text-pink-600 hover:bg-pink-50 gap-2 h-auto py-4 flex-col"
            >
              <Trophy className="h-6 w-6" />
              <span>排行榜</span>
            </Button>
          </Link>
        </div>

        {/* Footer */}
        <p className="mt-4 text-sm text-gray-400">
          通过10轮对话，把TA的好感度哄到80以上吧！
        </p>
      </div>
    </div>
  );
}

function GenderCard({
  gender,
  emoji,
  label,
  onClick,
}: {
  gender: Gender;
  emoji: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group flex flex-col items-center gap-3 rounded-2xl border-2 border-gray-100 bg-white p-6 shadow-sm transition-all hover:border-pink-300 hover:shadow-md active:scale-95"
    >
      <span className="text-5xl transition-transform group-hover:scale-110">{emoji}</span>
      <span className="font-medium text-gray-700">{label}</span>
    </button>
  );
}
