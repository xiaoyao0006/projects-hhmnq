'use client';

import { useEffect, useState, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Heart, Share2, RotateCcw, Volume2, User, X, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGame } from '@/hooks/use-game';

interface LoggedInUser {
  id: number;
  username: string;
}

// 生成撒花数据
function generateConfettiData() {
  const emojis = ['💕', '🌸', '✨', '💖', '🎉'];
  return [...Array(50)].map((_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 2,
    duration: 2 + Math.random() * 2,
    emoji: emojis[Math.floor(Math.random() * emojis.length)],
  }));
}

export default function GameEndPage() {
  const { state, resetGame } = useGame();
  const router = useRouter();
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [user, setUser] = useState<LoggedInUser | null>(null);
  const [recordSaved, setRecordSaved] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // 使用useMemo确保只在需要时生成
  const confettiData = useMemo(() => generateConfettiData(), [showConfetti]);

  useEffect(() => {
    // 检查登录状态
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  useEffect(() => {
    if (state.isWin) {
      setShowConfetti(true);
      // 生成结束语音
      const generateEndingTTS = async () => {
        try {
          const response = await fetch('/api/game/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: state.endingMessage || '哼，这次就原谅你了，下次不许再犯哦！',
              speaker: state.voice?.speaker || 'zh_female_xiaohe_uranus_bigtts',
              uid: `end-${Date.now()}`,
            }),
          });

          if (response.ok) {
            const data = await response.json();
            setAudioUrl(data.audioUri);
            audioRef.current = new Audio(data.audioUri);
            audioRef.current.onended = () => setIsPlaying(false);
          }
        } catch (error) {
          console.error('Ending TTS failed:', error);
        }
      };
      generateEndingTTS();
    }

    // 保存游戏记录
    const saveRecord = async () => {
      if (user) {
        try {
          await fetch('/api/game/record', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId: user.id,
              scenario: state.scene?.title || '未知场景',
              finalScore: state.affection,
              result: state.isWin ? 'win' : 'lose',
            }),
          });
          setRecordSaved(true);
        } catch (error) {
          console.error('保存游戏记录失败:', error);
        }
      } else {
        setShowLoginPrompt(true);
      }
    };

    // 延迟保存，确保状态已更新
    const timer = setTimeout(saveRecord, 1000);
    return () => clearTimeout(timer);
  }, [state.isWin, state.endingMessage, state.voice, state.scene, state.affection, state.isWin, user]);

  const handlePlayAudio = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: '哄哄模拟器',
      text: state.isWin
        ? `我成功哄好了${state.gender === 'girlfriend' ? '女朋友' : '男朋友'}！好感度：${state.affection}！你也来试试？`
        : `我在哄哄模拟器中失败了...你也来挑战一下？`,
      url: window.location.origin,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // 用户取消分享
      }
    } else {
      // 复制链接
      await navigator.clipboard.writeText(shareData.url);
      alert('链接已复制到剪贴板！');
    }
  };

  const handlePlayAgain = () => {
    resetGame();
    router.push('/');
  };

  const genderEmoji = state.gender === 'girlfriend' ? '👩' : '👨';
  const genderLabel = state.gender === 'girlfriend' ? '女朋友' : '男朋友';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-pink-50 to-white p-4">
      {/* 顶部导航 */}
      <div className="absolute left-0 top-0 right-0 flex items-center gap-2 p-4">
        <Link href="/">
          <Button variant="ghost" size="icon" className="rounded-full bg-white/80 backdrop-blur-sm hover:bg-white">
            <Home className="h-5 w-5" />
          </Button>
        </Link>
      </div>

      {/* Confetti */}
      {showConfetti && state.isWin && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          {confettiData.map((item) => (
            <div
              key={item.id}
              className="absolute animate-fall"
              style={{
                left: `${item.left}%`,
                animationDelay: `${item.delay}s`,
                animationDuration: `${item.duration}s`,
              }}
            >
              {item.emoji}
            </div>
          ))}
        </div>
      )}

      <div className="w-full max-w-md text-center">
        {/* Result Icon */}
        <div className="mb-6 flex justify-center">
          {state.isWin ? (
            <div className="relative">
              <Heart className="h-24 w-24 animate-heartbeat text-pink-500 fill-pink-500" />
              <div className="absolute -top-2 -right-2 animate-spin-slow text-3xl">✨</div>
              <div className="absolute -bottom-2 -left-2 animate-spin-slow text-3xl [animation-direction:reverse]">💕</div>
            </div>
          ) : (
            <div className="relative">
              <span className="animate-break-heart text-7xl grayscale">💔</span>
            </div>
          )}
        </div>

        {/* Result Text */}
        <h1 className="mb-2 text-3xl font-bold text-gray-800">
          {state.isWin ? '通关！🎉' : '失败了'}
        </h1>
        <p className="mb-4 text-lg text-gray-600">
          {state.isWin
            ? `成功哄好了${genderLabel}！好感度：${state.affection}`
            : `好感度降到 ${state.affection}... ${genderLabel}真的生气了`}
        </p>

        {/* Ending Message */}
        <div className="mb-8 rounded-2xl bg-white p-6 shadow-lg">
          <div className="mb-4 flex items-center justify-center gap-2">
            <span className="text-3xl">{genderEmoji}</span>
            <span className="font-medium text-gray-500">{genderLabel}说：</span>
          </div>
          <p className="text-xl leading-relaxed text-gray-800">
            {state.endingMessage || (state.isWin ? '这次就原谅你啦～' : '我们冷静一下吧...')}
          </p>
          {audioUrl && (
            <button
              onClick={handlePlayAudio}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-pink-100 px-4 py-2 text-pink-600 transition-all hover:bg-pink-200"
            >
              <Volume2 className={`h-5 w-5 ${isPlaying ? 'animate-pulse' : ''}`} />
              <span>{isPlaying ? '播放中...' : '播放语音'}</span>
            </button>
          )}
        </div>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-white p-4 shadow-sm">
            <p className="text-sm text-gray-500">最终好感度</p>
            <p className={`text-2xl font-bold ${state.isWin ? 'text-green-500' : 'text-red-500'}`}>
              {state.affection}
            </p>
          </div>
          <div className="rounded-xl bg-white p-4 shadow-sm">
            <p className="text-sm text-gray-500">游戏回合</p>
            <p className="text-2xl font-bold text-gray-800">
              {state.currentRound}/{10}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          {state.isWin ? (
            <Button
              size="lg"
              className="w-full bg-pink-500 hover:bg-pink-600"
              onClick={handleShare}
            >
              <Share2 className="mr-2 h-5 w-5" />
              通关！分享给朋友试试？
            </Button>
          ) : (
            <Button
              size="lg"
              className="w-full bg-pink-500 hover:bg-pink-600"
              onClick={handlePlayAgain}
            >
              <RotateCcw className="mr-2 h-5 w-5" />
              再试一次？
            </Button>
          )}
          <Button
            size="lg"
            variant="outline"
            className="w-full border-pink-300 text-pink-600 hover:bg-pink-50"
            onClick={state.isWin ? handlePlayAgain : handleShare}
          >
            {state.isWin ? (
              <>
                <RotateCcw className="mr-2 h-5 w-5" />
                再玩一次
              </>
            ) : (
              <>
                <Share2 className="mr-2 h-5 w-5" />
                分享给朋友
              </>
            )}
          </Button>
        </div>

        {/* Footer */}
        <p className="mt-8 text-sm text-gray-400">
          玩完了？那现实中也要好好对待TA哦 💕
        </p>
      </div>

      {/* 记录保存提示弹窗 */}
      {recordSaved && user && (
        <div className="pointer-events-none fixed bottom-4 left-1/2 -translate-x-1/2">
          <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-green-500 px-4 py-2 text-white shadow-lg">
            <span>✅</span>
            <span className="text-sm font-medium">您的游戏记录已经保存</span>
          </div>
        </div>
      )}

      {/* 未登录提示弹窗 */}
      {showLoginPrompt && !user && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-pink-100">
                <User className="h-8 w-8 text-pink-500" />
              </div>
            </div>
            <h3 className="mb-2 text-center text-lg font-bold text-gray-800">
              登录后可保存游戏记录
            </h3>
            <p className="mb-6 text-center text-sm text-gray-500">
              登录后可以保存游戏记录，查看历史战绩，与好友PK！
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowLoginPrompt(false)}
              >
                稍后再说
              </Button>
              <Button
                className="flex-1 bg-pink-500 hover:bg-pink-600"
                onClick={() => {
                  setShowLoginPrompt(false);
                  router.push('/auth/login');
                }}
              >
                去登录
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
