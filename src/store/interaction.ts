import { create } from 'zustand';
import type { InteractableDef } from '../game/types';

type InteractionState = {
  target: InteractableDef | null;
  setTarget: (t: InteractableDef | null) => void;
  locked: boolean;
  setLocked: (v: boolean) => void;
  showHelp: boolean;
  setShowHelp: (v: boolean) => void;
  playerPos: [number, number, number];
  setPlayerPos: (p: [number, number, number]) => void;
  playerYaw: number;
  setPlayerYaw: (y: number) => void;
};

export const useInteraction = create<InteractionState>((set, get) => ({
  target: null,
  setTarget: (target) => {
    if (get().target?.id === target?.id) return;
    set({ target });
  },
  locked: false,
  setLocked: (locked) => set({ locked }),
  showHelp: false,
  setShowHelp: (showHelp) => set({ showHelp }),
  playerPos: [0, 0, 0],
  setPlayerPos: (playerPos) => set({ playerPos }),
  playerYaw: 0,
  setPlayerYaw: (playerYaw) => set({ playerYaw }),
}));
