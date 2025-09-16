import { create } from 'zustand';

export const useUIStore = create((set) => ({
  /** @type {"Summary", "Suggestions", "Transcripts", "Auth"} */
  currentTab: 'Summary',
  setCurrentTab: (tab) => set({ currentTab: tab }),
}));
