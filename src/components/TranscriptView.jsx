import { IconCopy, IconDownload, IconRefresh } from '@tabler/icons-react';
import { useEffect, useState } from 'react';

export const TranscriptView = () => {
  const [transcript, setTranscript] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  // load transcript from storage
  useEffect(() => {
    const loadTranscript = () => {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        chrome.storage.local.get(['transcript'], (result) => {
          if (result.transcript) {
            setTranscript(result.transcript);
            setLastUpdated(new Date());
            console.log('Transcript loaded:', result.transcript);
          }
          setIsLoading(false);
        });
      } else {
        // fallback for dev
        console.log('Chrome storage not available, using mock data');
        setTranscript([
          {
            personName: 'John Doe',
            timeStamp: '2024-01-15 14:30:25',
            personTranscript:
              'This is a sample transcript entry for testing purposes.',
          },
        ]);
        setIsLoading(false);
      }
    };

    loadTranscript();

    // setup listener for updates
    if (typeof chrome !== 'undefined' && chrome.storage) {
      const handleStorageChange = (changes) => {
        if (changes.transcript) {
          setTranscript(changes.transcript.newValue || []);
          setLastUpdated(new Date());
          console.log('Transcript updated:', changes.transcript.newValue);
        }
      };

      chrome.storage.onChanged.addListener(handleStorageChange);

      return () => {
        chrome.storage.onChanged.removeListener(handleStorageChange);
      };
    }
  }, []);

  const handleRefresh = () => {
    setIsLoading(true);
    if (typeof chrome !== 'undefined' && chrome.storage) {
      chrome.storage.local.get(['transcript'], (result) => {
        if (result.transcript) {
          setTranscript(result.transcript);
          setLastUpdated(new Date());
        }
        setIsLoading(false);
      });
    }
  };

  const handleCopyTranscript = () => {
    const transcriptText = transcript
      .map(
        (entry) =>
          `${entry.personName} (${entry.timeStamp})\n${entry.personTranscript}\n`
      )
      .join('\n');

    navigator.clipboard.writeText(transcriptText).then(() => {
      console.log('Transcript copied to clipboard');
    });
  };

  const handleDownloadTranscript = () => {
    const transcriptText = transcript
      .map(
        (entry) =>
          `${entry.personName} (${entry.timeStamp})\n${entry.personTranscript}\n`
      )
      .join('\n');

    const blob = new Blob([transcriptText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `amurex-transcript-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className='flex h-full w-full flex-col items-center justify-center'>
        <div className='text-neutral-400'>Loading transcript...</div>
      </div>
    );
  }

  return (
    <div className='flex h-full w-full flex-col'>
      {/* header */}
      <div className='flex items-center justify-between border-b border-neutral-600 p-4 flex-shrink-0'>
        <div>
          <h3 className='text-lg font-semibold text-neutral-300'>
            Live Transcript
          </h3>
          {lastUpdated && (
            <p className='text-xs text-neutral-500'>
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>
        <div className='flex gap-2'>
          <button
            onClick={handleRefresh}
            className='rounded-md border border-neutral-600 bg-inherit p-2 text-neutral-400 hover:bg-neutral-800'
            title='Refresh transcript'
          >
            <IconRefresh size={16} />
          </button>
          <button
            onClick={handleCopyTranscript}
            className='rounded-md border border-neutral-600 bg-inherit p-2 text-neutral-400 hover:bg-neutral-800'
            title='Copy transcript'
          >
            <IconCopy size={16} />
          </button>
          <button
            onClick={handleDownloadTranscript}
            className='rounded-md border border-neutral-600 bg-inherit p-2 text-neutral-400 hover:bg-neutral-800'
            title='Download transcript'
          >
            <IconDownload size={16} />
          </button>
        </div>
      </div>

      {/* transcript content */}
      <div className='flex-1 overflow-y-auto p-4 min-h-0'>
        {transcript.length === 0 ? (
          <div className='flex h-full items-center justify-center'>
            <div className='text-center text-neutral-400'>
              <p>No transcript available yet.</p>
              <p className='mt-2 text-sm'>
                Join a Google Meet to start capturing transcripts.
              </p>
            </div>
          </div>
        ) : (
          <div className='space-y-4'>
            {transcript.map((entry, index) => (
              <div
                key={index}
                className='rounded-md border border-neutral-600 p-3'
              >
                <div className='mb-2 flex items-center justify-between'>
                  <span className='font-medium text-neutral-300'>
                    {entry.personName}
                  </span>
                  <span className='text-xs text-neutral-500'>
                    {entry.timeStamp}
                  </span>
                </div>
                <p className='text-sm leading-relaxed text-neutral-400'>
                  {entry.personTranscript}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* footer */}
      <div className='border-t border-neutral-600 p-4 flex-shrink-0'>
        <div className='text-center text-xs text-neutral-500'>
          {transcript.length} transcript entries captured
        </div>
      </div>
    </div>
  );
};
