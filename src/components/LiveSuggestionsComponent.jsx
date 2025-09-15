import { IconPlus } from '@tabler/icons-react';

export const LiveSuggestionsComponent = () => {
  return (
    <div className='flex h-full w-full flex-col items-center rounded-md border border-neutral-600 p-4'>
      <h3 className='w-full text-lg font-semibold text-neutral-300'>
        Upload Meeting Context Files
      </h3>
      <p className='m-4 text-center text-sm text-neutral-300'>
        Want to get the best out of <br /> Amurex's real-time suggestions?{' '}
        <br /> Just upload a file
        <br />
        related to your meeting.
      </p>
      <h4 className='mx-4 w-full text-base font-semibold text-neutral-400'>
        Some Ideas
      </h4>
      <ul className='mt-4 w-full px-4 text-neutral-400'>
        <li>- Pitch or Sales Deck</li>
        <li>- Interview Questions</li>
        <li>- Cheat Sheet</li>
      </ul>
      <UploadComponent />
    </div>
  );
};

const UploadComponent = () => {
  return (
    <div className='m-8 flex h-full w-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-neutral-500'>
      <IconPlus className='h-56 w-56 text-neutral-500' stroke={1.5} />
      <p className='m-4 flex items-center justify-center text-center text-sm text-neutral-500'>
        Supported formats: PDF
      </p>
    </div>
  );
};
