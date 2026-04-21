'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useGame } from '@/hooks/use-game';
import HomePage from '@/app/page';

// 动态导入页面组件
const SceneSelectPage = dynamic(() => import('@/app/setup/scene/page'), { ssr: false });
const VoiceSelectPage = dynamic(() => import('@/app/setup/voice/page'), { ssr: false });
const GamePage = dynamic(() => import('@/app/game/page'), { ssr: false });
const GameEndPage = dynamic(() => import('@/app/game/end/page'), { ssr: false });

// 博客页面
const BlogListPage = dynamic(() => import('@/app/blog/page'), { ssr: false });
const BlogDetailPage = dynamic(() => import('@/app/blog/[id]/page'), { ssr: false });

// 认证页面
const LoginPage = dynamic(() => import('@/app/auth/login/page'), { ssr: false });
const RegisterPage = dynamic(() => import('@/app/auth/register/page'), { ssr: false });

// 排行榜页面
const LeaderboardPage = dynamic(() => import('@/app/leaderboard/page'), { ssr: false });

// 个人中心页面
const ProfilePage = dynamic(() => import('@/app/profile/page'), { ssr: false });

// 加载中组件
function LoadingScreen() {
  return (
    <div className="flex h-screen items-center justify-center bg-gradient-to-b from-pink-50 to-white">
      <div className="text-center">
        <div className="mb-4 text-6xl animate-bounce">💕</div>
        <p className="text-gray-500">加载中...</p>
      </div>
    </div>
  );
}

export function GameRouter({ children }: { children: React.ReactNode }) {
  const { state } = useGame();
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 当游戏状态变为结束时，自动跳转到结束页面
  useEffect(() => {
    if (mounted && state.phase === 'ended' && pathname !== '/game/end') {
      router.push('/game/end');
    }
  }, [mounted, state.phase, pathname, router]);

  // 加载中状态
  if (!mounted) {
    return <LoadingScreen />;
  }

  // 首页
  if (pathname === '/') {
    if (state.phase === 'setup-gender') {
      return <HomePage />;
    }
    // 如果在其他阶段，重置到首页
    return <HomePage />;
  }

  // 博客页面
  if (pathname === '/blog') {
    return <BlogListPage />;
  }
  
  if (pathname.startsWith('/blog/')) {
    return <BlogDetailPage />;
  }

  // 认证页面
  if (pathname === '/auth/login') {
    return <LoginPage />;
  }

  if (pathname === '/auth/register') {
    return <RegisterPage />;
  }

  // 游戏设置页面
  if (pathname === '/setup/scene') {
    return <SceneSelectPage />;
  }
  
  if (pathname === '/setup/voice') {
    return <VoiceSelectPage />;
  }

  // 游戏页面
  if (pathname === '/game') {
    return <GamePage />;
  }
  
  if (pathname === '/game/end') {
    return <GameEndPage />;
  }

  // 排行榜页面
  if (pathname === '/leaderboard') {
    return <LeaderboardPage />;
  }

  // 个人中心页面
  if (pathname === '/profile') {
    return <ProfilePage />;
  }

  // 默认显示首页
  return <HomePage />;
}
