import { cn } from '@/lib/utils';

export const Footer = (className = '') => {
  return (
    <footer
      className={cn(
        'mt-auto flex min-w-full items-center justify-between bg-neutral-950',
        className
      )}
    >
      <h2 className='text-neutral-100'>Footer here</h2>
    </footer>
  );
};
