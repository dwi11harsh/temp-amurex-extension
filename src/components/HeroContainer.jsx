export const HeroContainer = ({ children }) => {
  return (
    <div className='flex h-full w-full bg-[var(--color-neutral-950)]/95 px-4 py-2'>
      {children}
    </div>
  );
};
