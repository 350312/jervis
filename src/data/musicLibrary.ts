import { MusicItem } from '../types';

export const INITIAL_MUSIC_LIBRARY: Record<string, string> = {
  "galshun": "https://youtu.be/LZymeRtax3Q?si=31z-YdGwZTaH2giW",
  "playlist": "https://www.youtube.com/watch?v=cpV-ZaNbY5g&list=RDcpV-ZaNbY5g&start_radio=1"
};

export const INITIAL_MUSIC_ITEMS: MusicItem[] = [
  {
    id: 'track-1',
    name: 'galshun',
    url: 'https://youtu.be/LZymeRtax3Q?si=31z-YdGwZTaH2giW',
    artist: 'Anuv Jain',
    addedAt: '2026-11-02'
  },
  {
    id: 'track-2',
    name: 'playlist',
    url: 'https://www.youtube.com/watch?v=cpV-ZaNbY5g&list=RDcpV-ZaNbY5g&start_radio=1',
    artist: 'Radio Mix',
    addedAt: '2026-11-02'
  }
];

export function getYouTubeEmbedUrl(url: string): string | null {
  try {
    if (url.includes('youtu.be/')) {
      const id = url.split('youtu.be/')[1].split('?')[0];
      return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
    }
    if (url.includes('youtube.com/watch')) {
      const parsed = new URL(url);
      const v = parsed.searchParams.get('v');
      if (v) {
        return `https://www.youtube-nocookie.com/embed/${v}?autoplay=1`;
      }
    }
    return null;
  } catch {
    return null;
  }
}
