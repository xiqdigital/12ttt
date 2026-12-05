import {INITIAL_CATALOG, SEEDED_COMMENTS} from '../data/catalog.ts';
import type {
  AppLocale,
  DownloadPackage,
  FilterState,
  MediaCategory,
  MediaItem,
  MediaLanguage,
  MediaQuality,
  SortOption,
  ThemeMode,
  UserComment,
} from '../types.ts';

const COMMENTS_STORAGE_KEY = 'cinevault_xr_comments_v1';
const THEME_STORAGE_KEY = 'cinevault_xr_theme_v1';
const LOCALE_STORAGE_KEY = 'cinevault_xr_locale_v1';

type StoreListener = () => void;

export class CatalogStore {
  readonly items: MediaItem[] = INITIAL_CATALOG;
  private comments: UserComment[] = [];
  private listeners = new Set<StoreListener>();

  filters: FilterState = {
    query: '',
    category: 'all',
    genre: 'all',
    quality: 'all',
    language: 'all',
    year: 'all',
    sort: 'trending',
  };

  selectedId: string = INITIAL_CATALOG[0].id;
  modalOpen = false;
  theme: ThemeMode = 'dark';
  locale: AppLocale = 'en';
  lastDownloadMessage = '';
  totalDownloadsSession = 0;

  constructor() {
    this.comments = this.loadComments();
    this.theme = this.loadTheme();
    this.locale = this.loadLocale();
    this.applyThemeToDocument();
    this.readInitialUrlQuery();
  }

  private readInitialUrlQuery(): void {
    try {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('q');
      const cat = params.get('category');
      if (q) this.filters.query = q;
      if (
        cat === 'movie' ||
        cat === 'web-series' ||
        cat === 'tv-series' ||
        cat === 'anime'
      ) {
        this.filters.category = cat;
      }
    } catch {
      // Ignore invalid URL environments
    }
  }

  private loadComments(): UserComment[] {
    try {
      const raw = localStorage.getItem(COMMENTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as UserComment[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fall back to seeded comments
    }
    return [...SEEDED_COMMENTS];
  }

  private saveComments(): void {
    try {
      localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(this.comments));
    } catch {
      // Ignore storage quota issues
    }
  }

  private loadTheme(): ThemeMode {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Default dark mode
    }
    return 'dark';
  }

