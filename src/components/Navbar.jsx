import { cn } from '@/lib/utils';
import { useUIStore } from '@/store';
import { IconSettings } from '@tabler/icons-react';
import { Button } from './shadcn/button';

export const Navbar = ({ className = '' }) => {
  const { currentTab, setCurrentTab } = useUIStore();

  const tabs = [
    { id: 'Summary', label: 'Summary' },
    { id: 'Transcript', label: 'Transcript' },
    { id: 'Suggestions', label: 'Suggestions' },
  ];

  return (
    <nav
      className={cn(
        'bg-nav inset-x-0 top-0 flex min-w-full flex-col py-2',
        className
      )}
    >
      {/* Header with logo and settings */}
      <div className='flex items-center justify-between px-4'>
        <div className='flex items-center justify-between gap-2 hover:cursor-pointer'>
          <img
            src='https://www.amurex.ai/_next/static/media/AmurexLogo.56901b87.png'
            alt='Amurex'
            className='h-10 w-10'
          />
          <h2 className='text-lg font-semibold text-neutral-300'>Amurex</h2>
        </div>
        <div>
          <Button
            variant='ghostIcon'
            className='h-full w-full text-xl hover:cursor-pointer'
          >
            <IconSettings
              stroke={2}
              className='h-full w-full text-neutral-500'
            />
          </Button>
        </div>
      </div>

      {/* Navigation tabs */}
      <div className='mt-2 flex border-t border-neutral-600'>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setCurrentTab(tab.id)}
            className={cn(
              'flex-1 px-4 py-2 text-sm font-medium transition-colors',
              currentTab === tab.id
                ? 'border-b-2 border-neutral-400 bg-neutral-800 text-neutral-200'
                : 'text-neutral-500 hover:bg-neutral-800 hover:text-neutral-300'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </nav>
  );
};
