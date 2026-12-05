import type {AppLocale, MediaCategory} from '../types.ts';

export interface UIStrings {
  navAll: string;
  navMovies: string;
  navWebSeries: string;
  navTvSeries: string;
  navAnime: string;
  enterXrCta: string;
  heroWatchDetails: string;
  heroQuickDownload: string;
  searchPlaceholder: string;
  allGenres: string;
  allQualities: string;
  allLanguages: string;
  allYears: string;
  sortTrending: string;
  sortRating: string;
  sortNewest: string;
  sortSize: string;
  resetFilters: string;
  darkMode: string;
  lightMode: string;
  catalogHeading: string;
  resultsLabel: (count: number) => string;
  viewDetails: string;
  quickDownload: string;
  emptyHeading: string;
  emptyBody: string;
  downloadsTitle: string;
  downloadsSubtitle: string;
  episodesTitle: string;
  downloadBtn: string;
  commentsTitle: string;
  yourNamePlaceholder: string;
  yourCommentPlaceholder: string;
  postCommentBtn: string;
  helpfulBtn: string;
  deleteBtn: string;
  noCommentsYet: string;
  directorLabel: string;
  audioLabel: string;
  runtimeLabel: string;
  footerCopy: string;
  toastDownloaded: (title: string, label: string) => string;
  toastCommentAdded: string;
}

const EN: UIStrings = {
  navAll: 'All Titles',
  navMovies: 'Movies',
  navWebSeries: 'Web Series',
  navTvSeries: 'TV Series',
  navAnime: 'Anime',
  enterXrCta: 'Enter XR Cinema',
  heroWatchDetails: 'Inspect & Download',
  heroQuickDownload: 'Fast 1080p Pack',
  searchPlaceholder: 'Search movies, web series, TV shows, anime, director...',
  allGenres: 'All Genres',
  allQualities: 'All Qualities',
  allLanguages: 'All Languages',
  allYears: 'All Years',
  sortTrending: 'Trending',
  sortRating: 'Top Rated',
  sortNewest: 'Newest First',
  sortSize: 'Smallest Size',
  resetFilters: 'Reset',
  darkMode: 'Dark Mode',
  lightMode: 'Light Mode',
  catalogHeading: 'Curated Cinema Catalog',
  resultsLabel: (n) => `${n} ${n === 1 ? 'title' : 'titles'} available`,
  viewDetails: 'Details & Reviews',
  quickDownload: 'Download',
  emptyHeading: 'No matching titles found',
  emptyBody: 'Try broadening your search keyword or clearing active filters.',
  downloadsTitle: 'Multi-Quality Download Packs',
  downloadsSubtitle: 'Verified offline playlist & metadata packs (4K / 1080p / 720p Mobile)',
  episodesTitle: 'Episodes',
  downloadBtn: 'Download',
  commentsTitle: 'User Reviews & Comments',
  yourNamePlaceholder: 'Your name',
  yourCommentPlaceholder: 'Share your review on video quality, audio sync, or storyline...',
  postCommentBtn: 'Post Comment',
  helpfulBtn: 'Helpful',
  deleteBtn: 'Delete',
  noCommentsYet: 'Be the first to leave a review for this title.',
  directorLabel: 'Creator / Director',
  audioLabel: 'Audio Tracks',
  runtimeLabel: 'Runtime / Format',
  footerCopy: 'CineVault XR — Fast mobile-first dark cinema archive & WebXR spatial theater.',
  toastDownloaded: (title, label) => `Started download: ${title} (${label})`,
  toastCommentAdded: 'Your comment has been published.',
};

const HI: UIStrings = {
  navAll: 'सभी टाइटल',
  navMovies: 'मूवीज़',
  navWebSeries: 'वेब सीरीज़',
  navTvSeries: 'टीवी सीरीज़',
  navAnime: 'एनिमे',
  enterXrCta: 'XR सिनेमा खोलें',
  heroWatchDetails: 'विवरण और डाउनलोड',
  heroQuickDownload: '1080p पैक डाउनलोड',
  searchPlaceholder: 'मूवी, वेब सीरीज़, टीवी शो या एनिमे खोजें...',
  allGenres: 'सभी शैली',
  allQualities: 'सभी क्वालिटी',
  allLanguages: 'सभी भाषाएँ',
  allYears: 'सभी वर्ष',
  sortTrending: 'ट्रेंडिंग',
  sortRating: 'टॉप रेटेड',
  sortNewest: 'नवीनतम',
  sortSize: 'कम फ़ाइल साइज़',
  resetFilters: 'रीसेट',
  darkMode: 'डार्क मोड',
  lightMode: 'लाइट मोड',
  catalogHeading: 'प्रमुख सिनेमा कैटलॉग',
  resultsLabel: (n) => `${n} टाइटल उपलब्ध हैं`,
  viewDetails: 'विवरण व कमेंट्स',
  quickDownload: 'डाउनलोड',
  emptyHeading: 'कोई टाइटल नहीं मिला',
  emptyBody: 'कृपया खोज शब्द बदलें या सभी फ़िल्टर रीसेट करें।',
  downloadsTitle: 'मल्टी-क्वालिटी डाउनलोड लिंक',
  downloadsSubtitle: 'सत्यापित ऑफ़लाइन पैक (4K UHD / 1080p / 720p मोबाइल फ़ास्ट)',
  episodesTitle: 'एपिसोड चुनें',
  downloadBtn: 'डाउनलोड करें',
  commentsTitle: 'यूज़र कमेंट्स और रिव्यू',
  yourNamePlaceholder: 'आपका नाम',
  yourCommentPlaceholder: 'वीडियो क्वालिटी, ऑडियो या कहानी के बारे में अपनी राय लिखें...',
  postCommentBtn: 'कमेंट जोड़ें',
  helpfulBtn: 'उपयोगी',
  deleteBtn: 'हटाएँ',
  noCommentsYet: 'इस टाइटल पर पहला रिव्यू लिखने वाले बनें।',
  directorLabel: 'निर्देशक / निर्माता',
  audioLabel: 'ऑडियो भाषाएँ',
  runtimeLabel: 'अवधि / फ़ॉर्मेट',
  footerCopy: 'CineVault XR — तेज़ मोबाइल डार्क-मोड सिनेमा पोर्टल और WebXR थिएटर।',
  toastDownloaded: (title, label) => `डाउनलोड शुरू: ${title} (${label})`,
  toastCommentAdded: 'आपका कमेंट सफलतापूर्वक जुड़ गया है।',
};

export function getStrings(locale: AppLocale): UIStrings {
  return locale === 'hi' ? HI : EN;
}

export function getCategoryLabel(
  category: MediaCategory,
  locale: AppLocale,
): string {
  const s = getStrings(locale);
  switch (category) {
    case 'movie':
      return s.navMovies;
    case 'web-series':
      return s.navWebSeries;
    case 'tv-series':
      return s.navTvSeries;
    case 'anime':
      return s.navAnime;
  }
}
