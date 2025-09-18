import { cn } from '@/lib/utils';
import { useUIStore } from '@/store';
import { IconClock } from '@tabler/icons-react';
import { MessageSquare } from 'lucide-react';

export const Footer = (className = '') => {
  return (
    <footer
      className={cn(
        'bg-footer fixed inset-x-0 bottom-0 z-50 flex h-[70px] min-w-full items-center justify-center text-neutral-400',
        className
      )}
    >
      <div className='mx-2 flex items-center justify-between gap-8 overflow-hidden py-1.5 [&>*]:hover:bg-[#9334E9]/10 [&>*]:hover:text-[#9334E9]'>
        <FooterButtons />
      </div>
    </footer>
  );
};

const FooterButtons = () => {
  const { currentTab, setCurrentTab } = useUIStore();
  const footerButtons = [
    {
      title: 'Summary',
      tabId: 'Summary',
      svg: SummaryIcon,
    },
    {
      title: 'Suggestions',
      tabId: 'Suggestions',
      svg: SuggestionsIcon,
    },
    {
      title: 'Transcript',
      tabId: 'Transcript',
      svg: TranscriptsIcon,
    },
  ];

  const handleTabChange = (tabId) => {
    console.log('changing tab to: ', tabId);
    setCurrentTab(tabId);
    console.log('tab changed');
  };

  return (
    <>
      {footerButtons.map((btn, idx) => (
        <button
          key={idx}
          onClick={() => handleTabChange(btn.tabId)}
          className={cn(
            'flex h-full w-full flex-col justify-center gap-0.5 rounded-md bg-inherit px-2 py-4 transition-colors hover:cursor-pointer',
            currentTab === btn.tabId
              ? 'bg-[#9334E9]/10 text-[#9334E9]'
              : 'hover:bg-[#9334E9]/10 hover:text-[#9334E9]'
          )}
        >
          <div className='flex items-center justify-center'>{btn.svg()}</div>
          <span className='text-xs'>{btn.title}</span>
        </button>
      ))}
    </>
  );
};

const SummaryIcon = () => {
  return (
    <svg
      width='20'
      height='20'
      viewBox='0 0 24 24'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
    >
      <path
        d='M8 4V16C8 17.1046 8.89543 18 10 18H18C19.1046 18 20 17.1046 20 16V7.24853C20 6.77534 19.7893 6.32459 19.4142 6.00001L16.9983 3.75735C16.6232 3.43277 16.1725 3.22205 15.6993 3.22205H10C8.89543 3.22205 8 4.11748 8 5.22205'
        stroke='currentColor'
        strokeWidth='1.5'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      <path
        d='M16 4V7H19'
        stroke='currentColor'
        strokeWidth='1.5'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
      <path
        d='M4 8V20C4 21.1046 4.89543 22 6 22H14C15.1046 22 16 21.1046 16 20'
        stroke='currentColor'
        strokeWidth='1.5'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </svg>
  );
};

const SuggestionsIcon = () => {
  return <MessageSquare />;
};

const TranscriptsIcon = () => {
  return <IconClock stroke={1.5} />;
};
