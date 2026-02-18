// Google Authentication Service
export interface GoogleUser {
  id: string;
  email: string;
  name: string;
  picture: string;
  given_name: string;
  family_name: string;
}

export interface GoogleAuthResponse {
  credential: string;
  select_by: string;
}

class GoogleAuthService {
  private clientId: string;
  private isLoaded: boolean = false;

  constructor() {
    // In a real app, this would come from environment variables
    this.clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID || 'your-google-client-id';
  }

  async loadGoogleScript(): Promise<void> {
    if (this.isLoaded) return;

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => {
        this.isLoaded = true;
        resolve();
      };
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  async initializeGoogleAuth(): Promise<void> {
    await this.loadGoogleScript();
    
    if (window.google) {
      window.google.accounts.id.initialize({
        client_id: this.clientId,
        callback: this.handleCredentialResponse.bind(this),
        auto_select: false,
        cancel_on_tap_outside: true,
      });
    }
  }

  private handleCredentialResponse(response: GoogleAuthResponse): void {
    // This will be overridden by the component that uses this service
    console.log('Google auth response:', response);
  }

  renderGoogleButton(elementId: string, onSuccess: (user: GoogleUser) => void, onError: (error: any) => void): void {
    if (!window.google) {
      onError(new Error('Google script not loaded'));
      return;
    }

    // Override the callback to use the provided handlers
    window.google.accounts.id.initialize({
      client_id: this.clientId,
      callback: (response: GoogleAuthResponse) => {
        try {
          // Decode the JWT token to get user info
          const payload = this.decodeJWT(response.credential);
          const user: GoogleUser = {
            id: payload.sub,
            email: payload.email,
            name: payload.name,
            picture: payload.picture,
            given_name: payload.given_name,
            family_name: payload.family_name,
          };
          onSuccess(user);
        } catch (error) {
          onError(error);
        }
      },
      auto_select: false,
      cancel_on_tap_outside: true,
    });

    window.google.accounts.id.renderButton(
      document.getElementById(elementId),
      {
        theme: 'outline',
        size: 'large',
        width: '100%',
        text: 'continue_with',
        shape: 'rectangular',
      }
    );
  }

  private decodeJWT(token: string): any {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      throw new Error('Failed to decode JWT token');
    }
  }

  signOut(): void {
    if (window.google) {
      window.google.accounts.id.disableAutoSelect();
    }
  }
}

// Global type declarations
declare global {
  interface Window {
    google: any;
  }
}

export const googleAuthService = new GoogleAuthService();
