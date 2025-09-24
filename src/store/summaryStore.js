import { summaryService } from '@/lib/summary-service';
import storageService from '@/services/storage-service';
import { create } from 'zustand';

/**
 * Summary Store - Manages summary generation and state
 * Uses Zustand for state management with Chrome storage persistence
 */

export const useSummaryStore = create((set, get) => ({
  // State
  isLoading: false,
  summary: '',
  actionItems: '',
  error: null,
  lastGenerated: null,
  isEditing: false,
  transcript: null,
  meetingId: null,
  userId: null,

  // Actions
  /**
   * Set loading state
   */
  setLoading: (loading) => set({ isLoading: loading }),

  /**
   * Set error state
   */
  setError: (error) => set({ error }),

  /**
   * Clear error state
   */
  clearError: () => set({ error: null }),

  /**
   * Set summary content
   */
  setSummary: (summary) => set({ summary }),

  /**
   * Set action items
   */
  setActionItems: (actionItems) => set({ actionItems }),

  /**
   * Toggle edit mode
   */
  toggleEdit: () => set((state) => ({ isEditing: !state.isEditing })),

  /**
   * Set edit mode
   */
  setEditMode: (isEditing) => set({ isEditing }),

  /**
   * Load transcript data from storage
   */
  loadTranscript: async () => {
    try {
      const transcriptData = await storageService.getTranscript();
      if (transcriptData) {
        // Handle both old and new transcript formats
        const transcript = transcriptData.data || transcriptData;
        set({ transcript });
        return transcript;
      }
      return null;
    } catch (error) {
      console.error('Failed to load transcript:', error);
      set({ error: 'Failed to load transcript data' });
      return null;
    }
  },

  /**
   * Load meeting ID from storage
   */
  loadMeetingId: async () => {
    try {
      const meetingId = await storageService.getMeetingId();
      // console.log('Loaded meeting ID from storage:', meetingId);
      if (meetingId) {
        set({ meetingId });
        return meetingId;
      }
      console.warn('No meeting ID found in storage');
      return null;
    } catch (error) {
      console.error('Failed to load meeting ID:', error);
      set({ error: 'Failed to load meeting ID' });
      return null;
    }
  },

  /**
   * Load user ID from background script
   */
  loadUserId: async () => {
    try {
      const userId = await summaryService.getUserId();
      if (userId) {
        set({ userId });
        return userId;
      }
      return null;
    } catch (error) {
      console.error('Failed to load user ID:', error);
      set({ error: 'Failed to load user ID' });
      return null;
    }
  },

  /**
   * Load existing summary from storage
   */
  loadExistingSummary: async () => {
    try {
      const summaryData = await storageService.getSummary();
      if (summaryData) {
        set({
          summary: summaryData.summary || '',
          actionItems: summaryData.actionItems || '',
          lastGenerated: summaryData.timestamp,
        });
        return summaryData;
      }
      return null;
    } catch (error) {
      console.error('Failed to load existing summary:', error);
      set({ error: 'Failed to load existing summary' });
      return null;
    }
  },

  /**
   * Load previous meeting summary from storage
   */
  loadPreviousMeetingSummary: async () => {
    try {
      const summaryData = await storageService.getPreviousMeetingSummary();
      if (summaryData) {
        set({
          summary: summaryData.summary || '',
          actionItems: summaryData.actionItems || '',
          lastGenerated: summaryData.timestamp,
        });
        return summaryData;
      }
      return null;
    } catch (error) {
      console.error('Failed to load previous meeting summary:', error);
      set({ error: 'Failed to load previous meeting summary' });
      return null;
    }
  },

  /**
   * Save summary to storage
   */
  saveSummary: async (summaryData) => {
    try {
      await storageService.setSummary(summaryData);
      set({ lastGenerated: Date.now() });
    } catch (error) {
      console.error('Failed to save summary:', error);
      set({ error: 'Failed to save summary' });
    }
  },

  /**
   * Generate summary from transcript
   */
  generateSummary: async () => {
    const state = get();

    // Check if we already have a summary
    if (state.summary && state.actionItems && state.lastGenerated) {
      const timeSinceGenerated = Date.now() - state.lastGenerated;
      const oneHour = 60 * 60 * 1000;

      // If summary is less than 1 hour old, don't regenerate
      if (timeSinceGenerated < oneHour) {
        return { summary: state.summary, actionItems: state.actionItems };
      }
    }

    set({ isLoading: true, error: null });

    try {
      // load required data
      const transcript = state.transcript || (await get().loadTranscript());
      const meetingId = state.meetingId || (await get().loadMeetingId());
      const userId = state.userId || (await get().loadUserId());

      // console.log('Summary generation data:', {
      //   hasTranscript: !!transcript,
      //   transcriptLength: transcript ? transcript.length : 0,
      //   meetingId,
      //   userId,
      // });

      if (!transcript) {
        throw new Error('No transcript available to generate summary');
      }

      if (!meetingId) {
        throw new Error('No meeting ID available');
      }

      if (!userId) {
        throw new Error('No user ID available');
      }

      // Format transcript for API
      const formattedTranscript =
        summaryService.formatTranscriptForAPI(transcript);

      // Generate summary via API
      const result = await summaryService.generateSummary(
        formattedTranscript,
        meetingId,
        userId
      );

      // Update state
      set({
        summary: result.notes_content || '',
        actionItems: result.action_items || '',
        lastGenerated: Date.now(),
        isLoading: false,
        error: null,
      });

      // Save to storage
      await get().saveSummary({
        summary: result.notes_content || '',
        actionItems: result.action_items || '',
      });

      return result;
    } catch (error) {
      console.error('Summary generation failed:', error);
      set({
        isLoading: false,
        error: error.message || 'Failed to generate summary',
      });
      throw error;
    }
  },

  /**
   * Initialize summary data (load existing or generate new)
   */
  initializeSummary: async () => {
    try {
      // Check meeting state to determine what to show
      const meetingState = await storageService.getCurrentMeetingState();
      const hasActiveMeeting =
        meetingState.hasMeetingStarted && !meetingState.hasMeetingEnded;

      if (hasActiveMeeting) {
        // For active meetings, try to load current summary or generate new one
        const existingSummary = await get().loadExistingSummary();

        if (existingSummary) {
          // Check if summary is recent (less than 30 minutes old for active meetings)
          const timeSinceGenerated = Date.now() - existingSummary.timestamp;
          const thirtyMinutes = 30 * 60 * 1000;

          if (timeSinceGenerated < thirtyMinutes) {
            return existingSummary;
          }
        }

        // Generate new summary for active meeting
        return await get().generateSummary();
      } else {
        // For inactive meetings, show previous meeting summary
        const previousSummary = await get().loadPreviousMeetingSummary();

        if (previousSummary) {
          set({
            summary: previousSummary.summary || '',
            actionItems: previousSummary.actionItems || '',
            lastGenerated: previousSummary.timestamp,
            error: null,
          });
          return previousSummary;
        } else {
          // Fallback to current summary if no previous meeting summary
          const existingSummary = await get().loadExistingSummary();
          if (existingSummary) {
            return existingSummary;
          }
        }
      }

      // If no summary available, show empty state
      set({
        summary: '',
        actionItems: '',
        lastGenerated: null,
        error: null,
      });

      return null;
    } catch (error) {
      console.error('Failed to initialize summary:', error);
      set({ error: error.message || 'Failed to initialize summary' });
      throw error;
    }
  },

  /**
   * Update summary content (for editing)
   */
  updateSummary: async (newSummary) => {
    try {
      set({ summary: newSummary });
      await get().saveSummary({
        summary: newSummary,
        actionItems: get().actionItems,
      });
    } catch (error) {
      console.error('Failed to update summary:', error);
      set({ error: 'Failed to update summary' });
    }
  },

  /**
   * Update action items (for editing)
   */
  updateActionItems: async (newActionItems) => {
    try {
      set({ actionItems: newActionItems });
      await get().saveSummary({
        summary: get().summary,
        actionItems: newActionItems,
      });
    } catch (error) {
      console.error('Failed to update action items:', error);
      set({ error: 'Failed to update action items' });
    }
  },

  /**
   * Clear summary data
   */
  clearSummary: async () => {
    try {
      await storageService.clearSummary();
      set({
        summary: '',
        actionItems: '',
        lastGenerated: null,
        error: null,
      });
    } catch (error) {
      console.error('Failed to clear summary:', error);
      set({ error: 'Failed to clear summary' });
    }
  },

  /**
   * Handle transcript updates for live summary generation
   */
  handleTranscriptUpdate: async () => {
    try {
      const state = get();
      const meetingState = await storageService.getCurrentMeetingState();
      const hasActiveMeeting =
        meetingState.hasMeetingStarted && !meetingState.hasMeetingEnded;

      // Only update summary for active meetings
      if (!hasActiveMeeting) {
        return;
      }

      // Check if we should update the summary (every 5 minutes or when transcript has significant changes)
      const now = Date.now();
      const timeSinceLastUpdate = state.lastGenerated
        ? now - state.lastGenerated
        : Infinity;
      const fiveMinutes = 5 * 60 * 1000;

      if (timeSinceLastUpdate > fiveMinutes) {
        console.log('Updating summary due to transcript changes');
        await get().generateSummary();
      }
    } catch (error) {
      console.error('Failed to handle transcript update:', error);
    }
  },

  /**
   * Force refresh summary (for manual refresh)
   */
  forceRefreshSummary: async () => {
    try {
      set({ isLoading: true, error: null });
      await get().generateSummary();
    } catch (error) {
      console.error('Failed to force refresh summary:', error);
      set({ error: error.message || 'Failed to refresh summary' });
    }
  },

  /**
   * Reset store to initial state
   */
  reset: () =>
    set({
      isLoading: false,
      summary: '',
      actionItems: '',
      error: null,
      lastGenerated: null,
      isEditing: false,
      transcript: null,
      meetingId: null,
      userId: null,
    }),
}));
