# Google Authentication Setup

## Prerequisites

To enable Google authentication in your fitness app, you need to set up a Google OAuth application.

## Step 1: Create Google OAuth Application

1. Go to the [Google Cloud Console](https://console.developers.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API (or Google Identity API)
4. Go to "Credentials" in the left sidebar
5. Click "Create Credentials" → "OAuth 2.0 Client IDs"
6. Choose "Web application" as the application type
7. Add your domain to "Authorized JavaScript origins":
   - For development: `http://localhost:3000`, `http://localhost:3001`
   - For production: your actual domain
8. Copy the Client ID

## Step 2: Configure Environment Variables

Create a `.env` file in your project root with:

```env
REACT_APP_GOOGLE_CLIENT_ID=your-google-client-id-here
```

Replace `your-google-client-id-here` with the Client ID from Step 1.

## Step 3: Restart Development Server

After adding the environment variable, restart your development server:

```bash
npm run dev
```

## How It Works

- The Google Sign-In button will automatically load the Google Identity Services library
- Users can sign in with their Google account
- The app will receive the user's basic profile information (name, email, profile picture)
- The user will be automatically logged into your fitness app

## Testing

1. Make sure your `.env` file has the correct Google Client ID
2. Restart the development server
3. Go to the login or register page
4. Click the Google Sign-In button
5. Complete the Google OAuth flow
6. You should be logged into the app with your Google account

## Troubleshooting

- **"Google script not loaded"**: Check your internet connection and try refreshing the page
- **"Invalid client ID"**: Verify your Google Client ID in the `.env` file
- **"This app isn't verified"**: This is normal for development. Click "Advanced" → "Go to [App Name] (unsafe)" to proceed
- **CORS errors**: Make sure your domain is added to the authorized origins in Google Cloud Console

## Security Notes

- Never commit your `.env` file to version control
- Use different Client IDs for development and production
- Regularly rotate your OAuth credentials
- Monitor your Google Cloud Console for any suspicious activity
