# Nahtlos - AI DJ

An AI-powered music sequencing service that creates seamless playlists by analyzing audio features like BPM, key, energy, and mood. Think of it as a DJ that understands musical compatibility.

## Features

- **AI DJ Modes**: 8 playlist modes for different vibes
  - Smooth Transitions - Perfect harmonic flow
  - Hype Build - Energy ramp-up
  - Chill Comedown - Cooldown sequences
  - Workout Flow - High-energy fitness sets
  - Story Arc - Sad-to-happy emotional journey
  - Club/DJ Set - Party-ready sequences
  - Deep Cuts - Discover hidden gems
  - No Skips - Crowd-pleasing hits

- **Natural Language Prompts**: Describe your vibe (e.g., "Start slow, build energy, end cinematic")

- **Advanced Audio Analysis**:
  - BPM and tempo compatibility
  - Key-aware sequencing using Camelot wheel
  - Energy progression tracking
  - Mood flow analysis
  - Intro/outro compatibility

- **Explainable AI**: See why each transition works with detailed explanations

- **User Feedback**: Rate transitions to improve recommendations

- **Spotify Integration**: Export playlists directly to Spotify

- **Database Caching**: SQLite database for fast track data retrieval

## How It Works

1. **Pick an Artist or Vibe**: Enter an artist name or describe your desired playlist
2. **AI Analysis**: The system analyzes musical compatibility using:
   - Harmonic key relationships (Camelot wheel)
   - BPM compatibility and tempo flow
   - Energy progression patterns
   - Mood consistency (valence)
   - Loudness similarity
3. **Smart Sequencing**: Graph-based algorithms optimize track ordering
4. **Transparent Results**: See transition scores and explanations for each decision

## Technical Stack

- **Frontend**: Static HTML with Tailwind CSS (via CDN)
- **Backend**: Next.js 14 API routes
- **Database**: SQLite with better-sqlite3
- **API Integration**: Spotify Web API
- **Audio Analysis**: Custom scoring algorithms
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Spotify Developer Account (for production use)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Spotify Setup

1. Create a Spotify Developer account at [developer.spotify.com](https://developer.spotify.com)
2. Create a new app in the Spotify Developer Dashboard
3. Set up OAuth 2.0 with these redirect URIs:
   - `http://localhost:3000/api/auth/spotify/callback`
   - Your production URL for deployment
4. Add environment variables (see `.env.example`):
   ```
   SPOTIFY_CLIENT_ID=your_client_id
   SPOTIFY_CLIENT_SECRET=your_client_secret
   SPOTIFY_REDIRECT_URI=http://localhost:3000/api/auth/spotify/callback
   ```

## Project Structure

```
Seamless/
├── public/
│   └── index.html              # Main frontend (static HTML)
├── src/
│   ├── app/
│   │   └── api/
│   │       ├── auth/           # Spotify OAuth endpoints
│   │       └── spotify/        # Spotify API integration
│   └── lib/
│       ├── db.ts               # SQLite database layer
│       └── spotifyAuth.ts      # Spotify authentication
├── data/
│   └── nahtlos.db              # SQLite database (auto-created)
└── package.json
```

## Algorithm Details

### Transition Scoring

The system uses weighted scoring based on playlist mode:

- **Key Compatibility**: Camelot wheel harmonic relationships
- **BPM Compatibility**: Tempo matching and rhythmic flow
- **Energy Flow**: Energy progression between tracks
- **Mood Compatibility**: Valence and emotional flow
- **Loudness Similarity**: Volume consistency
- **Intro/Outro Compatibility**: Structure matching

### Playlist Modes

Each mode has different weightings:
- **Smooth**: Prioritizes harmonic and BPM compatibility
- **Hype**: Emphasizes energy build-up
- **Chill**: Focuses on energy cooldown
- **Workout**: High BPM and energy progression
- **Story Arc**: Mood progression from sad to happy
- **Club/DJ**: DJ-style mixing with key awareness
- **Deep Cuts**: Prioritizes less popular tracks
- **No Skips**: Favors popular, recognizable tracks

### Camelot Wheel

Uses the DJ-standard Camelot wheel for harmonic mixing:
- Same key = Perfect match
- Same number, different letter = Energy boost
- Adjacent numbers, same letter = Harmonic mix
- Two steps away = Workable transition

## Current Limitations

- Demo mode fallback when Spotify API is unavailable
- No user authentication system
- No persistent user preferences
- No collaborative features
- Single artist focus (no multi-artist support)

## Scaling Opportunities

### Short-term
- **User Accounts**: Implement user authentication with preferences
- **Saved Playlists**: Allow users to save and revisit playlists
- **History Tracking**: Track user's playlist generation history
- **Learning System**: Use transition feedback to improve scoring

### Medium-term
- **Multi-Artist Support**: Combine tracks from multiple artists
- **Genre Detection**: Auto-detect genres and apply genre-specific rules
- **Audio Upload**: Analyze local audio files directly
- **Real-time Preview**: Preview transitions before finalizing
- **Apple Music Integration**: Export to Apple Music

### Long-term
- **ML-Based Scoring**: Train models on user feedback data
- **Collaborative Playlists**: Multiple users contribute to playlists
- **Social Features**: Share playlists, follow other users
- **Mobile App**: Native iOS/Android applications
- **API for Developers**: Public API for third-party integrations
- **Real-time DJ Mode**: Live mixing with beatmatching

## License

MIT License - feel free to use this project for your own music applications!
