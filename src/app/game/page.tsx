'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Volume2, VolumeX, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGame } from '@/hooks/use-game';
import { GAME_CONFIG, type Message, type Option } from '@/lib/game-types';
import { cn } from '@/lib/utils';

// 对方的头像 SVG - 更像微信风格
function WeChatAIAvatar({ mood }: { mood: 'angry' | 'sad' | 'normal' | 'happy' }) {
  const getExpression = () => {
    switch (mood) {
      case 'angry':
        return (
          <>
            <line x1="30" y1="38" x2="40" y2="42" stroke="#333" strokeWidth="2" />
            <line x1="60" y1="38" x2="70" y2="42" stroke="#333" strokeWidth="2" />
            <path d="M 38 65 Q 50 58 62 65" stroke="#333" strokeWidth="2.5" fill="none" />
          </>
        );
      case 'sad':
        return (
          <>
            <circle cx="35" cy="42" r="5" fill="#333" />
            <circle cx="65" cy="42" r="5" fill="#333" />
            <path d="M 40 68 Q 50 62 60 68" stroke="#333" strokeWidth="2" fill="none" />
            <ellipse cx="38" cy="48" rx="4" ry="2" fill="#87CEEB" opacity="0.7" />
          </>
        );
      case 'happy':
        return (
          <>
            <path d="M 28 40 Q 35 36 42 40" stroke="#333" strokeWidth="2" fill="none" />
            <path d="M 58 40 Q 65 36 72 40" stroke="#333" strokeWidth="2" fill="none" />
            <path d="M 35 62 Q 50 75 65 62" stroke="#333" strokeWidth="2.5" fill="none" />
          </>
        );
      default:
        return (
          <>
            <circle cx="35" cy="42" r="5" fill="#333" />
            <circle cx="65" cy="42" r="5" fill="#333" />
            <circle cx="37" cy="40" r="2" fill="#FFF" />
            <circle cx="67" cy="40" r="2" fill="#FFF" />
            <path d="M 38 65 Q 50 72 62 65" stroke="#333" strokeWidth="2.5" fill="none" />
          </>
        );
    }
  };

  const getBgColor = () => {
    switch (mood) {
      case 'angry': return '#FFE4E1';
      case 'sad': return '#E6E6FA';
      case 'happy': return '#FFE4B5';
      default: return '#FFB6C1';
    }
  };

  return (
    <svg viewBox="0 0 100 100" className="h-full w-full">
      <circle cx="50" cy="50" r="48" fill={getBgColor()} />
      {getExpression()}
    </svg>
  );
}

// 用户头像 SVG
function WeChatUserAvatar() {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full">
      <circle cx="50" cy="50" r="48" fill="#90EE90" />
      <circle cx="50" cy="38" r="16" fill="#228B22" />
      <ellipse cx="50" cy="75" rx="25" ry="18" fill="#228B22" />
      <circle cx="45" cy="36" r="3" fill="#FFF" />
      <circle cx="55" cy="36" r="3" fill="#FFF" />
    </svg>
  );
}

// 消息气泡组件
function ChatBubble({
  message,
  isUser,
  avatar,
  showMood,
}: {
  message: Message;
  isUser: boolean;
  avatar: React.ReactNode;
  showMood?: 'angry' | 'sad' | 'normal' | 'happy';
}) {
  return (
    <div className={cn('flex gap-2 px-3 py-1.5', isUser ? 'flex-row-reverse' : 'flex-row')}>
      {/* 头像 */}
      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full shadow-sm">
        {avatar}
      </div>
      
      {/* 气泡 */}
      <div className={cn('relative max-w-[75%]', isUser ? 'mr-2' : 'ml-2')}>
        {/* 气泡主体 */}
        <div
          className={cn(
            'relative px-3 py-2 text-sm leading-relaxed',
            isUser
              ? 'bg-gradient-to-br from-green-400 to-green-500 text-white rounded-2xl rounded-tr-sm'
              : 'bg-white text-gray-800 rounded-2xl rounded-tl-sm shadow-sm'
          )}
        >
          {message.content}
        </div>
        
        {/* 三角箭头 */}
        {!isUser && (
          <div className="absolute -left-1 top-3 h-0 w-0 border-8 border-r-white border-t-transparent border-b-transparent border-l-transparent" />
        )}
        {isUser && (
          <div className="absolute -right-1 top-3 h-0 w-0 border-8 border-l-green-400 border-t-transparent border-b-transparent border-r-transparent" />
        )}
      </div>
    </div>
  );
}

