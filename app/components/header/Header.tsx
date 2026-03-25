import { useStore } from '@nanostores/react';
import { ClientOnly } from 'remix-utils/client-only';
import { chatStore } from '~/lib/stores/chat';
import { authStore, authActions } from '~/lib/stores/auth';
import { settingsPanelActions } from '~/lib/stores/settings-panel';
import { menuActions } from '~/lib/stores/menu';
import { classNames } from '~/utils/classNames';
import { HeaderActionButtons } from './HeaderActionButtons.client';
import { ChatDescription } from '~/lib/persistence/ChatDescription.client';
import { LoginModal } from '~/components/auth/LoginModal';
import { SignupModal } from '~/components/auth/SignupModal';
import { useState, useEffect, useRef } from 'react';

export function Header() {
  const chat = useStore(chatStore);
  const auth = useStore(authStore);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    authActions.logout();
    setShowUserMenu(false);

    // Redirect to home page
    window.location.href = '/';
  };

  const handleSwitchToSignup = () => {
    setShowLoginModal(false);
    setShowSignupModal(true);
  };

  const handleSwitchToLogin = () => {
    setShowSignupModal(false);
    setShowLoginModal(true);
  };

  const handleCloseModals = () => {
    setShowLoginModal(false);
    setShowSignupModal(false);
  };

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header
      className={classNames('flex items-center px-4 h-[var(--header-height)]')}
    >
      <div className="flex items-center gap-2 z-logo text-exxede-elements-textPrimary">
        <div
          onClick={menuActions.toggle}
          className="i-ph:sidebar-simple-duotone text-xl text-exxede-elements-textPrimary hover:text-exxede-elements-item-contentAccent transition-colors cursor-pointer"
          aria-label="Toggle sidebar"
        />
        <a href="/" className="text-2xl font-semibold text-accent flex items-center">
          <img 
            src="/logo-light-styled.png" 
            alt="Exxede.diy" 
            className="w-[58px] inline-block exxede-logo" 
          />
        </a>
      </div>
      {chat.started ? (
        <>
          {/* Display ChatDescription and HeaderActionButtons only when the chat has started. */}
          <span className="flex-1 px-4 truncate text-center text-exxede-elements-textPrimary">
            <ClientOnly>{() => <ChatDescription />}</ClientOnly>
          </span>
          <ClientOnly>
            {() => (
              <div className="">
                <HeaderActionButtons chatStarted={chat.started} />
              </div>
            )}
          </ClientOnly>
        </>
      ) : (
        <>
          {/* Display Login/Signup buttons or user menu when chat hasn't started */}
          <div className="flex-1 flex justify-end items-center gap-3">
            {auth.isAuthenticated && auth.user ? (
              <>
                {/* User menu when authenticated */}
                <div className="relative" ref={userMenuRef}>
                  <button
                    type="button"
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 text-sm text-exxede-elements-textPrimary transition-colors duration-200"
                  >
                    <span className="hidden sm:block">{auth.user.firstName}</span>
                    <div className="i-ph:caret-down text-xs" />
                  </button>
                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-56 bg-exxede-elements-background-depth-2 z-50 overflow-hidden">
                      <div className="px-4 py-3 bg-exxede-elements-background-depth-1">
                        <p className="text-sm font-medium text-exxede-elements-textPrimary">
                          {auth.user.firstName} {auth.user.lastName}
                        </p>
                        <p className="text-xs text-exxede-elements-textSecondary">{auth.user.email}</p>
                      </div>
                      <div className="py-1">
                        <button
                          type="button"
                          onClick={() => {
                            setShowUserMenu(false);
                            settingsPanelActions.open('profile');
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-exxede-elements-textPrimary hover:text-accent transition-colors duration-200"
                        >
                          <div className="flex items-center gap-2">
                            <div className="i-ph:user-circle text-base" />
                            Configuración de Perfil
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full text-left px-4 py-2 text-sm text-exxede-elements-textPrimary hover:text-red-400 transition-colors duration-200"
                        >
                          <div className="flex items-center gap-2">
                            <div className="i-ph:sign-out text-base" />
                            Cerrar sesión
                          </div>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                {/* Login/Signup buttons when not authenticated */}
                <button
                  type="button"
                  onClick={() => setShowLoginModal(true)}
                  className="text-sm text-exxede-elements-textPrimary hover:text-accent transition-colors duration-200 auth-text-button"
                >
                  Iniciar sesión
                </button>
                <button
                  type="button"
                  onClick={() => setShowSignupModal(true)}
                  className="text-sm text-exxede-elements-textPrimary hover:text-accent transition-colors duration-200 auth-text-button"
                >
                  Registrarse
                </button>
              </>
            )}
          </div>
        </>
      )}
      
      {/* Auth Modals */}
      <LoginModal 
        isOpen={showLoginModal} 
        onClose={handleCloseModals}
        onSwitchToSignup={handleSwitchToSignup}
      />
      <SignupModal 
        isOpen={showSignupModal} 
        onClose={handleCloseModals}
        onSwitchToLogin={handleSwitchToLogin}
      />
    </header>
  );
}
