import { cn } from '@/lib/utils';
import { IconSettings } from '@tabler/icons-react';
import { Button } from './shadcn/button';

export const Navbar = ({ className = '' }) => {
  return (
    <nav
      className={cn(
        'bg-nav inset-x-0 top-0 flex min-w-full items-center justify-between py-2',
        className
      )}
    >
      {/* icon & name */}
      <div className='flex items-center justify-between gap-2 hover:cursor-pointer'>
        <img
          src='https://www.amurex.ai/_next/static/media/AmurexLogo.56901b87.png'
          alt='Amurex'
          className='h-10 w-10'
        />
        <h2 className='text-lg font-semibold text-neutral-300'>Amurex</h2>
      </div>
      {/* settings */}
      <div>
        <Button
          variant='ghostIcon'
          className='h-full w-full text-xl hover:cursor-pointer'
        >
          <IconSettings
            stroke={2}
            // The icon should be smaller than the button to fit inside
            className='h-full w-full text-neutral-500'
          />
        </Button>
      </div>
    </nav>
  );
};
