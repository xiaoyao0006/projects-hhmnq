'use client';

import { useRouter } from 'next/navigation';
import { Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/page-header';
import { useGame } from '@/hooks/use-game';
import { VOICE_OPTIONS, type VoiceOption } from '@/lib/game-types';
import { useState } from 'react';

export default function VoiceSelectPage() {
  const router = useRouter();
  const { state, setVoice } = useGame();
  const [previewingVoice, setPreviewingVoice] = useState<string | null>(null);

  const genderLabel = state.gender === 'girlfriend' ? '女朋友' : '男朋友';

  const handleVoiceSelect = (voice: VoiceOption) => {
    setVoice(voice);
  };

  const handleStartGame = () => {
    if (state.voice) {
      router.push('/game');
    }
  };

  const handlePreview = async (voice: VoiceOption) => {
    if (previewingVoice) {
      // 停止当前播放
      const audio = document.getElementById(`preview-audio-${previewingVoice}`) as HTMLAudioElement;
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    }

    setPreviewingVoice(voice.id);

    try {
      const response = await fetch('/api/game/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: '你今天怎么又惹我生气了？哼！',
          speaker: voice.speaker,
          uid: 'preview',
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const audio = new Audio(data.audioUri);
        audio.id = `preview-audio-${voice.id}`;
        audio.onended = () => setPreviewingVoice(null);
        audio.play();
      }
    } catch (error) {
      console.error('Preview failed:', error);
      setPreviewingVoice(null);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-pink-50 to-white p-4">
      {/* Header */}
      <PageHeader 
        title="选择声音" 
        subtitle={`选择一个适合${genderLabel}的声音`}
        onBack={() => router.push('/setup/scene')}
      />

      {/* Voice List */}
      <div className="flex-1 space-y-4">
        {VOICE_OPTIONS.map((voice) => (
          <VoiceCard
            key={voice.id}
            voice={voice}
            isSelected={state.voice?.id === voice.id}
            isPreviewing={previewingVoice === voice.id}
            onSelect={() => handleVoiceSelect(voice)}
            onPreview={() => handlePreview(voice)}
          />
        ))}
      </div>

      {/* Start Button */}
      <div className="mt-6">
        <Button
          size="lg"
          className="w-full bg-pink-500 hover:bg-pink-600"
          onClick={handleStartGame}
          disabled={!state.voice}
        >
          开始游戏
        </Button>
      </div>
    </div>
  );
}

function VoiceCard({
  voice,
  isSelected,
  isPreviewing,
  onSelect,
  onPreview,
}: {
  voice: VoiceOption;
  isSelected: boolean;
  isPreviewing: boolean;
  onSelect: () => void;
  onPreview: () => void;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`group w-full text-left rounded-2xl border-2 p-5 transition-all cursor-pointer ${
        isSelected
          ? 'border-pink-500 bg-pink-50 shadow-md'
          : 'border-gray-100 bg-white hover:border-pink-300 hover:shadow-sm'
      }`}
    >
      <div className="flex items-center gap-4">
        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-3xl transition-all ${
            isSelected ? 'bg-pink-200 scale-110' : 'bg-gray-100 group-hover:bg-pink-100'
          }`}
        >
          {voice.emoji}
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-gray-800">{voice.name}</h3>
          <p className="text-sm text-gray-500">{voice.description}</p>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPreview();
          }}
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all ${
            isPreviewing
              ? 'bg-pink-500 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-pink-100 hover:text-pink-500'
          }`}
        >
          <Volume2 className={`h-5 w-5 ${isPreviewing ? 'animate-pulse' : ''}`} />
        </button>
      </div>
    </div>
  );
}
