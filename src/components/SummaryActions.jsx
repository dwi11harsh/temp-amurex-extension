import {
  formatEmailContent,
  formatMarkdownForClipboard,
} from '@/lib/summary-utils';
import {
  IconCheck,
  IconCopy,
  IconDownload,
  IconMail,
  IconRefresh,
  IconShare,
} from '@tabler/icons-react';
import { useState } from 'react';
import { Tooltip } from './Tooltip';

/**
 * SummaryActions Component - Provides action buttons for summary operations
 * Includes copy, download, email, and share functionality
 */

export const SummaryActions = ({
  summary = '',
  actionItems = '',
  onCopy = () => {},
  onDownload = () => {},
  onEmail = () => {},
  onShare = () => {},
  onRefresh = () => {},
  className = '',
}) => {
  const [copySuccess, setCopySuccess] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [refreshSuccess, setRefreshSuccess] = useState(false);

  // Handle copy to clipboard
  const handleCopy = async () => {
    try {
      const markdownText = formatMarkdownForClipboard(summary, actionItems);
      await navigator.clipboard.writeText(markdownText);

      setCopySuccess(true);
      onCopy({ summary, actionItems, format: 'markdown' });

      // Reset success state after 2 seconds
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  // Handle download
  const handleDownload = async () => {
    try {
      const markdownText = formatMarkdownForClipboard(summary, actionItems);
      const blob = new Blob([markdownText], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `meeting-summary-${new Date().toISOString().split('T')[0]}.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setDownloadSuccess(true);
      onDownload({ summary, actionItems, format: 'markdown' });

      // Reset success state after 2 seconds
      setTimeout(() => setDownloadSuccess(false), 2000);
    } catch (error) {
      console.error('Failed to download:', error);
    }
  };

  // Handle email
  const handleEmail = () => {
    const emailContent = formatEmailContent(summary, actionItems);
    onEmail({ summary, actionItems, content: emailContent });
  };

  // Handle share
  const handleShare = async () => {
    try {
      const markdownText = formatMarkdownForClipboard(summary, actionItems);

      if (navigator.share) {
        await navigator.share({
          title: 'Meeting Notes',
          text: markdownText,
        });
        onShare({ summary, actionItems, format: 'markdown' });
      } else {
        // Fallback to copy
        await handleCopy();
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error('Failed to share:', error);
      }
    }
  };

  // Handle refresh
  const handleRefresh = async () => {
    try {
      setRefreshSuccess(true);
      onRefresh({ summary, actionItems });

      // Reset success state after 2 seconds
      setTimeout(() => setRefreshSuccess(false), 2000);
    } catch (error) {
      console.error('Failed to refresh summary:', error);
      setRefreshSuccess(false);
    }
  };

  const actionButtons = [
    {
      id: 'copy',
      label: 'Copy',
      icon: copySuccess ? IconCheck : IconCopy,
      onClick: handleCopy,
      success: copySuccess,
      className:
        'text-white hover:text-white hover:bg-[var(--color-neutral-800)]',
    },
    {
      id: 'download',
      label: 'Download',
      icon: downloadSuccess ? IconCheck : IconDownload,
      onClick: handleDownload,
      success: downloadSuccess,
      className:
        'text-white hover:text-white hover:bg-[var(--color-neutral-800)]',
    },
    {
      id: 'email',
      label: 'Email',
      icon: IconMail,
      onClick: handleEmail,
      success: false,
      className:
        'text-white hover:text-white hover:bg-[var(--color-neutral-800)]',
    },
    {
      id: 'share',
      label: 'Share',
      icon: IconShare,
      onClick: handleShare,
      success: false,
      className:
        'text-white hover:text-white hover:bg-[var(--color-neutral-800)]',
    },
    {
      id: 'refresh',
      label: 'Refresh',
      icon: refreshSuccess ? IconCheck : IconRefresh,
      onClick: handleRefresh,
      success: refreshSuccess,
      className:
        'text-white hover:text-white hover:bg-[var(--color-neutral-800)]',
    },
  ];

  return (
    <div className={`flex w-full items-center justify-between ${className}`}>
      {actionButtons.map((button) => {
        const IconComponent = button.icon;
        return (
          <Tooltip
            key={button.id}
            content={button.label}
            position='top'
            trigger='hover'
          >
            <button
              onClick={button.onClick}
              className={`flex flex-1 items-center justify-center rounded-md bg-inherit p-3 transition-colors hover:cursor-pointer ${
                button.success
                  ? 'bg-[var(--color-green-500)]/10 text-[var(--color-green-500)]'
                  : 'text-[var(--color-neutral-400)] hover:bg-[var(--color-neutral-800)] hover:text-[var(--color-neutral-300)]'
              }`}
            >
              <IconComponent
                size={18}
                stroke={1}
                className={
                  button.success
                    ? 'text-[var(--color-green-500)]'
                    : 'text-[var(--color-neutral-400)]'
                }
              />
            </button>
          </Tooltip>
        );
      })}
    </div>
  );
};

/**
 * Compact version for smaller spaces
 */
export const SummaryActionsCompact = ({
  summary = '',
  actionItems = '',
  onCopy = () => {},
  onDownload = () => {},
  onEmail = () => {},
  onShare = () => {},
  onRefresh = () => {},
  className = '',
}) => {
  const [copySuccess, setCopySuccess] = useState(false);
  const [refreshSuccess, setRefreshSuccess] = useState(false);

  const handleCopy = async () => {
    try {
      const markdownText = formatMarkdownForClipboard(summary, actionItems);
      await navigator.clipboard.writeText(markdownText);

      setCopySuccess(true);
      onCopy({ summary, actionItems, format: 'markdown' });

      setTimeout(() => setCopySuccess(false), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  const handleRefresh = async () => {
    try {
      setRefreshSuccess(true);
      onRefresh({ summary, actionItems });

      setTimeout(() => setRefreshSuccess(false), 2000);
    } catch (error) {
      console.error('Failed to refresh summary:', error);
      setRefreshSuccess(false);
    }
  };

  return (
    <div className={`flex w-full items-center justify-between ${className}`}>
      <Tooltip content='Copy to clipboard' position='top' trigger='hover'>
        <button
          onClick={handleCopy}
          className={`flex-1 rounded-md p-2 transition-colors ${
            copySuccess
              ? 'bg-[var(--color-green-500)]/10 text-[var(--color-green-500)]'
              : 'text-[var(--color-neutral-400)] hover:bg-[var(--color-neutral-700)] hover:text-[var(--color-neutral-300)]'
          }`}
        >
          {copySuccess ? (
            <IconCheck size={16} className='text-[var(--color-green-500)]' />
          ) : (
            <IconCopy size={16} className='text-[var(--color-neutral-400)]' />
          )}
        </button>
      </Tooltip>

      <Tooltip content='Download' position='top' trigger='hover'>
        <button
          onClick={() => onDownload({ summary, actionItems })}
          className='flex-1 rounded-md p-2 text-[var(--color-neutral-400)] transition-colors hover:bg-[var(--color-neutral-700)] hover:text-[var(--color-neutral-300)]'
        >
          <IconDownload size={16} className='text-[var(--color-neutral-400)]' />
        </button>
      </Tooltip>

      <Tooltip content='Email' position='top' trigger='hover'>
        <button
          onClick={() => onEmail({ summary, actionItems })}
          className='flex-1 rounded-md p-2 text-[var(--color-neutral-400)] transition-colors hover:bg-[var(--color-neutral-700)] hover:text-[var(--color-neutral-300)]'
        >
          <IconMail size={16} className='text-[var(--color-neutral-400)]' />
        </button>
      </Tooltip>

      <Tooltip content='Refresh' position='top' trigger='hover'>
        <button
          onClick={handleRefresh}
          className={`flex-1 rounded-md p-2 transition-colors ${
            refreshSuccess
              ? 'bg-[var(--color-green-500)]/10 text-[var(--color-green-500)]'
              : 'text-[var(--color-neutral-400)] hover:bg-[var(--color-neutral-700)] hover:text-[var(--color-neutral-300)]'
          }`}
        >
          {refreshSuccess ? (
            <IconCheck size={16} className='text-[var(--color-green-500)]' />
          ) : (
            <IconRefresh
              size={16}
              className='text-[var(--color-neutral-400)]'
            />
          )}
        </button>
      </Tooltip>
    </div>
  );
};

export default SummaryActions;
