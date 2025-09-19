import { cn } from '@/lib/utils';
import { IconSettings } from '@tabler/icons-react';
import { Button } from './shadcn/button';

export const Navbar = ({ className = '' }) => {
  return (
    <nav
      className={cn(
        'bg-nav fixed inset-x-0 top-0 z-50 flex min-w-full flex-col py-2',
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
          <h2 className='text-lg font-semibold text-[var(--color-neutral-300)]'>
            Amurex
          </h2>
        </div>
        <div>
          <Button
            variant='ghostIcon'
            className='h-full w-full text-xl hover:cursor-pointer'
          >
            <IconSettings
              stroke={2}
              className='h-full w-full text-[var(--color-neutral-500)]'
            />
          </Button>
        </div>
      </div>
    </nav>
  );
};
