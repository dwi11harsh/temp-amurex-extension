import { parseMarkdownToHTML } from '@/lib/summary-utils';
import { IconCheck, IconCopy, IconEdit } from '@tabler/icons-react';
import { useEffect, useRef, useState } from 'react';

/**
 * SummaryContent Component - Displays and allows editing of summary content
 * Supports inline editing, copy functionality, and markdown rendering
 */

export const SummaryContent = ({
  content = '',
  isEditing = false,
  onEdit = () => {},
  onUpdate = () => {},
  onCopy = () => {},
  className = '',
  title = 'Summary',
}) => {
  const [localContent, setLocalContent] = useState(content);
  const [isLocalEditing, setIsLocalEditing] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const contentRef = useRef(null);

  // Update local content when prop changes
  useEffect(() => {
    setLocalContent(content);
  }, [content]);

  // Handle edit mode toggle
  const handleEditToggle = () => {
    if (isLocalEditing) {
      // Save changes
      onUpdate(localContent);
      setIsLocalEditing(false);
    } else {
      // Enter edit mode
      setIsLocalEditing(true);
      onEdit(true);
    }
  };

  // Handle content change
  const handleContentChange = (e) => {
    setLocalContent(e.target.textContent);
  };

  // Handle copy to clipboard
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(localContent);
      setCopySuccess(true);
      onCopy(localContent);

      // Reset success state after 2 seconds
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  // Handle key events
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      // Cancel editing
      setLocalContent(content);
      setIsLocalEditing(false);
      onEdit(false);
    } else if (e.key === 'Enter' && e.ctrlKey) {
      // Save with Ctrl+Enter
      handleEditToggle();
    }
  };

  // Handle blur (save when clicking outside)
  const handleBlur = () => {
    if (isLocalEditing) {
      handleEditToggle();
    }
  };

  const isCurrentlyEditing = isLocalEditing || isEditing;
  const displayContent = localContent || 'No summary available.';

  return (
    <div className={`flex h-full flex-col ${className}`}>
      {/* Header */}
      <div className='flex items-center justify-between border-b border-[var(--color-neutral-600)] bg-[var(--color-neutral-800)] p-3'>
        <h3 className='text-lg font-semibold text-white'>{title}</h3>
        <div className='flex items-center space-x-2'>
          {/* Copy button */}
          <button
            onClick={handleCopy}
            className='rounded-md p-2 text-[var(--color-neutral-400)] transition-colors hover:bg-[var(--color-neutral-700)] hover:text-white'
            title='Copy to clipboard'
          >
            {copySuccess ? (
              <IconCheck size={16} className='text-[var(--color-green-500)]' />
            ) : (
              <IconCopy size={16} />
            )}
          </button>

          {/* Edit button */}
          <button
            onClick={handleEditToggle}
            className={`rounded-md p-2 transition-colors ${
              isCurrentlyEditing
                ? 'bg-[var(--color-purple-500)]/10 text-[var(--color-purple-500)]'
                : 'text-[var(--color-neutral-400)] hover:bg-[var(--color-neutral-700)] hover:text-white'
            }`}
            title={isCurrentlyEditing ? 'Save changes' : 'Edit content'}
          >
            <IconEdit size={16} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className='flex-1 overflow-y-auto bg-[var(--color-card-dark)] p-3'>
        <div
          ref={contentRef}
          contentEditable={isCurrentlyEditing}
          suppressContentEditableWarning={true}
          onInput={handleContentChange}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          className={`min-h-[200px] w-full text-white ${
            isCurrentlyEditing
              ? 'rounded-md bg-[var(--color-neutral-800)]/50 p-2 outline-2 outline-[var(--color-purple-500)]/50'
              : 'prose prose-invert prose-sm max-w-none text-white'
          }`}
          style={{
            wordWrap: 'break-word',
            whiteSpace: 'pre-wrap',
          }}
          dangerouslySetInnerHTML={
            !isCurrentlyEditing
              ? { __html: parseMarkdownToHTML(displayContent) }
              : undefined
          }
        >
          {isCurrentlyEditing ? displayContent : undefined}
        </div>

        {/* Edit mode instructions */}
        {isCurrentlyEditing && (
          <div className='mt-2 text-xs text-[var(--color-neutral-300)]'>
            Press{' '}
            <kbd className='rounded bg-[var(--color-neutral-700)] px-1 py-0.5 text-xs text-white'>
              Ctrl+Enter
            </kbd>{' '}
            to save,
            <kbd className='ml-1 rounded bg-[var(--color-neutral-700)] px-1 py-0.5 text-xs text-white'>
              Esc
            </kbd>{' '}
            to cancel
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * SummaryContent for meeting summary
 */
export const MeetingSummaryContent = ({
  content,
  isEditing,
  onEdit,
  onUpdate,
  onCopy,
  className = '',
}) => (
  <SummaryContent
    content={content}
    isEditing={isEditing}
    onEdit={onEdit}
    onUpdate={onUpdate}
    onCopy={onCopy}
    title='Meeting Summary'
    className={className}
  />
);

/**
 * SummaryContent for action items
 */
export const ActionItemsContent = ({
  content,
  isEditing,
  onEdit,
  onUpdate,
  onCopy,
  className = '',
}) => (
  <SummaryContent
    content={content}
    isEditing={isEditing}
    onEdit={onEdit}
    onUpdate={onUpdate}
    onCopy={onCopy}
    title='Action Items'
    className={className}
  />
);

export default SummaryContent;