// 时间戳组件
function TimeStamp({ timestamp }: { timestamp: number }) {
  const time = new Date(timestamp);
  const timeStr = `${time.getHours().toString().padStart(2, '0')}:${time.getMinutes().toString().padStart(2, '0')}`;
  
  return (
    <div className="flex justify-center py-2">
      <span className="bg-gray-200/80 px-3 py-1 text-xs text-gray-500 rounded-full">
        {timeStr}
      </span>
    </div>
  );
}

// 好感度指示器
function AffectionBadge({ value, change, show }: { value: number; change: number | null; show: boolean }) {
  const getBgColor = () => {
    if (value <= 0) return 'bg-red-500';
    if (value <= 30) return 'bg-orange-500';
    if (value <= 60) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getEmoji = () => {
    if (value <= 0) return '😡';
    if (value <= 30) return '😔';
    if (value <= 60) return '😐';
    return '😊';
  };

  const isPositive = change !== null && change > 0;
  const isNegative = change !== null && change < 0;

  return (
    <div className="flex items-center gap-1.5">
      {/* 好感度数值 */}
      <span 
        className={cn(
          'min-w-[1.5rem] rounded-md px-1.5 py-0.5 text-center text-sm font-bold text-white transition-all',
          getBgColor(),
          show && (isPositive || isNegative) && 'scale-125 animate-pulse'
        )}
      >
        {value}
      </span>
      
      {/* 变化指示器 */}
      {show && change !== null && (
        <span 
          className={cn(
            'animate-bounce font-bold text-base',
            isPositive && 'text-green-400',
            isNegative && 'text-red-400'
          )}
        >
          {isPositive ? (
            <span className="flex items-center gap-0.5">
              <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L10 6.414l-3.293 3.293a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              +{change}
            </span>
          ) : (
            <span className="flex items-center gap-0.5">
              <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M14.707 10.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L10 13.586l3.293-3.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              {change}
            </span>
          )}
        </span>
      )}
      
      <span className="text-sm">{getEmoji()}</span>
    </div>
  );
}

export default function GamePage() {
  const {
    state,
    addMessage,
    setLoading,
    updateAffection,
    incrementRound,
    setTTSPlaying,
    setAudioUrl,
    endGame,
  } = useGame();
  const router = useRouter();

  const [options, setOptions] = useState<Option[]>([]);
  const [currentAIMessage, setCurrentAIMessage] = useState('');
  const [isAIGenerating, setIsAIGenerating] = useState(false);
  const [affectionChange, setAffectionChange] = useState<number | null>(null);
  const [showChangeAnimation, setShowChangeAnimation] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const genderLabel = state.gender === 'girlfriend' ? '女朋友' : '男朋友';
  
  // 根据好感度确定AI表情
  const getAIMood = (): 'angry' | 'sad' | 'normal' | 'happy' => {
    if (state.affection <= 0) return 'angry';
    if (state.affection <= 30) return 'sad';
    if (state.affection <= 60) return 'normal';
    return 'happy';
  };

  // 滚动到底部
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // 生成新对话
  const generateNewRound = useCallback(async () => {
    if (!state.gender || !state.scene) return;

    setIsAIGenerating(true);
    setLoading(true);
    setCurrentAIMessage('');
    setOptions([]);

    try {
      const conversationHistory = state.messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const response = await fetch('/api/game/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gender: state.gender,
          sceneId: state.scene.id,
          affection: state.affection,
          round: state.currentRound,
          conversationHistory,
          lastUserChoice: state.messages.length > 0 ? state.messages[state.messages.length - 1].content : undefined,
        }),
      });

      if (!response.ok) throw new Error('API request failed');

      const data = await response.json();

      setCurrentAIMessage(data.aiMessage);
      setOptions(data.options);

      addMessage({
        id: `ai-${Date.now()}`,
        role: 'ai',
        content: data.aiMessage,
        timestamp: Date.now(),
      });

      // 只同步好感度，游戏结束判断完全由前端在用户选择选项时处理
      if (data.newAffection !== state.affection) {
        const change = data.newAffection - state.affection;
        setAffectionChange(change);
        setShowChangeAnimation(true);
        updateAffection(data.newAffection);
        setTimeout(() => setShowChangeAnimation(false), 1500);
      }
      incrementRound();

      // TTS
      if (data.aiMessage) {
        setTTSPlaying(true);
        try {
          const ttsResponse = await fetch('/api/game/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: data.aiMessage,
              speaker: state.voice?.speaker || 'zh_female_xiaohe_uranus_bigtts',
              uid: `game-${Date.now()}`,
            }),
          });

          if (ttsResponse.ok) {
            const ttsData = await ttsResponse.json();
            setAudioUrl(ttsData.audioUri);

            if (audioRef.current) audioRef.current.pause();
            audioRef.current = new Audio(ttsData.audioUri);
            audioRef.current.onended = () => setTTSPlaying(false);
            audioRef.current.play();
          }
        } catch (ttsError) {
          console.error('TTS failed:', ttsError);
          setTTSPlaying(false);
        }
      }
    } catch (error) {
      console.error('Game error:', error);
    } finally {
      setIsAIGenerating(false);
      setLoading(false);
    }
  }, [
    state.gender, state.scene, state.affection, state.currentRound,
    state.messages, state.voice, addMessage, updateAffection,
    incrementRound, setLoading, setTTSPlaying, setAudioUrl, endGame,
  ]);

  // 初始加载
  useEffect(() => {
    if (state.phase === 'playing' && state.messages.length === 0) {
      generateNewRound();
    }
  }, [state.phase, state.messages.length, generateNewRound]);

  // 滚动到底部
  useEffect(() => {
    scrollToBottom();
  }, [state.messages, currentAIMessage, scrollToBottom]);

  // 选择选项
  const handleSelectOption = async (option: Option) => {
    // 立即更新好感度（用户选择后立即显示变化）
    const change = option.affectionChange ?? (option.isPositive ? 10 : -15);
    const newAffection = Math.max(GAME_CONFIG.MIN_AFFECTION, Math.min(GAME_CONFIG.MAX_AFFECTION, state.affection + change));
    
    // 立即显示变化
    setAffectionChange(change);
    setShowChangeAnimation(true);
    updateAffection(newAffection);
    setTimeout(() => setShowChangeAnimation(false), 1500);

    // 添加用户消息
    addMessage({
      id: `user-${Date.now()}`,
      role: 'user',
      content: option.content,
      timestamp: Date.now(),
    });

    // 前端主动判断游戏是否结束 - 不再依赖 LLM 返回的 isGameOver
    if (newAffection >= GAME_CONFIG.WIN_AFFECTION) {
      // 好感度 >= 80，立即触发胜利！
      setTimeout(() => {
        endGame(true, '你成功哄好了我！');
        router.push('/game/end');
      }, 500);
      return;
    }
    
    if (newAffection <= GAME_CONFIG.MIN_AFFECTION) {
      // 好感度 <= -50，立即触发失败
      setTimeout(() => {
        endGame(false, '好感度已经降到最低了...');
        router.push('/game/end');
      }, 500);
      return;
    }

    // 游戏继续，生成下一轮对话
    setTimeout(() => generateNewRound(), 300);
  };

  // 播放/暂停语音
  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (state.isTTSPlaying) {
      audioRef.current.pause();
      setTTSPlaying(false);
    } else {
      audioRef.current.play();
      setTTSPlaying(true);
    }
  };

  return (
    <div className="flex h-screen flex-col bg-[#EDEDED]">
      {/* 微信风格顶部导航栏 */}
      <div className="bg-[#1E1E1E] px-4 py-3 shadow-md">
        <div className="flex items-center justify-between">
          {/* 左侧 - 返回和状态 */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-sm text-white/70">好感</span>
              <AffectionBadge 
                value={state.affection} 
                change={affectionChange}
                show={showChangeAnimation}
              />
            </div>
          </div>

          {/* 中间 - 标题 */}
          <div className="flex flex-col items-center">
            <span className="font-medium text-white">{genderLabel}</span>
            <span className="text-xs text-white/60">第{state.currentRound}/{GAME_CONFIG.MAX_ROUNDS}轮</span>
          </div>

          {/* 右侧 - 功能和语音 */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleAudio}
              disabled={!state.currentAudioUrl}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 disabled:opacity-50"
            >
              {state.isTTSPlaying ? (
                <Volume2 className="h-4 w-4 text-green-400" />
              ) : (
                <VolumeX className="h-4 w-4 text-white/60" />
              )}
            </button>
            <button className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
              <MoreHorizontal className="h-4 w-4 text-white" />
            </button>
          </div>
        </div>
      </div>

      {/* 消息区域 */}
      <div className="flex-1 overflow-y-auto py-2">
        {/* 系统提示 */}
        <div className="flex justify-center py-2">
          <span className="bg-[#C9C9C9] px-3 py-1 text-xs text-white rounded-full">
            上下滑动回顾聊天内容
          </span>
        </div>

        {/* 对话消息 */}
        <div className="flex flex-col">
          {/* 当前AI消息（正在生成） */}
          {isAIGenerating && (
            <div className="flex gap-2 px-3 py-1.5">
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full shadow-sm">
                <WeChatAIAvatar mood={getAIMood()} />
              </div>
              <div className="relative ml-2 max-w-[75%]">
                <div className="bg-white px-4 py-3 text-sm text-gray-800 rounded-2xl rounded-tl-sm shadow-sm">
                  {/* 微信风格打字指示器 */}
                  <div className="flex items-center gap-1 py-1">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:0ms]"></span>
                    <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:150ms]"></span>
                    <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:300ms]"></span>
                  </div>
                </div>
                <div className="absolute -left-1 top-3 h-0 w-0 border-8 border-r-white border-t-transparent border-b-transparent border-l-transparent" />
              </div>
            </div>
          )}

          {/* 历史消息 */}
          {state.messages.map((message, index) => {
            const isUser = message.role === 'user';
            const showTime = index === 0 || 
              (state.messages[index - 1] && 
               message.timestamp - state.messages[index - 1].timestamp > 300000);

            // 每条AI消息后显示好感度变化
            const prevMessage = state.messages[index - 1];
            const showAffectionChange = !isUser && showChangeAnimation && index === state.messages.length - 1;

            return (
              <div key={message.id}>
                {showTime && <TimeStamp timestamp={message.timestamp} />}
                <ChatBubble
                  message={message}
                  isUser={isUser}
                  avatar={isUser ? <WeChatUserAvatar /> : <WeChatAIAvatar mood={getAIMood()} />}
                  showMood={!isUser ? getAIMood() : undefined}
                />
                {/* 好感度变化提示 */}
                {showAffectionChange && affectionChange !== null && (
                  <div className="flex justify-center py-2">
                    <div 
                      className={cn(
                        'animate-bounce rounded-full px-4 py-1.5 text-sm font-bold text-white shadow-lg',
                        affectionChange > 0 ? 'bg-green-500' : 'bg-red-500'
                      )}
                    >
                      好感度 {affectionChange > 0 ? '+' : ''}{affectionChange} → {state.affection}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 选项区域 - 微信风格输入框 */}
      {options.length > 0 && !state.isGameOver && (
        <div className="border-t border-[#D9D9D9] bg-[#F7F7F7] p-3">
          <div className="mb-2 text-center text-xs text-gray-500">
            选择你要说的话：
          </div>
          <div className="flex flex-col gap-2">
            {options.map((option) => (
              <button
                key={option.id}
                onClick={() => handleSelectOption(option)}
                disabled={state.isLoading}
                className={cn(
                  'w-full rounded-lg px-4 py-3 text-left text-sm transition-all',
                  'bg-white border border-[#E5E5E5] active:bg-[#ECECEC]',
                  'disabled:opacity-50 disabled:cursor-not-allowed',
                  'hover:border-[#07C160] hover:bg-[#F0FFF0]'
                )}
              >
                <span className="text-gray-800">{option.content}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 加载状态 */}
      {state.isLoading && options.length === 0 && (
        <div className="border-t border-[#D9D9D9] bg-[#F7F7F7] px-4 py-6">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:0ms]"></span>
              <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:150ms]"></span>
              <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:300ms]"></span>
            </div>
            <span className="text-sm text-gray-500">对方正在输入中...</span>
          </div>
        </div>
      )}
    </div>
  );
}
