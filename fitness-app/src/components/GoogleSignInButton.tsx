import React, { useEffect, useRef } from 'react';
import { googleAuthService, GoogleUser } from '@/services/googleAuth';

interface GoogleSignInButtonProps {
  onSuccess: (user: GoogleUser) => void;
  onError: (error: any) => void;
  className?: string;
  disabled?: boolean;
}

export default function GoogleSignInButton({ 
  onSuccess, 
  onError, 
  className = '', 
  disabled = false 
}: GoogleSignInButtonProps) {
  const buttonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initializeGoogleAuth = async () => {
      try {
        await googleAuthService.initializeGoogleAuth();
        
        if (buttonRef.current && !disabled) {
          googleAuthService.renderGoogleButton(
            buttonRef.current.id,
            onSuccess,
            onError
          );
        }
      } catch (error) {
        onError(error);
      }
    };

    initializeGoogleAuth();
  }, [onSuccess, onError, disabled]);

  return (
    <div className={`google-signin-button ${className}`}>
      <div
        ref={buttonRef}
        id={`google-signin-${Math.random().toString(36).substr(2, 9)}`}
        className={disabled ? 'opacity-50 pointer-events-none' : ''}
      />
    </div>
  );
}
