'use client';

import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/page-header';
import { useGame } from '@/hooks/use-game';
import { SCENES, type Scene } from '@/lib/game-types';

export default function SceneSelectPage() {
  const router = useRouter();
  const { state, setScene } = useGame();

  const genderLabel = state.gender === 'girlfriend' ? '女朋友' : '男朋友';

  const handleSceneSelect = (scene: Scene) => {
    setScene(scene);
    router.push('/setup/voice');
  };

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-pink-50 to-white p-4">
      {/* Header */}
      <PageHeader 
        title="选择场景" 
        subtitle={`发生了什么让${genderLabel}生气？`}
        onBack={() => router.push('/')}
      />

      {/* Scene List */}
      <div className="flex-1 space-y-4">
        {SCENES.map((scene) => (
          <SceneCard key={scene.id} scene={scene} onClick={() => handleSceneSelect(scene)} />
        ))}
      </div>
    </div>
  );
}

function SceneCard({
  scene,
  onClick,
}: {
  scene: Scene;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group w-full text-left rounded-2xl border-2 border-gray-100 bg-white p-5 shadow-sm transition-all hover:border-pink-300 hover:shadow-md active:scale-[0.98]"
    >
      <div className="flex items-start gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-pink-100 text-3xl transition-transform group-hover:scale-110">
          {scene.emoji}
        </div>
        <div className="flex-1">
          <h3 className="mb-1 font-semibold text-gray-800">{scene.title}</h3>
          <p className="text-sm text-gray-500">{scene.description}</p>
        </div>
      </div>
    </button>
  );
}
