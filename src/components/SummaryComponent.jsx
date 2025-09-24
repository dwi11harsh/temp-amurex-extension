import {
  EmailModal,
  LoadingState,
  SummaryActions,
  SummaryContent,
} from '@/components';
import { useSummaryStore } from '@/store';
import { IconAlertCircle, IconRefresh } from '@tabler/icons-react';
import { useEffect, useState } from 'react';

/**
 * SummaryComponent - Main component for summary functionality
 * Integrates all summary-related components and manages state
 */

export const SummaryComponent = () => {
  const {
    // State
    isLoading,
    summary,
    actionItems,
    error,
    isEditing,
    lastGenerated,

    // Actions
    initializeSummary,
    setError,
    clearError,
    setEditMode,
    updateSummary,
    updateActionItems,
    handleTranscriptUpdate,
    forceRefreshSummary,
  } = useSummaryStore();

  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [isActiveMeeting, setIsActiveMeeting] = useState(false);
  const [previousMeetingData, setPreviousMeetingData] = useState(null);

  // Initialize summary when component mounts
  useEffect(() => {
    const loadSummary = async () => {
      try {
        await initializeSummary();
      } catch (error) {
        console.error('Failed to initialize summary:', error);
      }
    };

    loadSummary();
  }, [initializeSummary]);

  // Listen for storage changes to handle live updates
  useEffect(() => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      const handleStorageChange = (changes) => {
        // Handle transcript updates
        if (changes.transcript) {
          handleTranscriptUpdate();
        }

        // Handle meeting state changes
        if (changes.hasMeetingStarted || changes.hasMeetingEnded) {
          // Reload summary when meeting state changes
          initializeSummary();
        }

        // Handle summary updates
        if (changes.summary) {
          // Summary was updated, refresh the display
          initializeSummary();
        }

        // Handle previous meeting summary updates
        if (changes.previousMeetingSummary) {
          setPreviousMeetingData(changes.previousMeetingSummary.newValue);
        }
      };

      chrome.storage.onChanged.addListener(handleStorageChange);

      return () => {
        chrome.storage.onChanged.removeListener(handleStorageChange);
      };
    }
  }, [handleTranscriptUpdate, initializeSummary]);

  // Check meeting state on mount
  useEffect(() => {
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.get(
        ['hasMeetingStarted', 'hasMeetingEnded', 'previousMeetingSummary'],
        (result) => {
          const hasActiveMeeting =
            result.hasMeetingStarted && !result.hasMeetingEnded;
          setIsActiveMeeting(hasActiveMeeting);
          setPreviousMeetingData(result.previousMeetingSummary);
        }
      );
    }
  }, []);

  // Handle copy action
  const handleCopy = (data) => {
    console.log('Copy action:', data);
    // Analytics tracking could be added here
  };

  // Handle download action
  const handleDownload = (data) => {
    console.log('Download action:', data);
    // Analytics tracking could be added here
  };

  // Handle email action
  const handleEmail = (data) => {
    setEmailModalOpen(true);
    console.log('Email action:', data);
  };

  // Handle share action
  const handleShare = (data) => {
    console.log('Share action:', data);
    // Analytics tracking could be added here
  };

  // Handle email send
  const handleSendEmail = async (emailData) => {
    try {
      // This would integrate with the email service
      console.log('Sending email:', emailData);
      // For now, just simulate success
      return Promise.resolve();
    } catch (error) {
      throw new Error('Failed to send email');
    }
  };

  // Handle edit mode
  const handleEdit = (section, isEditing) => {
    setEditingSection(isEditing ? section : null);
    setEditMode(isEditing);
  };

  // Handle content update
  const handleUpdateSummary = (newContent) => {
    updateSummary(newContent);
  };

  const handleUpdateActionItems = (newContent) => {
    updateActionItems(newContent);
  };

  // Handle retry
  const handleRetry = async () => {
    clearError();
    try {
      await forceRefreshSummary();
    } catch (error) {
      console.error('Retry failed:', error);
    }
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className='flex h-full w-full flex-col items-center justify-center gap-3'>
        <LoadingState type='summary' />
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className='flex h-full w-full flex-col items-center justify-center gap-3 p-6'>
        <div className='flex flex-col items-center space-y-4 text-center'>
          <IconAlertCircle size={48} className='text-[var(--color-red-500)]' />
          <div>
            <h3 className='mb-2 text-lg font-semibold text-white'>
              Error Loading Summary
            </h3>
            <p className='mb-4 text-[var(--color-neutral-400)]'>{error}</p>
            <div className='flex w-full items-center justify-center'>
              <button
                onClick={handleRetry}
                className='flex items-center space-x-2 rounded-md bg-[var(--color-purple-600)] px-4 py-2 text-white transition-colors hover:bg-[var(--color-purple-700)]'
              >
                <IconRefresh size={16} />
                <span>Try Again</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show empty state
  if (!summary && !actionItems) {
    return (
      <div className='flex h-full w-full flex-col items-center justify-center gap-3 p-6'>
        <div className='flex flex-col items-center space-y-4 text-center'>
          <div className='flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-neutral-800)]'>
            <span className='text-2xl'>📝</span>
          </div>
          <div>
            <h3 className='mb-2 text-lg font-semibold text-white'>
              {isActiveMeeting
                ? 'Generating Summary...'
                : 'No Summary Available'}
            </h3>
            <p className='mb-4 text-[var(--color-neutral-400)]'>
              {isActiveMeeting
                ? 'Summary will be generated as the meeting progresses.'
                : 'No transcript data found to generate a summary.'}
            </p>
            <button
              onClick={handleRetry}
              className='flex items-center space-x-2 rounded-md bg-[var(--color-purple-600)] px-4 py-2 text-white transition-colors hover:bg-[var(--color-purple-700)]'
            >
              <IconRefresh size={16} />
              <span>{isActiveMeeting ? 'Generate Now' : 'Refresh'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='flex h-full w-full flex-col gap-3'>
      {/* Action Buttons - Fixed at top */}
      <div className='flex-shrink-0 px-4'>
        <SummaryActions
          summary={summary}
          actionItems={actionItems}
          onCopy={handleCopy}
          onDownload={handleDownload}
          onEmail={handleEmail}
          onShare={handleShare}
          onRefresh={handleRetry}
        />
      </div>

      {/* Fixed Height Content Area - Both sections visible */}
      <div className='flex min-h-0 flex-1 flex-col gap-3 overflow-hidden px-4 pb-4'>
        {/* Action Items Section - Fixed height */}
        <div className='h-64 w-full flex-shrink-0 rounded-md border border-[var(--color-neutral-600)] bg-[var(--color-card-dark)]'>
          <SummaryContent
            content={actionItems}
            isEditing={editingSection === 'actionItems'}
            onEdit={(isEditing) => handleEdit('actionItems', isEditing)}
            onUpdate={handleUpdateActionItems}
            onCopy={handleCopy}
            title='Action Items'
          />
        </div>

        {/* Summary Section - Takes remaining space */}
        <div className='min-h-0 w-full flex-1 rounded-md border border-[var(--color-neutral-600)] bg-[var(--color-card-dark)]'>
          <SummaryContent
            content={summary}
            isEditing={editingSection === 'summary'}
            onEdit={(isEditing) => handleEdit('summary', isEditing)}
            onUpdate={handleUpdateSummary}
            onCopy={handleCopy}
            title='Meeting Summary'
          />
        </div>
      </div>

      {/* Email Modal */}
      <EmailModal
        isOpen={emailModalOpen}
        onClose={() => setEmailModalOpen(false)}
        summary={summary}
        actionItems={actionItems}
        onSend={handleSendEmail}
      />
    </div>
  );
};
