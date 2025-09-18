import { AUTH_CONFIG } from '@/lib/auth-config';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { IconLogout, IconSettings, IconUser } from '@tabler/icons-react';
import { Button } from './shadcn/button';

export const Navbar = ({ className = '' }) => {
  const { isAuthenticated, user, setUnauthenticated } = useAuthStore();

  const handleLogout = () => {
    setUnauthenticated();
    // Clear any stored auth data
    chrome.storage.local.remove(['auth-store']);
  };

  const handleSettings = () => {
    chrome.tabs.create({
      url: AUTH_CONFIG.SETTINGS_URL,
    });
  };

  const handleUserProfile = () => {
    chrome.tabs.create({
      url: AUTH_CONFIG.BASE_URL_WEB,
    });
  };

  return (
    <nav
      className={cn(
        'bg-nav fixed inset-x-0 top-0 z-50 flex min-w-full flex-col py-2',
        className
      )}
    >
      {/* Header with logo and actions */}
      <div className='flex items-center justify-between px-4'>
        <div className='flex items-center justify-between gap-2 hover:cursor-pointer'>
          <img
            src='https://www.amurex.ai/_next/static/media/AmurexLogo.56901b87.png'
            alt='Amurex'
            className='h-10 w-10'
          />
          <h2 className='text-lg font-semibold text-neutral-300'>Amurex</h2>
        </div>

        {/* Auth Actions */}
        <div className='flex items-center gap-2'>
          {isAuthenticated && user?.email && (
            <div className='flex items-center gap-2'>
              {/* User Info */}
              <div className='flex items-center gap-2 rounded-lg bg-gray-800/50 px-3 py-1'>
                <IconUser className='h-4 w-4 text-gray-400' />
                <span className='max-w-32 truncate text-sm text-gray-300'>
                  {user.email}
                </span>
              </div>

              {/* User Profile Button */}
              <Button
                variant='ghostIcon'
                size='sm'
                onClick={handleUserProfile}
                className='h-8 w-8 text-gray-400 hover:bg-gray-700 hover:text-white'
                title='Open Profile'
              >
                <IconUser className='h-4 w-4' />
              </Button>
            </div>
          )}

          {/* Settings Button */}
          <Button
            variant='ghostIcon'
            size='sm'
            onClick={handleSettings}
            className='h-8 w-8 text-gray-400 hover:bg-gray-700 hover:text-white'
            title='Settings'
          >
            <IconSettings className='h-4 w-4' />
          </Button>

          {/* Logout Button (only when authenticated) */}
          {isAuthenticated && (
            <Button
              variant='ghostIcon'
              size='sm'
              onClick={handleLogout}
              className='h-8 w-8 text-gray-400 hover:bg-red-900/20 hover:text-red-400'
              title='Sign Out'
            >
              <IconLogout className='h-4 w-4' />
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
};
