import { NextResponse } from 'next/server'
import { spotifyAuth } from '../../../../lib/spotifyAuth'

export async function GET() {
  const authUrl = spotifyAuth.getAuthUrl()
  
  return NextResponse.redirect(authUrl)
}
