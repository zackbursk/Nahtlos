import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
  const cookieStore = cookies()
  const accessToken = cookieStore.get('spotify_access_token')?.value

  if (!accessToken) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { name, description, trackUris } = body

    if (!name || !trackUris || !Array.isArray(trackUris)) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
    }

    console.log('Creating playlist with name:', name, 'and', trackUris.length, 'tracks')
    console.log('Sample track URIs:', trackUris.slice(0, 3))

    // Get user profile to get user ID
    const profileResponse = await fetch('https://api.spotify.com/v1/me', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    })

    if (!profileResponse.ok) {
      const errorText = await profileResponse.text()
      console.error('Profile fetch failed:', profileResponse.status, errorText)
      throw new Error(`Failed to get user profile: ${profileResponse.status} - ${errorText}`)
    }

    const profile = await profileResponse.json()
    const userId = profile.id
    console.log('User ID:', userId)
    console.log('Token scopes check - profile fetched successfully')

    // Check what scopes the token actually has
    console.log('Checking token scopes via /me endpoint')
    const meResponse = await fetch('https://api.spotify.com/v1/me', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    })
    if (meResponse.ok) {
      const meData = await meResponse.json()
      console.log('Token scopes from /me:', meData.scope || 'No scope info in response')
      console.log('Full user data:', JSON.stringify(meData, null, 2))
    }

    // Verify token has playlist-modify scope by checking if we can access user's playlists
    const playlistsCheck = await fetch('https://api.spotify.com/v1/me/playlists?limit=1', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    })
    console.log('Playlists check status:', playlistsCheck.status)

    // Create playlist using the newer /me/playlists endpoint
    const createResponse = await fetch('https://api.spotify.com/v1/me/playlists', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: name,
        description: description || 'Created with Nahtlos - AI-powered playlist optimization',
        public: false,
      }),
    })

    if (!createResponse.ok) {
      const errorData = await createResponse.json()
      console.error('Create playlist failed:', errorData)
      throw new Error(errorData.error?.message || 'Failed to create playlist')
    }

    const playlist = await createResponse.json()
    console.log('Playlist created:', playlist.id)

    // Try to add tracks, but if it fails, still return the playlist URL
    let tracksAdded = false
    try {
      // Add tracks to playlist (Spotify allows max 100 tracks per request)
      const batchSize = 100
      let snapshotId = null
      
      // Try using user ID in URL instead of /me
      for (let i = 0; i < trackUris.length; i += batchSize) {
        const batch = trackUris.slice(i, i + batchSize)
        console.log(`Adding batch ${i / batchSize + 1} with ${batch.length} tracks`)
        
        // Try both endpoints
        const endpoints = [
          `https://api.spotify.com/v1/playlists/${playlist.id}/tracks`,
          `https://api.spotify.com/v1/users/${userId}/playlists/${playlist.id}/tracks`
        ]
        
        let addResponse = null
        for (const endpoint of endpoints) {
          console.log(`Trying endpoint: ${endpoint}`)
          addResponse = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              uris: batch,
            }),
          })
          
          if (addResponse.ok) {
            console.log(`Success with endpoint: ${endpoint}`)
            break
          }
        }

        if (!addResponse || !addResponse.ok) {
          const errorText = await addResponse?.text() || 'No response'
          console.error('Add tracks failed:', errorText)
          console.error('Response status:', addResponse?.status)
          throw new Error(`Failed to add tracks: ${errorText}`)
        }

        const addData = await addResponse.json()
        snapshotId = addData.snapshot_id
        console.log('Batch added, snapshot_id:', snapshotId)
      }
      tracksAdded = true
      console.log('All tracks added successfully')
    } catch (error: any) {
      console.error('Failed to add tracks to playlist:', error)
      // Don't throw - we'll still return the playlist URL
    }

    return NextResponse.json({
      success: true,
      playlistId: playlist.id,
      playlistUrl: playlist.external_urls.spotify,
      name: playlist.name,
      tracksAdded: tracksAdded,
      message: tracksAdded ? 'Playlist created with tracks' : 'Playlist created (please add tracks manually)'
    })
  } catch (error: any) {
    console.error('Create playlist error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create playlist' },
      { status: 500 }
    )
  }
}
