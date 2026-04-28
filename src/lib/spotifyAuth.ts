import crypto from 'crypto'

export interface SpotifyTokens {
  access_token: string
  refresh_token: string
  expires_in: number
  expires_at: number
}

export class SpotifyAuth {
  private clientId: string
  private clientSecret: string
  private redirectUri: string

  constructor() {
    this.clientId = process.env.SPOTIFY_CLIENT_ID!
    this.clientSecret = process.env.SPOTIFY_CLIENT_SECRET!
    this.redirectUri = process.env.SPOTIFY_REDIRECT_URI!
  }

  // Generate the authorization URL
  getAuthUrl(): string {
    const scope = 'user-read-private user-read-email user-top-read playlist-read-private user-library-read playlist-modify-public playlist-modify-private'
    const state = crypto.randomBytes(16).toString('hex')
    
    console.log('Generating auth URL with scopes:', scope)
    console.log('Redirect URI:', this.redirectUri)
    
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: this.clientId,
      scope: scope,
      redirect_uri: this.redirectUri,
      state: state,
      show_dialog: 'true', // Force consent dialog
    })

    const authUrl = `https://accounts.spotify.com/authorize?${params.toString()}`
    console.log('Auth URL:', authUrl)
    return authUrl
  }

  // Exchange authorization code for access token
  async exchangeCodeForToken(code: string): Promise<SpotifyTokens> {
    const authString = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64')
    
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${authString}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: this.redirectUri,
      }),
    })

    if (!response.ok) {
      throw new Error('Failed to exchange code for token')
    }

    const data = await response.json()
    
    return {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_in: data.expires_in,
      expires_at: Date.now() + data.expires_in * 1000,
    }
  }

  // Refresh access token
  async refreshAccessToken(refreshToken: string): Promise<SpotifyTokens> {
    const authString = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64')
    
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${authString}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
      }),
    })

    if (!response.ok) {
      throw new Error('Failed to refresh token')
    }

    const data = await response.json()
    
    return {
      access_token: data.access_token,
      refresh_token: data.refresh_token || refreshToken,
      expires_in: data.expires_in,
      expires_at: Date.now() + data.expires_in * 1000,
    }
  }

  // Check if token is expired
  isTokenExpired(expiresAt: number): boolean {
    return Date.now() >= expiresAt - 60000 // Refresh 1 minute before expiry
  }
}

export const spotifyAuth = new SpotifyAuth()
