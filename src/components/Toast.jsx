// Toast notification component
// Displays toast notifications from the notification service

import { cn } from '@/lib/utils';
import {
  IconAlertTriangle,
  IconCheck,
  IconX as IconClose,
  IconInfoCircle,
  IconX,
} from '@tabler/icons-react';
import { useEffect, useState } from 'react';

export const Toast = () => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const handleNotification = (event) => {
      const { detail } = event;

      if (detail.clearAll) {
        setNotifications([]);
        return;
      }

      if (detail.removed) {
        setNotifications((prev) => prev.filter((n) => n.id !== detail.id));
        return;
      }

      // Add new notification
      setNotifications((prev) => [...prev, detail]);
    };

    window.addEventListener('amurex-notification', handleNotification);

    return () => {
      window.removeEventListener('amurex-notification', handleNotification);
    };
  }, []);

  const removeNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <IconCheck className='h-5 w-5 text-green-400' />;
      case 'error':
        return <IconX className='h-5 w-5 text-red-400' />;
      case 'warning':
        return <IconAlertTriangle className='h-5 w-5 text-yellow-400' />;
      case 'info':
      default:
        return <IconInfoCircle className='h-5 w-5 text-blue-400' />;
    }
  };

  const getBackgroundColor = (type) => {
    switch (type) {
      case 'success':
        return 'bg-green-900/20 border-green-500/30';
      case 'error':
        return 'bg-red-900/20 border-red-500/30';
      case 'warning':
        return 'bg-yellow-900/20 border-yellow-500/30';
      case 'info':
      default:
        return 'bg-blue-900/20 border-blue-500/30';
    }
  };

  if (notifications.length === 0) {
    return null;
  }

  return (
    <div className='fixed top-4 right-4 z-50 space-y-2'>
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={cn(
            'flex items-center gap-3 rounded-lg border p-4 backdrop-blur-sm',
            'max-w-[400px] min-w-[300px] shadow-lg',
            'animate-in slide-in-from-right-full duration-300',
            getBackgroundColor(notification.type)
          )}
        >
          {getIcon(notification.type)}
          <div className='flex-1 text-sm text-[var(--color-neutral-200)]'>
            {notification.message}
          </div>
          <button
            onClick={() => removeNotification(notification.id)}
            className='text-[var(--color-neutral-400)] transition-colors hover:text-[var(--color-neutral-200)]'
          >
            <IconClose className='h-4 w-4' />
          </button>
        </div>
      ))}
    </div>
  );
};
