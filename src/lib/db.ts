import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

interface TrackRow {
  id: string;
  uri: string;
  name: string;
  artist: string;
  album: string;
  duration_ms: number;
  preview_url: string;
  popularity: number;
  release_date: string;
  genre_tags: string;
  era: string;
  cached_at: number;
  tempo?: number;
  key?: number;
  mode?: number;
  energy?: number;
  danceability?: number;
  valence?: number;
  loudness?: number;
  acousticness?: number;
  instrumentalness?: number;
  liveness?: number;
  speechiness?: number;
}

interface TransitionScoreRow {
  score: number;
  harmonic_score: number;
  bpm_score: number;
  energy_score: number;
  mood_score: number;
}

const dbDir = path.join(process.cwd(), 'data');
const dbPath = path.join(dbDir, 'nahtlos.db');

// Create data directory if it doesn't exist
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbPath);

// Initialize database schema
export function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS tracks (
      id TEXT PRIMARY KEY,
      uri TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      artist TEXT NOT NULL,
      album TEXT,
      duration_ms INTEGER,
      preview_url TEXT,
      popularity INTEGER,
      release_date TEXT,
      genre_tags TEXT,
      era TEXT,
      cached_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audio_features (
      track_id TEXT PRIMARY KEY,
      tempo REAL,
      key INTEGER,
      mode INTEGER,
      energy REAL,
      danceability REAL,
      valence REAL,
      loudness REAL,
      acousticness REAL,
      instrumentalness REAL,
      liveness REAL,
      speechiness REAL,
      FOREIGN KEY (track_id) REFERENCES tracks(id)
    );

    CREATE TABLE IF NOT EXISTS transition_scores (
      from_track_id TEXT NOT NULL,
      to_track_id TEXT NOT NULL,
      score REAL NOT NULL,
      harmonic_score REAL,
      bpm_score REAL,
      energy_score REAL,
      mood_score REAL,
      calculated_at INTEGER NOT NULL,
      PRIMARY KEY (from_track_id, to_track_id),
      FOREIGN KEY (from_track_id) REFERENCES tracks(id),
      FOREIGN KEY (to_track_id) REFERENCES tracks(id)
    );

    CREATE INDEX IF NOT EXISTS idx_tracks_artist ON tracks(artist);
    CREATE INDEX IF NOT EXISTS idx_tracks_uri ON tracks(uri);
    CREATE INDEX IF NOT EXISTS idx_audio_features_track_id ON audio_features(track_id);
  `);
}

// Track operations
export function cacheTrack(track: any) {
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO tracks 
    (id, uri, name, artist, album, duration_ms, preview_url, popularity, release_date, genre_tags, era, cached_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  stmt.run(
    track.id,
    track.uri,
    track.name,
    track.artist,
    track.album,
    track.duration_ms,
    track.preview_url,
    track.popularity,
    track.release_date,
    JSON.stringify(track.genre_tags || []),
    track.era,
    Date.now()
  );
}

export function cacheAudioFeatures(trackId: string, features: any) {
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO audio_features
    (track_id, tempo, key, mode, energy, danceability, valence, loudness, acousticness, instrumentalness, liveness, speechiness)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  stmt.run(
    trackId,
    features.tempo,
    features.key,
    features.mode,
    features.energy,
    features.danceability,
    features.valence,
    features.loudness,
    features.acousticness,
    features.instrumentalness,
    features.liveness,
    features.speechiness
  );
}

export function getTrackByUri(uri: string): any {
  const stmt = db.prepare(`
    SELECT t.*, af.tempo, af.key, af.mode, af.energy, af.danceability, af.valence, af.loudness, 
           af.acousticness, af.instrumentalness, af.liveness, af.speechiness
    FROM tracks t
    LEFT JOIN audio_features af ON t.id = af.track_id
    WHERE t.uri = ?
  `);
  
  const row = stmt.get(uri) as TrackRow | undefined;
  if (!row) return null;
  
  return {
    id: row.id,
    uri: row.uri,
    name: row.name,
    artist: row.artist,
    album: row.album,
    duration_ms: row.duration_ms,
    preview_url: row.preview_url,
    popularity: row.popularity,
    release_date: row.release_date,
    genre_tags: row.genre_tags ? JSON.parse(row.genre_tags) : [],
    era: row.era,
    audio_features: {
      tempo: row.tempo,
      key: row.key,
      mode: row.mode,
      energy: row.energy,
      danceability: row.danceability,
      valence: row.valence,
      loudness: row.loudness,
      acousticness: row.acousticness,
      instrumentalness: row.instrumentalness,
      liveness: row.liveness,
      speechiness: row.speechiness,
    }
  };
}

export function getTracksByArtist(artist: string): any[] {
  const stmt = db.prepare(`
    SELECT t.*, af.tempo, af.key, af.mode, af.energy, af.danceability, af.valence, af.loudness, 
           af.acousticness, af.instrumentalness, af.liveness, af.speechiness
    FROM tracks t
    LEFT JOIN audio_features af ON t.id = af.track_id
    WHERE t.artist = ?
    ORDER BY t.popularity DESC
  `);
  
  const rows = stmt.all(artist) as TrackRow[];
  return rows.map((row: TrackRow) => ({
    id: row.id,
    uri: row.uri,
    name: row.name,
    artist: row.artist,
    album: row.album,
    duration_ms: row.duration_ms,
    preview_url: row.preview_url,
    popularity: row.popularity,
    release_date: row.release_date,
    genre_tags: row.genre_tags ? JSON.parse(row.genre_tags) : [],
    era: row.era,
    audio_features: {
      tempo: row.tempo,
      key: row.key,
      mode: row.mode,
      energy: row.energy,
      danceability: row.danceability,
      valence: row.valence,
      loudness: row.loudness,
      acousticness: row.acousticness,
      instrumentalness: row.instrumentalness,
      liveness: row.liveness,
      speechiness: row.speechiness,
    }
  }));
}

export function cacheTransitionScore(fromTrackId: string, toTrackId: string, score: any) {
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO transition_scores
    (from_track_id, to_track_id, score, harmonic_score, bpm_score, energy_score, mood_score, calculated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  stmt.run(
    fromTrackId,
    toTrackId,
    score.score,
    score.harmonic_score,
    score.bpm_score,
    score.energy_score,
    score.mood_score,
    Date.now()
  );
}

export function getTransitionScore(fromTrackId: string, toTrackId: string): any {
  const stmt = db.prepare(`
    SELECT * FROM transition_scores
    WHERE from_track_id = ? AND to_track_id = ?
  `);
  
  const row = stmt.get(fromTrackId, toTrackId) as TransitionScoreRow | undefined;
  if (!row) return null;
  
  return {
    score: row.score,
    harmonic_score: row.harmonic_score,
    bpm_score: row.bpm_score,
    energy_score: row.energy_score,
    mood_score: row.mood_score,
  };
}

export function clearOldCache(daysOld: number = 30) {
  const cutoffDate = Date.now() - (daysOld * 24 * 60 * 60 * 1000);
  
  db.prepare('DELETE FROM transition_scores WHERE calculated_at < ?').run(cutoffDate);
  db.prepare('DELETE FROM tracks WHERE cached_at < ?').run(cutoffDate);
}

export default db;
