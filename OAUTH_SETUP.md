# Spotify OAuth Setup Guide

## 1. Spotify Developer Dashboard Setup

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Click "Create App"
3. Fill in app details:
   - **App name**: Music Playlist Optimizer
   - **App description**: Creates optimized playlists based on audio features
   - **Website**: `http://localhost:3000` (for development)
   - **Redirect URI**: `http://localhost:3000/api/auth/callback`

## 2. Configure Redirect URIs

In your Spotify app settings, add these Redirect URIs:

### Development:
```
http://localhost:3000/api/auth/callback
```

### Production (when deployed):
```
https://yourdomain.com/api/auth/callback
```

## 3. Get Your Credentials

After creating the app, you'll get:
- **Client ID** (public)
- **Client Secret** (private - keep secure!)

## 4. Environment Variables

Create `.env.local` file in your project root:

```env
# Spotify API Configuration
SPOTIFY_CLIENT_ID=your_actual_client_id_here
SPOTIFY_CLIENT_SECRET=your_actual_client_secret_here
SPOTIFY_REDIRECT_URI=http://localhost:3000/api/auth/callback

# Next.js Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate_with_openssl_rand_base64_32
```

## 5. Generate NextAuth Secret

Run this command to generate a secure secret:
```bash
openssl rand -base64 32
```

## 6. OAuth Flow

The app uses the **Authorization Code Flow**:

1. **Login**: User clicks "Connect Spotify" → Redirects to Spotify
2. **Authorization**: User approves app → Spotify redirects back with code
3. **Token Exchange**: App exchanges code for access/refresh tokens
4. **API Access**: Use access token to make Spotify API calls
5. **Token Refresh**: Automatically refresh expired tokens

## 7. Required Scopes

The app requests these permissions:
- `user-read-private` - Read user's private data
- `user-read-email` - Get user's email
- `user-top-read` - Get user's top tracks
- `playlist-read-private` - Read user's playlists

## 8. Security Notes

- **Never commit** `.env.local` to version control
- **Use HTTPS** in production
- **Validate state parameter** to prevent CSRF attacks (implemented)
- **Use secure, HTTP-only cookies** for token storage

## 9. Testing

1. Start your app: `npm run dev`
2. Visit `http://localhost:3000`
3. Click "Connect Spotify"
4. Approve the permissions
5. You should be redirected back and authenticated!

## 10. Troubleshooting

### "redirect_uri_mismatch" Error
- Make sure redirect URI exactly matches what's in Spotify dashboard
- Include `http://` for local development
- Check for trailing slashes

### "invalid_client" Error  
- Verify Client ID is correct
- Check Client Secret (no extra spaces)

### Token Not Working
- Check browser cookies are enabled
- Verify environment variables are loaded
- Check browser console for errors

## 11. Production Deployment

When deploying to production:
1. Update redirect URIs in Spotify dashboard
2. Set `SPOTIFY_REDIRECT_URI` to production URL
3. Enable HTTPS
4. Update `NEXTAUTH_URL` to production domain
5. Set `NODE_ENV=production`
