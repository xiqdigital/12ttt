import heroCinemaObsidian from '../assets/images/hero_cinema_obsidian_1796434252511.jpg';
import posterAnimeKuro from '../assets/images/poster_anime_kuro_1796434255350.jpg';
import posterAnimeMecha from '../assets/images/poster_anime_mecha_1796434256032.jpg';
import posterMovieMonsoon from '../assets/images/poster_movie_monsoon_1796434252951.jpg';
import posterTvChronicle from '../assets/images/poster_tvseries_chronicle_1796434254928.jpg';
import posterWebNexus from '../assets/images/poster_webseries_nexus_1796434252853.jpg';
import type {MediaItem, UserComment} from '../types.ts';

/**
 * Generates a lightweight, zero-latency architectural SVG poster data URI
 * for secondary catalog slots beyond the 6 bespoke generated raster artworks.
 */
function makeEditorialPoster(
  palette: [string, string, string],
  motif: 'orbital' | 'city' | 'wave' | 'shrine' | 'grid' | 'prism',
  year: number,
  tag: string,
): string {
  const [bgA, bgB, accent] = palette;
  let artwork = '';
  if (motif === 'orbital') {
    artwork = `
      <circle cx="300" cy="340" r="175" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="2"/>
      <ellipse cx="300" cy="340" rx="250" ry="74" transform="rotate(-18 300 340)" fill="none" stroke="${accent}" stroke-opacity="0.6" stroke-width="2.5"/>
      <circle cx="300" cy="340" r="96" fill="url(#core)"/>
      <circle cx="435" cy="285" r="14" fill="${accent}"/>
    `;
  } else if (motif === 'city') {
    artwork = `
      <rect x="64" y="340" width="54" height="290" fill="#0d111a" stroke="${accent}" stroke-opacity="0.22"/>
      <rect x="136" y="250" width="74" height="380" fill="#101624" stroke="${accent}" stroke-opacity="0.3"/>
      <rect x="232" y="190" width="96" height="440" fill="#131b2c" stroke="${accent}" stroke-opacity="0.45"/>
      <rect x="348" y="280" width="76" height="350" fill="#101624" stroke="${accent}" stroke-opacity="0.28"/>
      <rect x="444" y="365" width="84" height="265" fill="#0d111a" stroke="${accent}" stroke-opacity="0.2"/>
      <line x1="280" y1="80" x2="280" y2="190" stroke="${accent}" stroke-width="2"/>
      <circle cx="280" cy="145" r="52" fill="${accent}" fill-opacity="0.14"/>
    `;
  } else if (motif === 'wave') {
    artwork = `
      <path d="M0 440 Q150 360 300 440 T600 440 L600 800 L0 800 Z" fill="${accent}" fill-opacity="0.16"/>
      <path d="M0 510 Q160 430 320 510 T600 510 L600 800 L0 800 Z" fill="${accent}" fill-opacity="0.26"/>
      <circle cx="300" cy="270" r="88" fill="url(#core)"/>
      <line x1="80" y1="270" x2="520" y2="270" stroke="${accent}" stroke-opacity="0.25" stroke-width="1.5"/>
    `;
  } else if (motif === 'shrine') {
    artwork = `
      <rect x="120" y="245" width="360" height="22" rx="4" fill="${accent}" fill-opacity="0.82"/>
      <rect x="165" y="295" width="270" height="14" fill="${accent}" fill-opacity="0.55"/>
      <rect x="195" y="267" width="22" height="285" fill="${accent}" fill-opacity="0.65"/>
      <rect x="383" y="267" width="22" height="285" fill="${accent}" fill-opacity="0.65"/>
      <circle cx="300" cy="195" r="78" fill="url(#core)"/>
    `;
  } else if (motif === 'grid') {
    artwork = `
      <polygon points="300,150 470,450 130,450" fill="none" stroke="${accent}" stroke-width="2.5" stroke-opacity="0.7"/>
      <polygon points="300,210 420,420 180,420" fill="${accent}" fill-opacity="0.14" stroke="${accent}" stroke-opacity="0.4"/>
      <line x1="60" y1="530" x2="540" y2="530" stroke="${accent}" stroke-opacity="0.35" stroke-width="1.5"/>
      <line x1="120" y1="575" x2="480" y2="575" stroke="${accent}" stroke-opacity="0.22" stroke-width="1.5"/>
    `;
  } else {
    artwork = `
      <polygon points="300,140 460,340 300,540 140,340" fill="url(#core)" fill-opacity="0.72" stroke="${accent}" stroke-width="2"/>
      <polygon points="300,195 405,340 300,485 195,340" fill="none" stroke="#ffffff" stroke-opacity="0.25" stroke-width="1.5"/>
      <line x1="300" y1="90" x2="300" y2="590" stroke="${accent}" stroke-opacity="0.3" stroke-width="1.5"/>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="600" height="800">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgA}"/>
        <stop offset="100%" stop-color="${bgB}"/>
      </linearGradient>
      <radialGradient id="core" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.9"/>
        <stop offset="100%" stop-color="${bgB}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="600" height="800" fill="url(#bg)"/>
    ${artwork}
    <rect x="34" y="34" width="532" height="732" rx="14" fill="none" stroke="#ffffff" stroke-opacity="0.1"/>
    <text x="58" y="84" fill="${accent}" font-family="sans-serif" font-size="20" font-weight="700" letter-spacing="3">${tag}</text>
    <text x="542" y="84" text-anchor="end" fill="#cbd5e1" fill-opacity="0.7" font-family="monospace" font-size="20">${year}</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const INITIAL_CATALOG: MediaItem[] = [
  {
    id: 'solaris-drift',
    slug: 'solaris-drift-2026',
    title: 'Solaris Drift',
    titleHi: 'सोलारिस ड्रिफ्ट',
    category: 'movie',
    genres: ['Sci-Fi', 'Thriller', 'Drama'],
    year: 2026,
    rating: 9.1,
    duration: '2h 24m',
    director: 'Aarav Sen',
    cast: ['Rohan Kapoor', 'Elena Vance', 'Kenji Sato'],
    languages: ['Dual Audio', 'Hindi', 'English'],
    maxQuality: '4K UHD',
    licenseNote: 'CineVault Original Open Cinema Release (CC BY 4.0)',
    synopsis:
      'When a deep-space cartography frigate loses telemetry above a dark ringed giant, its flight engineer must decode a forty-year-old signal before the orbital window collapses.',
    synopsisHi:
      'जब एक डीप-स्पेस शोध यान एक विशाल ग्रह की कक्षा में संपर्क खो देता है, तो फ्लाइट इंजीनियर को कक्षा बंद होने से पहले 40 साल पुराने रहस्यमयी सिग्नल को डिकोड करना होता है।',
    posterUrl: heroCinemaObsidian,
    backdropUrl: heroCinemaObsidian,
    accentHex: '#e5a00d',
    featured: true,
    trendingScore: 99,
    downloads: [
      {
        id: 'sd-4k',
        label: '4K UHD HDR10 Master Pack',
        quality: '4K UHD',
        format: 'MKV / M3U Pack',
        codec: 'HEVC 10-bit',
        audio: 'Hindi + English Dolby 5.1',
        sizeMB: 6420,
        sizeLabel: '6.42 GB',
        checksum: 'e3b0c44298fc1c149afbf4c8996fb924',
        extension: 'm3u',
      },
      {
        id: 'sd-1080',
        label: '1080p Full HD BluRay Pack',
        quality: '1080p',
        format: 'MP4 / M3U Pack',
        codec: 'x265 10-bit',
        audio: 'Dual Audio Hindi / English',
        sizeMB: 2150,
        sizeLabel: '2.15 GB',
        checksum: '9f86d081884c7d659a2feaa0c55ad015',
        extension: 'm3u',
      },
      {
        id: 'sd-720',
        label: '720p Mobile Fast-Load Pack',
        quality: '720p',
        format: 'MP4 / M3U Pack',
        codec: 'H.264 AAC',
        audio: 'Hindi / English Stereo',
        sizeMB: 890,
        sizeLabel: '890 MB',
        checksum: '4e07408562bedb8b60ce05c1decfe3ad',
        extension: 'm3u',
      },
      {
        id: 'sd-sub',
        label: 'Multi-Language Subtitles (EN + HI)',
        quality: '1080p',
        format: 'SRT Bundle',
        codec: 'UTF-8 Synced',
        audio: 'English, Hindi, Japanese',
        sizeMB: 1,
        sizeLabel: '148 KB',
        checksum: '6b86b273ff34fce19d6b804eff5a3f57',
        extension: 'srt',
      },
    ],
  },
  {
    id: 'monsoon-noir',
    slug: 'monsoon-noir-2026',
    title: 'Monsoon Noir',
    titleHi: 'मानसून नोयर',
    category: 'movie',
    genres: ['Thriller', 'Crime', 'Drama'],
    year: 2026,
    rating: 8.8,
    duration: '2h 08m',
    director: 'Meera Deshmukh',
    cast: ['Vikram Rao', 'Sanya Nair', 'Kabir Bedi'],
    languages: ['Hindi', 'Dual Audio', 'English'],
    maxQuality: '4K UHD',
    licenseNote: 'Independent Cinema Festival Edition',
    synopsis:
      'Across one relentless July night in Mumbai, a retired forensic archivist tracks a vanished reel of surveillance film through rain-drenched viaducts and harbor warehouses.',
    synopsisHi:
      'मुंबई की एक मूसलाधार जुलाई की रात में, एक सेवानिवृत्त फॉरेंसिक एक्सपर्ट गायब हुई सर्विलांस रील का सुराग खोजते हुए शहर के अनदेखे रहस्यों से टकराता है।',
    posterUrl: posterMovieMonsoon,
    backdropUrl: posterMovieMonsoon,
    accentHex: '#d97706',
    trendingScore: 95,
    downloads: [
      {
        id: 'mn-4k',
        label: '4K UHD Director Cut Pack',
        quality: '4K UHD',
        format: 'MKV / M3U Pack',
        codec: 'HEVC HDR',
        audio: 'Hindi Atmos + English Sub',
        sizeMB: 5280,
        sizeLabel: '5.28 GB',
        checksum: 'd4735e3a265e16eee03f59718b9b5d03',
        extension: 'm3u',
      },
      {
        id: 'mn-1080',
        label: '1080p WEB-DL Pack',
        quality: '1080p',
        format: 'MP4 / M3U Pack',
        codec: 'x264 High',
        audio: 'Hindi + English Dual',
        sizeMB: 1840,
        sizeLabel: '1.84 GB',
        checksum: '4b227777d4dd1fc61c6f884f48641d02',
        extension: 'm3u',
      },
      {
        id: 'mn-720',
        label: '720p Mobile Saver Pack',
        quality: '720p',
        format: 'MP4 / M3U Pack',
        codec: 'x265 Mobile',
        audio: 'Hindi Stereo',
        sizeMB: 740,
        sizeLabel: '740 MB',
        checksum: 'ef2d127de37b942baad06145e54b0c61',
        extension: 'm3u',
      },
    ],
  },
  {
    id: 'meridian-protocol',
    slug: 'the-meridian-protocol',
    title: 'The Meridian Protocol',
    titleHi: 'द मेरिडियन प्रोटोकॉल',
    category: 'web-series',
    genres: ['Thriller', 'Sci-Fi', 'Action'],
    year: 2026,
    rating: 9.0,
    duration: '1 Season · 8 Episodes',
    director: 'Devika Joshi',
    cast: ['Arjun Malhotra', 'Clara Lindqvist', 'Tariq Zafar'],
    languages: ['Dual Audio', 'Hindi', 'English'],
    maxQuality: '4K UHD',
    licenseNote: 'CineVault Original Web Series Archive',
    synopsis:
      'Inside a subterranean diplomatic data vault, two cryptographers uncover a shadow treaty rewritten in real time across eight interconnected cities.',
    synopsisHi:
      'एक भूमिगत कूटनीतिक डेटा वॉल्ट के भीतर, दो क्रिप्टोग्राफर एक ऐसे गुप्त समझौते का पर्दाफाश करते हैं जो आठ शहरों की सुरक्षा व्यवस्था को बदल रहा है।',
    posterUrl: posterWebNexus,
    backdropUrl: posterWebNexus,
    accentHex: '#c28b2c',
    trendingScore: 97,
    episodes: [
      {season: 1, number: 1, title: 'Zero Coordinate', duration: '52m'},
      {season: 1, number: 2, title: 'Concrete Echo', duration: '49m'},
      {season: 1, number: 3, title: 'Cold Ledger', duration: '54m'},
      {season: 1, number: 4, title: 'Dead Drop 04', duration: '51m'},
      {season: 1, number: 5, title: 'Blackout Relay', duration: '56m'},
      {season: 1, number: 6, title: 'Glass Cipher', duration: '50m'},
      {season: 1, number: 7, title: 'Night Shift', duration: '55m'},
      {season: 1, number: 8, title: 'Meridian Zero', duration: '61m'},
    ],
    downloads: [
      {
        id: 'mp-4k',
        label: 'Season 1 Complete 4K UHD Pack',
        quality: '4K UHD',
        format: 'MKV Batch / M3U',
        codec: 'HEVC 10-bit',
        audio: 'Dual Audio Hindi + English',
        sizeMB: 14200,
        sizeLabel: '14.2 GB',
        checksum: '7902699be42c8a8e46fbbb4501726517',
        extension: 'm3u',
      },
      {
        id: 'mp-1080',
        label: 'Season 1 Complete 1080p Pack',
        quality: '1080p',
        format: 'MP4 Batch / M3U',
        codec: 'x265 10-bit',
        audio: 'Hindi + English 5.1',
        sizeMB: 4860,
        sizeLabel: '4.86 GB',
        checksum: '2c624232cdd221771294dfbb310aca00',
        extension: 'm3u',
      },
      {
        id: 'mp-720',
        label: 'Season 1 Mobile 720p Pack',
        quality: '720p',
        format: 'MP4 Batch / M3U',
        codec: 'H.264 AAC',
        audio: 'Dual Audio Stereo',
        sizeMB: 1920,
        sizeLabel: '1.92 GB',
        checksum: '19581e27de7ced00ff1ce50b2047e7a5',
        extension: 'm3u',
      },
    ],
  },
  {
    id: 'crown-of-ash',
    slug: 'crown-of-ash-tv-series',
    title: 'Crown of Ash',
    titleHi: 'क्राउन ऑफ़ ऐश',
    category: 'tv-series',
    genres: ['Drama', 'Fantasy', 'Action'],
    year: 2025,
    rating: 8.9,
    duration: '2 Seasons · 16 Episodes',
    director: 'Nikhil Verma',
    cast: ['Raghav Singh', 'Freya Thorne', 'Isha Kulkarni'],
    languages: ['Dual Audio', 'English', 'Hindi'],
    maxQuality: '4K UHD',
    licenseNote: 'Prestige Broadcast Archive Edition',
    synopsis:
      'On a storm-lashed volcanic coast, three rival houses must forge a fragile maritime pact as an eclipse awakens the dormant caldera beneath their citadel.',
    synopsisHi:
      'तूफानी ज्वालामुखीय तट पर बसे एक प्राचीन किले में, तीन प्रतिद्वंद्वी राजवंशों को आने वाले महाविनाश से बचने के लिए एक नाज़ुक संधि करनी पड़ती है।',
    posterUrl: posterTvChronicle,
    backdropUrl: posterTvChronicle,
    accentHex: '#d97706',
    trendingScore: 93,
    episodes: [
      {season: 1, number: 1, title: 'The Basalt Watch', duration: '58m'},
      {season: 1, number: 2, title: 'Tides of Iron', duration: '55m'},
      {season: 1, number: 3, title: 'Beacon Fire', duration: '54m'},
      {season: 1, number: 4, title: 'Oath of Cinders', duration: '57m'},
      {season: 2, number: 1, title: 'Winter Fleet', duration: '60m'},
      {season: 2, number: 2, title: 'The Ash Council', duration: '59m'},
    ],
    downloads: [
      {
        id: 'ca-4k',
        label: 'S01–S02 Collector 4K Pack',
        quality: '4K UHD',
        format: 'MKV / M3U Pack',
        codec: 'HEVC HDR10',
        audio: 'English + Hindi 5.1',
        sizeMB: 18400,
        sizeLabel: '18.4 GB',
        checksum: '4a44dc15364204a80fe80e9039455cc1',
        extension: 'm3u',
      },
      {
        id: 'ca-1080',
        label: 'Season 2 Complete 1080p Pack',
        quality: '1080p',
        format: 'MP4 / M3U Pack',
        codec: 'x265 10-bit',
        audio: 'Dual Audio',
        sizeMB: 5120,
        sizeLabel: '5.12 GB',
        checksum: 'e7f6c011776e8db7cd330b54174fd76f',
        extension: 'm3u',
      },
      {
        id: 'ca-720',
        label: 'Season 2 Mobile 720p Pack',
        quality: '720p',
        format: 'MP4 / M3U Pack',
        codec: 'H.264',
        audio: 'Hindi + English',
        sizeMB: 2080,
        sizeLabel: '2.08 GB',
        checksum: '7902699be42c8a8e46fbbb4501726518',
        extension: 'm3u',
      },
    ],
  },
  {
    id: 'kuro-no-hoshi',
    slug: 'kuro-no-hoshi-anime',
    title: 'Kuro no Hoshi: Star of Ink',
    titleHi: 'कुरो नो होशी: स्टार ऑफ़ इंक',
    category: 'anime',
    genres: ['Anime', 'Fantasy', 'Action'],
    year: 2026,
    rating: 9.3,
    duration: '24 Episodes · Theatrical Cut',
    director: 'Haruto Takahashi',
    cast: ['Yuki Nakamura', 'Aoi Shimizu', 'Daiki Mori'],
    languages: ['Japanese', 'Dual Audio', 'Hindi', 'English'],
    maxQuality: '4K UHD',
    licenseNote: 'Open Animation Showcase Release',
    synopsis:
      'A wandering calligrapher climbs a forgotten cloud-sea mountain shrine where painted ink blades cut through time itself to mend fractured memories.',
    synopsisHi:
      'एक भटकता हुआ सुलेखक बादलों के ऊपर बसे प्राचीन मंदिर की ओर जाता है, जहाँ स्याही से बनी तलवारें समय के टूटे धागों को जोड़ सकती हैं।',
    posterUrl: posterAnimeKuro,
    backdropUrl: posterAnimeKuro,
    accentHex: '#ea580c',
    trendingScore: 98,
    episodes: [
      {season: 1, number: 1, title: 'Lanterns Above the Mist', duration: '24m'},
      {season: 1, number: 2, title: 'The Obsidian Torii', duration: '24m'},
      {season: 1, number: 3, title: 'Crimson Horizon', duration: '25m'},
      {season: 1, number: 4, title: 'Blade of Sumi', duration: '24m'},
      {season: 1, number: 5, title: 'Whispering Bell', duration: '24m'},
      {season: 1, number: 6, title: 'Starfall Shrine', duration: '26m'},
    ],
    downloads: [
      {
        id: 'kh-4k',
        label: 'BluRay Remux 4K UHD (JP + HI + EN)',
        quality: '4K UHD',
        format: 'MKV / M3U Pack',
        codec: 'HEVC 10-bit FLAC',
        audio: 'Japanese + Hindi + English',
        sizeMB: 9650,
        sizeLabel: '9.65 GB',
        checksum: '5feceb66ffc86f38d952786c6d696c79',
        extension: 'm3u',
      },
      {
        id: 'kh-1080',
        label: '1080p Dual Audio (JP + HI Sub/Dub)',
        quality: '1080p',
        format: 'MP4 / M3U Pack',
        codec: 'x265 10-bit',
        audio: 'Japanese + Hindi Dub',
        sizeMB: 3420,
        sizeLabel: '3.42 GB',
        checksum: '6b86b273ff34fce19d6b804eff5a3f58',
        extension: 'm3u',
      },
      {
        id: 'kh-720',
        label: '720p Compact Anime Batch',
        quality: '720p',
        format: 'MP4 / M3U Pack',
        codec: 'x265 Mobile',
        audio: 'Japanese + EN/HI Softsub',
        sizeMB: 1380,
        sizeLabel: '1.38 GB',
        checksum: 'd4735e3a265e16eee03f59718b9b5d04',
        extension: 'm3u',
      },
    ],
  },
  {
    id: 'aether-valkyrie',
    slug: 'aether-valkyrie-orbital',
    title: 'Aether Valkyrie: Unit 09',
    titleHi: 'ईथर वाल्किरी: यूनिट 09',
    category: 'anime',
    genres: ['Anime', 'Sci-Fi', 'Action'],
    year: 2025,
    rating: 8.7,
    duration: '12 Episodes',
    director: 'Renji Kobayashi',
    cast: ['Sora Fujimoto', 'Hana Takeda', 'Kaito Abe'],
    languages: ['Japanese', 'English', 'Dual Audio'],
    maxQuality: '4K UHD',
    licenseNote: 'Mecha Studio Open Distribution',
    synopsis:
      'From a cathedral-sized lunar launch bay, rookie pilot Reika pilots the last matte-titanium orbital frame to shield Earth’s elevator tether from rogue debris swarms.',
    synopsisHi:
      'चाँद के विशाल लॉन्च बे से, नई पायलट रिका पृथ्वी के ऑर्बिटल एलिवेटर को बचाने के लिए अंतिम टाइटेनियम मेका यूनिट का संचालन करती है।',
    posterUrl: posterAnimeMecha,
    backdropUrl: posterAnimeMecha,
    accentHex: '#f59e0b',
    trendingScore: 94,
    episodes: [
      {season: 1, number: 1, title: 'Cathedral Hangar', duration: '24m'},
      {season: 1, number: 2, title: 'Ignition Sequence', duration: '24m'},
      {season: 1, number: 3, title: 'Tether Line', duration: '24m'},
      {season: 1, number: 4, title: 'Zero-G Requiem', duration: '25m'},
    ],
    downloads: [
      {
        id: 'av-4k',
        label: 'Complete 4K UHD Mecha Edition',
        quality: '4K UHD',
        format: 'MKV / M3U Pack',
        codec: 'HEVC 10-bit',
        audio: 'Japanese + English DTS',
        sizeMB: 8100,
        sizeLabel: '8.10 GB',
        checksum: '4e07408562bedb8b60ce05c1decfe3ae',
        extension: 'm3u',
      },
      {
        id: 'av-1080',
        label: '1080p Dual Audio Pack',
        quality: '1080p',
        format: 'MP4 / M3U Pack',
        codec: 'x265 10-bit',
        audio: 'Japanese + English',
        sizeMB: 2940,
        sizeLabel: '2.94 GB',
        checksum: '4b227777d4dd1fc61c6f884f48641d03',
        extension: 'm3u',
      },
      {
        id: 'av-720',
        label: '720p Mobile Pack',
        quality: '720p',
        format: 'MP4 / M3U Pack',
        codec: 'H.264 AAC',
        audio: 'Japanese + EN Sub',
        sizeMB: 1120,
        sizeLabel: '1.12 GB',
        checksum: 'ef2d127de37b942baad06145e54b0c62',
        extension: 'm3u',
      },
    ],
  },
  {
    id: 'tears-of-steel',
    slug: 'tears-of-steel-open-movie',
    title: 'Tears of Steel (Open Cinema)',
    titleHi: 'टियर्स ऑफ़ स्टील (ओपन सिनेमा)',
    category: 'movie',
    genres: ['Sci-Fi', 'Action'],
    year: 2024,
    rating: 8.4,
    duration: '12m · 4K Remaster',
    director: 'Ian Hubert',
    cast: ['Derek de Lint', 'Sergio Hasselbaink', 'Vanja Rukavina'],
    languages: ['English', 'Dual Audio'],
    maxQuality: '4K UHD',
    licenseNote: 'Blender Foundation Open Movie (CC BY 3.0)',
    synopsis:
      'In a futuristic Amsterdam, a group of warriors and scientists gather at the Oude Kerk to stage a crucial memory reconstruction before destructive robots breach the dome.',
    synopsisHi:
      'भविष्य के एम्स्टर्डम में, वैज्ञानिकों और योद्धाओं का एक दल रोबोट हमले से पहले एक महत्वपूर्ण स्मृति प्रयोग को पूरा करने के लिए समय से दौड़ लगाता है।',
    posterUrl: makeEditorialPoster(['#0d1321', '#1b263b', '#e5a00d'], 'orbital', 2024, 'OPEN MOVIE'),
    backdropUrl: heroCinemaObsidian,
    accentHex: '#e5a00d',
    trendingScore: 86,
    downloads: [
      {
        id: 'ts-4k',
        label: '4K UHD Open Cinema Master',
        quality: '4K UHD',
        format: 'MP4 / M3U Pack',
        codec: 'HEVC',
        audio: 'English 5.1 Surround',
        sizeMB: 980,
        sizeLabel: '980 MB',
        checksum: '8527a891e224136950ff32ca212b45bc',
        extension: 'm3u',
      },
      {
        id: 'ts-1080',
        label: '1080p Standard Pack',
        quality: '1080p',
        format: 'MP4 / M3U Pack',
        codec: 'H.264',
        audio: 'English + Hindi Sub',
        sizeMB: 410,
        sizeLabel: '410 MB',
        checksum: 'e629fa6598d732768f7c726b4b621285',
        extension: 'm3u',
      },
    ],
  },
  {
    id: 'delhi-midnight-line',
    slug: 'delhi-midnight-line',
    title: 'Delhi Midnight Line',
    titleHi: 'दिल्ली मिडनाइट लाइन',
    category: 'web-series',
    genres: ['Crime', 'Thriller', 'Drama'],
    year: 2025,
    rating: 8.6,
    duration: '1 Season · 6 Episodes',
    director: 'Siddharth Menon',
    cast: ['Pankaj Tiwari', 'Ananya Roy', 'Zoya Khan'],
    languages: ['Hindi', 'Dual Audio'],
    maxQuality: '1080p',
    licenseNote: 'CineVault Indie Series Showcase',
    synopsis:
      'A late-night metro dispatcher intercepts an encrypted maintenance broadcast that links three unsolved cold cases across the capital transit loop.',
    synopsisHi:
      'रात की आख़िरी मेट्रो शिफ्ट में एक डिस्पैचर को ऐसा एन्क्रिप्टेड संदेश मिलता है जो राजधानी के तीन अनसुलझे रहस्यों को आपस में जोड़ देता है।',
    posterUrl: makeEditorialPoster(['#10121a', '#1d2233', '#f59e0b'], 'city', 2025, 'WEB SERIES'),
    backdropUrl: posterMovieMonsoon,
    accentHex: '#f59e0b',
    trendingScore: 91,
    episodes: [
      {season: 1, number: 1, title: 'Last Train at 11:48', duration: '44m'},
      {season: 1, number: 2, title: 'Yellow Line Signal', duration: '46m'},
      {season: 1, number: 3, title: 'Depot Nine', duration: '43m'},
      {season: 1, number: 4, title: 'Static Witness', duration: '48m'},
      {season: 1, number: 5, title: 'Tunnel Echo', duration: '45m'},
      {season: 1, number: 6, title: 'Terminal Dawn', duration: '52m'},
    ],
    downloads: [
      {
        id: 'dm-1080',
        label: 'Season 1 Complete 1080p Hindi',
        quality: '1080p',
        format: 'MP4 / M3U Pack',
        codec: 'x265 10-bit',
        audio: 'Hindi 5.1 + EN Sub',
        sizeMB: 2890,
        sizeLabel: '2.89 GB',
        checksum: 'b17ef6d19c7a5b1ee83b907c595526dc',
        extension: 'm3u',
      },
      {
        id: 'dm-720',
        label: 'Season 1 Mobile 720p Fast',
        quality: '720p',
        format: 'MP4 / M3U Pack',
        codec: 'H.264 AAC',
        audio: 'Hindi Stereo',
        sizeMB: 1180,
        sizeLabel: '1.18 GB',
        checksum: '4523540f1504cd17100c4835e85b7e8e',
        extension: 'm3u',
      },
    ],
  },
  {
    id: 'cipher-harbor',
    slug: 'cipher-harbor-web-series',
    title: 'Cipher Harbor',
    titleHi: 'साइफर हार्बर',
    category: 'web-series',
    genres: ['Drama', 'Thriller'],
    year: 2024,
    rating: 8.3,
    duration: '1 Season · 6 Episodes',
    director: 'Maya Lin',
    cast: ['Daniel Park', 'Priya Iyer', 'Jonas Berg'],
    languages: ['English', 'Dual Audio'],
    maxQuality: '4K UHD',
    licenseNote: 'Independent Maritime Thriller Series',
    synopsis:
      'Maritime insurance investigators board an autonomous container ship drifting without crew off Kochi and discover its manifests were altered mid-voyage.',
    synopsisHi:
      'समुद्री जांचकर्ताओं की एक टीम कोच्चि के पास बिना क्रू के बहते हुए एक विशाल ऑटोमेटेड जहाज पर पहुँचती है, जहाँ हर सुराग एक गहरी साजिश की ओर इशारा करता है।',
    posterUrl: makeEditorialPoster(['#0b1320', '#162436', '#38bdf8'], 'wave', 2024, 'WEB SERIES'),
    backdropUrl: posterWebNexus,
    accentHex: '#38bdf8',
    trendingScore: 84,
    episodes: [
      {season: 1, number: 1, title: 'Ghost Manifest', duration: '47m'},
      {season: 1, number: 2, title: 'Container 408', duration: '45m'},
      {season: 1, number: 3, title: 'Dead Reckoning', duration: '49m'},
      {season: 1, number: 4, title: 'Deep Water', duration: '50m'},
    ],
    downloads: [
      {
        id: 'ch-4k',
        label: 'Season 1 4K UHD Pack',
        quality: '4K UHD',
        format: 'MKV / M3U Pack',
        codec: 'HEVC',
        audio: 'English + Hindi Dual',
        sizeMB: 7600,
        sizeLabel: '7.60 GB',
        checksum: '4ec9599fc203d176a301536c2e091a19',
        extension: 'm3u',
      },
      {
        id: 'ch-720',
        label: 'Season 1 720p Mobile Pack',
        quality: '720p',
        format: 'MP4 / M3U Pack',
        codec: 'H.264',
        audio: 'Dual Audio',
        sizeMB: 1340,
        sizeLabel: '1.34 GB',
        checksum: '9400f1b21cb527d7fa3d3eabba93557a',
        extension: 'm3u',
      },
    ],
  },
  {
    id: 'northwind-station',
    slug: 'northwind-station-tv',
    title: 'Northwind Station',
    titleHi: 'नॉर्थविंड स्टेशन',
    category: 'tv-series',
    genres: ['Sci-Fi', 'Drama', 'Thriller'],
    year: 2025,
    rating: 8.5,
    duration: '1 Season · 10 Episodes',
    director: 'Henrik Solberg',
    cast: ['Mads Lind', 'Neha Kulkarni', 'Owen Brooks'],
    languages: ['English', 'Hindi', 'Dual Audio'],
    maxQuality: '1080p',
    licenseNote: 'Nordic-Indo Co-Production Archive',
    synopsis:
      'During six months of Arctic polar night, an international climate research outpost detects rhythmic seismic pulses beneath an ancient glacier shelf.',
    synopsisHi:
      'आर्कटिक की छह महीने लंबी रात में, एक अंतर्राष्ट्रीय शोध केंद्र को प्राचीन ग्लेशियर के नीचे से रहस्यमयी तरंगें सुनाई देती हैं।',
    posterUrl: makeEditorialPoster(['#0c141d', '#182534', '#60a5fa'], 'prism', 2025, 'TV SERIES'),
    backdropUrl: posterTvChronicle,
    accentHex: '#60a5fa',
    trendingScore: 87,
    episodes: [
      {season: 1, number: 1, title: 'Last Sunrise', duration: '50m'},
      {season: 1, number: 2, title: 'Core Sample 12', duration: '48m'},
      {season: 1, number: 3, title: 'Whiteout', duration: '51m'},
      {season: 1, number: 4, title: 'Sub-Zero Pulse', duration: '49m'},
    ],
    downloads: [
      {
        id: 'nw-1080',
        label: 'Season 1 1080p Full HD',
        quality: '1080p',
        format: 'MP4 / M3U Pack',
        codec: 'x265',
        audio: 'English + Hindi Dual',
        sizeMB: 4120,
        sizeLabel: '4.12 GB',
        checksum: 'f5ca38f748a1d6eaf726b8a42fb575c3',
        extension: 'm3u',
      },
      {
        id: 'nw-720',
        label: 'Season 1 720p Fast Pack',
        quality: '720p',
        format: 'MP4 / M3U Pack',
        codec: 'H.264',
        audio: 'Dual Audio',
        sizeMB: 1680,
        sizeLabel: '1.68 GB',
        checksum: '6f4b6612125fb3a0daecd2799dfd6c9c',
        extension: 'm3u',
      },
    ],
  },
  {
    id: 'clockwork-republic',
    slug: 'clockwork-republic-tv',
    title: 'Clockwork Republic',
    titleHi: 'क्लॉकवर्क रिपब्लिक',
    category: 'tv-series',
    genres: ['Drama', 'Crime'],
    year: 2024,
    rating: 8.2,
    duration: '1 Season · 8 Episodes',
    director: 'Ritu Sharma',
    cast: ['Sameer Bose', 'Claire Bennett', 'Harsh Patel'],
    languages: ['Hindi', 'English'],
    maxQuality: '1080p',
    licenseNote: 'Public Broadcast Showcase Series',
    synopsis:
      'Set in a bustling 1960s newsroom, three investigative reporters expose a municipal infrastructure syndicate before the state assembly vote.',
    synopsisHi:
      '1960 के दशक के एक न्यूज़रूम पर आधारित यह सीरीज़ तीन निडर पत्रकारों की कहानी है जो विधानसभा चुनाव से पहले एक बड़े घोटाले को उजागर करते हैं।',
    posterUrl: makeEditorialPoster(['#14110f', '#251e19', '#d97706'], 'grid', 2024, 'TV SERIES'),
    backdropUrl: posterMovieMonsoon,
    accentHex: '#d97706',
    trendingScore: 81,
    episodes: [
      {season: 1, number: 1, title: 'The Lead Type', duration: '46m'},
      {season: 1, number: 2, title: 'Press Deadline', duration: '47m'},
      {season: 1, number: 3, title: 'Off the Record', duration: '45m'},
    ],
    downloads: [
      {
        id: 'cr-1080',
        label: 'Season 1 1080p Archive Pack',
        quality: '1080p',
        format: 'MP4 / M3U Pack',
        codec: 'x264',
        audio: 'Hindi + English Sub',
        sizeMB: 3250,
        sizeLabel: '3.25 GB',
        checksum: '785f3ec7eb32f30b90cd0fcf3657d388',
        extension: 'm3u',
      },
      {
        id: 'cr-720',
        label: 'Season 1 720p Mobile Pack',
        quality: '720p',
        format: 'MP4 / M3U Pack',
        codec: 'H.264',
        audio: 'Hindi Stereo',
        sizeMB: 1290,
        sizeLabel: '1.29 GB',
        checksum: '535fa30d7e25dd8a49f1536779734ec8',
        extension: 'm3u',
      },
    ],
  },
  {
    id: 'shrine-of-petals',
    slug: 'shrine-of-petals-anime',
    title: 'Shrine of Glass Petals',
    titleHi: 'श्राइन ऑफ़ ग्लास पेटल्स',
    category: 'anime',
    genres: ['Anime', 'Fantasy', 'Drama'],
    year: 2026,
    rating: 9.0,
    duration: '12 Episodes · OVA',
    director: 'Mina Hasegawa',
    cast: ['Kana Ito', 'Toma Sato', 'Rina Mori'],
    languages: ['Japanese', 'Hindi', 'Dual Audio'],
    maxQuality: '1080p',
    licenseNote: 'Open Anime Anthology Release',
    synopsis:
      'Every autumn in a mountain rail town, a young glassblower repairs luminous spirit lanterns that let departed travelers say one final goodbye.',
    synopsisHi:
      'पहाड़ी कस्बे में हर शरद ऋतु में, एक युवा कलाकार जादुई काँच के लालटेन बनाती है जो बिछड़े यात्रियों की अनकही कहानियों को रोशन करते हैं।',
    posterUrl: makeEditorialPoster(['#170e18', '#2a1628', '#fb923c'], 'shrine', 2026, 'ANIME SERIES'),
    backdropUrl: posterAnimeKuro,
    accentHex: '#fb923c',
    trendingScore: 92,
    episodes: [
      {season: 1, number: 1, title: 'Autumn Express', duration: '24m'},
      {season: 1, number: 2, title: 'Amber Kiln', duration: '24m'},
      {season: 1, number: 3, title: 'Lantern Bridge', duration: '24m'},
      {season: 1, number: 4, title: 'Glass Horizon', duration: '26m'},
    ],
    downloads: [
      {
        id: 'sp-1080',
        label: '1080p Dual Audio (JP + HI)',
        quality: '1080p',
        format: 'MKV / M3U Pack',
        codec: 'x265 10-bit',
        audio: 'Japanese + Hindi Dub',
        sizeMB: 2640,
        sizeLabel: '2.64 GB',
        checksum: 'a665a45920422f9d417e4867efdc4fb8',
        extension: 'm3u',
      },
      {
        id: 'sp-720',
        label: '720p Fast Mobile Pack',
        quality: '720p',
        format: 'MP4 / M3U Pack',
        codec: 'H.264 AAC',
        audio: 'Japanese + EN/HI Sub',
        sizeMB: 960,
        sizeLabel: '960 MB',
        checksum: '2c26b46b68ffc68ff99b453c1d304134',
        extension: 'm3u',
      },
    ],
  },
];

export const SEEDED_COMMENTS: UserComment[] = [
  {
    id: 'c-1',
    mediaId: 'solaris-drift',
    author: 'Aditya Verma',
    rating: 5,
    text: '4K HDR print is super crisp and the Hindi + English dual audio track stays perfectly synced on mobile and XR headset.',
    createdAt: '2026-12-01T14:20:00.000Z',
    likes: 18,
  },
  {
    id: 'c-2',
    mediaId: 'solaris-drift',
    author: 'Priya Menon',
    rating: 5,
    text: '720p mobile pack downloaded in seconds and looks great on OLED dark mode. Loved the orbital sound design.',
    createdAt: '2026-12-03T09:15:00.000Z',
    likes: 9,
  },
  {
    id: 'c-3',
    mediaId: 'kuro-no-hoshi',
    author: 'Rohan Kulkarni',
    rating: 5,
    text: 'Best anime lighting and soundtrack this year! Glad both Japanese original and Hindi dub packs are included.',
    createdAt: '2026-12-02T18:45:00.000Z',
    likes: 24,
  },
  {
    id: 'c-4',
    mediaId: 'meridian-protocol',
    author: 'Sneha Gupta',
    rating: 4,
    text: 'Tight espionage writing across all 8 episodes. Episode 5 cliffhanger is unforgettable.',
    createdAt: '2026-12-02T11:30:00.000Z',
    likes: 11,
  },
  {
    id: 'c-5',
    mediaId: 'monsoon-noir',
    author: 'Karan Mehta',
    rating: 5,
    text: 'Authentic Mumbai monsoon cinematography. Dark mode presentation fits the noir vibe perfectly.',
    createdAt: '2026-12-03T20:10:00.000Z',
    likes: 14,
  },
  {
    id: 'c-6',
    mediaId: 'crown-of-ash',
    author: 'Nisha Rao',
    rating: 5,
    text: 'Season 2 raises the stakes massively. Dual audio pack quality is top notch.',
    createdAt: '2026-12-01T08:00:00.000Z',
    likes: 7,
  },
];
