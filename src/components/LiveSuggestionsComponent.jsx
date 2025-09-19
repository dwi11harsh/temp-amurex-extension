import { cn } from '@/lib/utils';
import { IconPlus } from '@tabler/icons-react';
import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';

export const LiveSuggestionsComponent = () => {
  return (
    <div className='flex h-full w-full flex-col items-center rounded-md border border-[var(--color-neutral-600)] p-4'>
      <h3 className='w-full text-lg font-semibold text-[var(--color-neutral-300)]'>
        Upload Meeting Context Files
      </h3>
      <p className='m-4 text-center text-sm text-[var(--color-neutral-300)]'>
        Want to get the best out of <br /> Amurex's real-time suggestions?{' '}
        <br /> Just upload a file
        <br />
        related to your meeting.
      </p>
      <h4 className='mx-4 w-full text-base font-semibold text-[var(--color-neutral-400)]'>
        Some Ideas
      </h4>
      <ul className='mt-4 w-full px-4 text-[var(--color-neutral-400)]'>
        <li>- Pitch or Sales Deck</li>
        <li>- Interview Questions</li>
        <li>- Cheat Sheet</li>
      </ul>
      <UploadComponent />
    </div>
  );
};

const UploadComponent = () => {
  const [files, setFiles] = useState([]);
  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    if (acceptedFiles?.length) {
      setFiles((previosFiles) => [
        ...previosFiles,
        ...acceptedFiles.map((file) =>
          Object.assign(file, { preview: URL.createObjectURL(file) })
        ),
      ]);
    }
  }, []);
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': [],
    },
    // TODO: uncomment these and provide appropriate values
    // maxSize:
    // maxFiles:
  });

  const removeFile = (name) => {
    setFiles((files) => files.filter((file) => file.name !== name));
  };
  return (
    <div
      {...getRootProps({
        className: cn(
          'm-8 flex h-full w-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-[var(--color-neutral-500)] hover:cursor-pointer',
          isDragActive
            ? 'bg-[var(--color-neutral-700)]'
            : 'hover:bg-[var(--color-neutral-700)]'
        ),
      })}
    >
      <input {...getInputProps()} />
      <IconPlus
        className='h-56 w-56 text-[var(--color-neutral-500)]'
        stroke={1.5}
      />
      <p className='m-4 flex items-center justify-center text-center text-sm text-[var(--color-neutral-500)]'>
        {isDragActive ? 'Drop files here' : 'Supported formats: PDF'}
      </p>

      {/* Preview */}
      <ul>
        {files.map((file) => (
          <li key={file.name}>
            <img
              src={file.preview}
              alt={file.name}
              width={100}
              height={100}
              onLoad={() => {
                URL.revokeObjectURL(file.preview);
              }}
            />
            <button onClick={() => removeFile(file.name)}>remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
};
