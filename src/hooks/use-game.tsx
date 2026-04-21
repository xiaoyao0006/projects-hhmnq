'use client';

import React, { createContext, useContext, useReducer, useCallback, type ReactNode } from 'react';
import {
  type Gender,
  type Scene,
  type Message,
  type Option,
  type GameState,
  type VoiceOption,
  GAME_CONFIG,
  SCENES,
  VOICE_OPTIONS,
} from '@/lib/game-types';

// 游戏阶段
export type GamePhase = 'setup-gender' | 'setup-scene' | 'setup-voice' | 'playing' | 'ended';

// 状态类型
interface GameContextState {
  phase: GamePhase;
  gender: Gender | null;
  scene: Scene | null;
  voice: VoiceOption | null;
  currentRound: number;
  affection: number;
  messages: Message[];
  isLoading: boolean;
  isTTSPlaying: boolean;
  currentAudioUrl: string | null;
  isGameOver: boolean;
  isWin: boolean;
  endingMessage: string;
}

// Action 类型
type GameAction =
  | { type: 'SET_GENDER'; payload: Gender }
  | { type: 'SET_SCENE'; payload: Scene }
  | { type: 'SET_VOICE'; payload: VoiceOption }
  | { type: 'START_GAME' }
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'UPDATE_AFFECTION'; payload: number }
  | { type: 'INCREMENT_ROUND' }
  | { type: 'SET_TTS_PLAYING'; payload: boolean }
  | { type: 'SET_AUDIO_URL'; payload: string | null }
  | { type: 'END_GAME'; payload: { isWin: boolean; message: string } }
  | { type: 'RESET_GAME' };

// 初始状态
const initialState: GameContextState = {
  phase: 'setup-gender',
  gender: null,
  scene: null,
  voice: null,
  currentRound: 0,
  affection: GAME_CONFIG.INITIAL_AFFECTION,
  messages: [],
  isLoading: false,
  isTTSPlaying: false,
  currentAudioUrl: null,
  isGameOver: false,
  isWin: false,
  endingMessage: '',
};

// Reducer
function gameReducer(state: GameContextState, action: GameAction): GameContextState {
  switch (action.type) {
    case 'SET_GENDER':
      return { ...state, gender: action.payload, phase: 'setup-scene' };
    case 'SET_SCENE':
      return { ...state, scene: action.payload, phase: 'setup-voice' };
    case 'SET_VOICE':
      return { ...state, voice: action.payload, phase: 'playing' };
    case 'START_GAME':
      return {
        ...state,
        phase: 'playing',
        currentRound: 1,
        affection: GAME_CONFIG.INITIAL_AFFECTION,
        messages: [],
        isGameOver: false,
        isWin: false,
        endingMessage: '',
      };
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.payload] };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'UPDATE_AFFECTION':
      return { ...state, affection: Math.max(GAME_CONFIG.MIN_AFFECTION, Math.min(GAME_CONFIG.MAX_AFFECTION, action.payload)) };
    case 'INCREMENT_ROUND':
      return { ...state, currentRound: state.currentRound + 1 };
    case 'SET_TTS_PLAYING':
      return { ...state, isTTSPlaying: action.payload };
    case 'SET_AUDIO_URL':
      return { ...state, currentAudioUrl: action.payload };
    case 'END_GAME':
      return {
        ...state,
        phase: 'ended',
        isGameOver: true,
        isWin: action.payload.isWin,
        endingMessage: action.payload.message,
      };
    case 'RESET_GAME':
      return { ...initialState, voice: state.voice };
    default:
      return state;
  }
}

// Context
interface GameContextValue {
  state: GameContextState;
  setGender: (gender: Gender) => void;
  setScene: (scene: Scene) => void;
  setVoice: (voice: VoiceOption) => void;
  addMessage: (message: Message) => void;
  setLoading: (loading: boolean) => void;
  updateAffection: (affection: number) => void;
  incrementRound: () => void;
  setTTSPlaying: (playing: boolean) => void;
  setAudioUrl: (url: string | null) => void;
  endGame: (isWin: boolean, message: string) => void;
  resetGame: () => void;
  goBack: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

// Provider
export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  const setGender = useCallback((gender: Gender) => {
    dispatch({ type: 'SET_GENDER', payload: gender });
  }, []);

  const setScene = useCallback((scene: Scene) => {
    dispatch({ type: 'SET_SCENE', payload: scene });
  }, []);

  const setVoice = useCallback((voice: VoiceOption) => {
    dispatch({ type: 'SET_VOICE', payload: voice });
  }, []);

  const addMessage = useCallback((message: Message) => {
    dispatch({ type: 'ADD_MESSAGE', payload: message });
  }, []);

  const setLoading = useCallback((loading: boolean) => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  }, []);

  const updateAffection = useCallback((affection: number) => {
    dispatch({ type: 'UPDATE_AFFECTION', payload: affection });
  }, []);

  const incrementRound = useCallback(() => {
    dispatch({ type: 'INCREMENT_ROUND' });
  }, []);

  const setTTSPlaying = useCallback((playing: boolean) => {
    dispatch({ type: 'SET_TTS_PLAYING', payload: playing });
  }, []);

  const setAudioUrl = useCallback((url: string | null) => {
    dispatch({ type: 'SET_AUDIO_URL', payload: url });
  }, []);

  const endGame = useCallback((isWin: boolean, message: string) => {
    dispatch({ type: 'END_GAME', payload: { isWin, message } });
  }, []);

  const resetGame = useCallback(() => {
    dispatch({ type: 'RESET_GAME' });
  }, []);

  const goBack = useCallback(() => {
    if (state.phase === 'setup-scene') {
      dispatch({ type: 'RESET_GAME' });
    } else if (state.phase === 'setup-voice') {
      dispatch({ type: 'SET_GENDER', payload: state.gender! });
    } else if (state.phase === 'playing') {
      dispatch({ type: 'SET_VOICE', payload: state.voice! });
    }
  }, [state.phase, state.gender, state.voice]);

  return (
    <GameContext.Provider
      value={{
        state,
        setGender,
        setScene,
        setVoice,
        addMessage,
        setLoading,
        updateAffection,
        incrementRound,
        setTTSPlaying,
        setAudioUrl,
        endGame,
        resetGame,
        goBack,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

// Hook
export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
