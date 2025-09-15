export const HeroContainer = ({ children }) => {
  return (
    <div className='flex h-full w-full items-center justify-center bg-neutral-950/95 px-4 py-2'>
      {children}
    </div>
  );
};
