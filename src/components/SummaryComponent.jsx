import { IconDownload, IconEdit } from '@tabler/icons-react';

export const SummaryComponent = () => {
  return (
    <div className='flex h-full w-full flex-col items-center justify-center gap-3'>
      <SummaryButtons />
      {/* Action Items */}
      <div className='h-full w-full rounded-md border border-neutral-600'>
        <div className='flex flex-col items-center'>
          <div className='my-2 flex w-full items-center justify-between px-3'>
            <h3 className='text-lg font-semibold text-neutral-400'>
              Action Items
            </h3>
            <div className='flex items-center justify-between gap-3 text-neutral-400'>
              <SummaryIcon />
              <IconEdit stroke={1} />
            </div>
          </div>
        </div>
      </div>
      {/* Summary */}
      <div className='h-full w-full rounded-md border border-neutral-600'>
        <div className='flex flex-col items-center'>
          <div className='my-2 flex w-full items-center justify-between px-3'>
            <h3 className='text-lg font-semibold text-neutral-400'>Summary</h3>
            <div className='flex items-center justify-between gap-3 text-neutral-400'>
              <SummaryIcon />
              <IconEdit stroke={1} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SummaryButtons = () => {
  const buttonOptions = [
    {
      title: 'Notes',
      svg: SummaryIcon,
    },
    {
      title: 'Notes',
      svg: DownloadIcon,
    },
  ];
  return (
    <div className='flex w-full items-center justify-between gap-5'>
      {buttonOptions.map((btn, idx) => (
        <button className='flex w-full items-center justify-between rounded-md border border-neutral-600 bg-inherit text-neutral-400 hover:cursor-pointer hover:bg-neutral-800 [&>*]:mx-4 [&>*]:my-2'>
          <div className='flex items-center justify-center'>{btn.svg()}</div>
          <span className='text-xs'>{btn.title}</span>
        </button>
      ))}
    </div>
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

const DownloadIcon = () => {
  return <IconDownload stroke={1} />;
};
