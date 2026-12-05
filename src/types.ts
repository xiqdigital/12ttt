export type MediaCategory = 'movie' | 'web-series' | 'tv-series' | 'anime';

export type MediaQuality = '4K UHD' | '1080p' | '720p';

export type MediaLanguage = 'Hindi' | 'English' | 'Japanese' | 'Dual Audio';

export type SortOption = 'trending' | 'rating' | 'newest' | 'size-asc';

export type ThemeMode = 'dark' | 'light';

export type AppLocale = 'en' | 'hi';

export interface DownloadPackage {
  id: string;
  label: string;
  quality: MediaQuality;
  format: string;
  codec: string;
  audio: string;
  sizeMB: number;
  sizeLabel: string;
  checksum: string;
  extension: 'm3u' | 'json' | 'srt';
}

export interface EpisodeItem {
  number: number;
  title: string;
  duration: string;
  season: number;
}

export interface MediaItem {
  id: string;
  slug: string;
  title: string;
  titleHi: string;
  category: MediaCategory;
  genres: string[];
  year: number;
  rating: number;
  duration: string;
  director: string;
  cast: string[];
  languages: MediaLanguage[];
  maxQuality: MediaQuality;
  licenseNote: string;
  synopsis: string;
  synopsisHi: string;
  posterUrl: string;
  backdropUrl: string;
  accentHex: string;
  featured?: boolean;
  trendingScore: number;
  downloads: DownloadPackage[];
  episodes?: EpisodeItem[];
}

export interface UserComment {
  id: string;
  mediaId: string;
  author: string;
  rating: number;
  text: string;
  createdAt: string;
  likes: number;
  userOwned?: boolean;
}

export interface FilterState {
  query: string;
  category: 'all' | MediaCategory;
  genre: string;
  quality: 'all' | MediaQuality;
  language: 'all' | MediaLanguage;
  year: 'all' | string;
  sort: SortOption;
}