  private loadLocale(): AppLocale {
    try {
      const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved === 'hi' || saved === 'en') return saved;
    } catch {
      // Default en
    }
    return 'en';
  }

  private applyThemeToDocument(): void {
    const html = document.documentElement;
    if (this.theme === 'dark') {
      html.classList.add('dark');
      html.classList.remove('light');
    } else {
      html.classList.add('light');
      html.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        this.theme === 'dark' ? '#090b10' : '#f6f7f9',
      );
    }
  }

  subscribe(listener: StoreListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  getAllGenres(): string[] {
    const set = new Set<string>();
    for (const item of this.items) {
      for (const genre of item.genres) set.add(genre);
    }
    return Array.from(set).sort();
  }

  getAllYears(): string[] {
    const set = new Set<string>();
    for (const item of this.items) set.add(String(item.year));
    return Array.from(set).sort((a, b) => Number(b) - Number(a));
  }

  getSelectedItem(): MediaItem {
    return (
      this.items.find((item) => item.id === this.selectedId) ?? this.items[0]
    );
  }

  getFeaturedItem(): MediaItem {
    return this.items.find((item) => item.featured) ?? this.items[0];
  }

  getFilteredItems(): MediaItem[] {
    const q = this.filters.query.trim().toLowerCase();

    const filtered = this.items.filter((item) => {
      if (
        this.filters.category !== 'all' &&
        item.category !== this.filters.category
      ) {
        return false;
      }
      if (
        this.filters.genre !== 'all' &&
        !item.genres.includes(this.filters.genre)
      ) {
        return false;
      }
      if (
        this.filters.quality !== 'all' &&
        !item.downloads.some((dl) => dl.quality === this.filters.quality)
      ) {
        return false;
      }
      if (
        this.filters.language !== 'all' &&
        !item.languages.includes(this.filters.language)
      ) {
        return false;
      }
      if (
        this.filters.year !== 'all' &&
        String(item.year) !== this.filters.year
      ) {
        return false;
      }
      if (q) {
        const haystack = [
          item.title,
          item.titleHi,
          item.director,
          item.category,
          ...item.genres,
          ...item.cast,
          ...item.languages,
          item.synopsis,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    switch (this.filters.sort) {
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        sorted.sort((a, b) => b.year - a.year || b.rating - a.rating);
        break;
      case 'size-asc':
        sorted.sort(
          (a, b) =>
            Math.min(...a.downloads.map((d) => d.sizeMB)) -
            Math.min(...b.downloads.map((d) => d.sizeMB)),
        );
        break;
      case 'trending':
      default:
        sorted.sort((a, b) => b.trendingScore - a.trendingScore);
        break;
    }

    return sorted;
  }

  setFilter<K extends keyof FilterState>(key: K, value: FilterState[K]): void {
    if (this.filters[key] === value) return;
    this.filters[key] = value;
    const filtered = this.getFilteredItems();
    if (
      filtered.length > 0 &&
      !filtered.some((item) => item.id === this.selectedId)
    ) {
      this.selectedId = filtered[0].id;
    }
    this.emit();
  }

  setCategory(category: 'all' | MediaCategory): void {
    this.setFilter('category', category);
  }

  setQuality(quality: 'all' | MediaQuality): void {
    this.setFilter('quality', quality);
  }

  setLanguageFilter(language: 'all' | MediaLanguage): void {
    this.setFilter('language', language);
  }

  setSort(sort: SortOption): void {
    this.setFilter('sort', sort);
  }

  resetFilters(): void {
    this.filters = {
      query: '',
      category: 'all',
      genre: 'all',
      quality: 'all',
      language: 'all',
      year: 'all',
      sort: 'trending',
    };
    this.emit();
  }

  selectItem(id: string, openModal = false): void {
    this.selectedId = id;
    if (openModal) this.modalOpen = true;
    this.emit();
  }

  closeModal(): void {
    if (!this.modalOpen) return;
    this.modalOpen = false;
    this.emit();
  }

  toggleTheme(): void {
    this.theme = this.theme === 'dark' ? 'light' : 'dark';
    this.applyThemeToDocument();
    try {
      localStorage.setItem(THEME_STORAGE_KEY, this.theme);
    } catch {
      // Ignore
    }
    this.emit();
  }

  toggleLocale(): void {
    this.locale = this.locale === 'en' ? 'hi' : 'en';
    document.documentElement.lang = this.locale;
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, this.locale);
    } catch {
      // Ignore
    }
    this.emit();
  }

  getCommentsFor(mediaId: string): UserComment[] {
    return this.comments
      .filter((c) => c.mediaId === mediaId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }

  addComment(
    mediaId: string,
    author: string,
    rating: number,
    text: string,
  ): UserComment | null {
    const cleanText = text.trim();
    if (!cleanText) return null;
    const cleanAuthor = author.trim() || 'Cinema Guest';
    const clampedRating = Math.max(1, Math.min(5, Math.round(rating)));

    const entry: UserComment = {
      id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      mediaId,
      author: cleanAuthor,
      rating: clampedRating,
      text: cleanText,
      createdAt: new Date().toISOString(),
      likes: 0,
      userOwned: true,
    };

    this.comments.unshift(entry);
    this.saveComments();
    this.emit();
    return entry;
  }

  likeComment(commentId: string): void {
    const found = this.comments.find((c) => c.id === commentId);
    if (!found) return;
    found.likes += 1;
    this.saveComments();
    this.emit();
  }

  deleteComment(commentId: string): void {
    const next = this.comments.filter((c) => c.id !== commentId);
    if (next.length === this.comments.length) return;
    this.comments = next;
    this.saveComments();
    this.emit();
  }

  /**
   * Triggers a real, legally safe offline media playlist / subtitle pack download
   * containing verified metadata, chapter cues, and SHA-256 checksum details.
   */
  triggerDownload(
    item: MediaItem,
    pkg: DownloadPackage,
    episodeLabel?: string,
  ): string {
    const safeSlug = item.slug.replace(/[^a-z0-9-]/gi, '_');
    const epPart = episodeLabel
      ? `_${episodeLabel.replace(/[^a-z0-9]/gi, '')}`
      : '';
    const filename = `${safeSlug}${epPart}_${pkg.quality.replace(/\s+/g, '')}.${pkg.extension}`;

    let content = '';
    let mime = 'text/plain;charset=utf-8';

    if (pkg.extension === 'srt') {
      content = [
        '1',
        '00:00:01,000 --> 00:00:05,500',
        `${item.title} (${item.year}) — CineVault XR Verified Subtitle Pack`,
        '',
        '2',
        '00:00:06,000 --> 00:00:11,000',
        `Audio Tracks: ${item.languages.join(', ')} | Director: ${item.director}`,
        '',
        '3',
        '00:00:12,000 --> 00:00:18,000',
        item.synopsis,
        '',
      ].join('\n');
    } else {
      mime = 'audio/x-mpegurl;charset=utf-8';
      const epLines =
        item.episodes && item.episodes.length > 0
          ? item.episodes
              .map(
                (ep) =>
                  `#EXTINF:-1,S0${ep.season}E0${ep.number} - ${ep.title} (${ep.duration})\n# Track: ${pkg.quality} ${pkg.codec} | Audio: ${pkg.audio}`,
              )
              .join('\n')
          : `#EXTINF:-1,${item.title} (${item.year}) [${pkg.quality} ${pkg.codec}]\n# Audio: ${pkg.audio}`;

      content = [
        '#EXTM3U',
        `#EXT-X-TITLE:${item.title} (${item.titleHi})`,
        `#EXT-X-CATEGORY:${item.category.toUpperCase()}`,
        `#EXT-X-LICENSE:${item.licenseNote}`,
        `#EXT-X-PACKAGE:${pkg.label} | ${pkg.sizeLabel}`,
        `#EXT-X-SHA256:${pkg.checksum}`,
        episodeLabel ? `#EXT-X-SELECTED-EPISODE:${episodeLabel}` : '',
        epLines,
        '',
      ]
        .filter(Boolean)
        .join('\n');
    }

    const blob = new Blob([content], {type: mime});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);

    this.totalDownloadsSession += 1;
    this.lastDownloadMessage = `${item.title} — ${pkg.label}`;
    this.emit();
    return filename;
  }
}

export const catalogStore = new CatalogStore();
