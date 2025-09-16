import { create } from 'zustand';

export const useUIStore = create((set) => ({
  currentTab: 'Summary',
  setCurrentTab: (tab) => set({ currentTab: tab }),
}));
