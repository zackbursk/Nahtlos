# Ngrok Setup for Spotify OAuth

## 1. Install ngrok

**Option A: Download directly**
- Visit https://ngrok.com/download
- Download the Windows version
- Extract the zip file
- Move `ngrok.exe` to a folder in your PATH (or add to PATH)

**Option B: Using Chocolatey (if installed)**
```bash
choco install ngrok
```

**Option C: Using Scoop (if installed)**
```bash
scoop install ngrok
```

## 2. Authenticate ngrok (Required)

```bash
ngrok config add-authtoken YOUR_NGROK_AUTH_TOKEN
```

Get your auth token from: https://dashboard.ngrok.com/get-started/your-authtoken

## 3. Start ngrok tunnel

```bash
ngrok http 3000
```

This will give you a URL like: `https://random-string.ngrok-free.app`

## 4. Update Spotify Developer Dashboard

1. Go to your Spotify app settings
2. Add this redirect URI:
   ```
   https://your-ngrok-url.ngrok-free.app/api/auth/spotify/callback
   ```
3. Save changes

## 5. Update .env.local

```env
SPOTIFY_REDIRECT_URI=https://your-ngrok-url.ngrok-free.app/api/auth/spotify/callback
NEXTAUTH_URL=https://your-ngrok-url.ngrok-free.app
```

## 6. Start your Next.js app

```bash
npm run dev
```

## 7. Test OAuth

1. Visit: `https://your-ngrok-url.ngrok-free.app`
2. Click "Connect Spotify"
3. Authorize the app
4. Should redirect back successfully!

## Troubleshooting

**ngrok not found:**
- Make sure ngrok is in your PATH
- Use full path: `C:\path\to\ngrok.exe http 3000`

**Port already in use:**
- Kill process on port 3000: `taskkill /F /PID <process_id>`
- Or use different port: `ngrok http 3001`

**ngrok session expires:**
- Free ngrok sessions expire periodically
- Just restart ngrok and update the redirect URI
- Consider upgrading to paid ngrok for persistent URLs
