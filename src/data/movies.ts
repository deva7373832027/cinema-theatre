export type Language = 'Tamil' | 'Telugu' | 'Kannada' | 'Malayalam' | 'Hindi';

export interface Movie {
  id: string;
  title: string;
  languages: Language[];
  primaryLanguage: Language;
  genre: string;
  rating: number;
  votes: string;
  duration: string;
  certificate: 'U' | 'UA' | 'UA 16+' | 'A';
  status: 'NOW SHOWING' | 'PRE-BOOKING OPEN';
  director: string;
  cast: string[];
  synopsis: string;
  accentColor: string;
  skyColor: string;
  posterGradient: string;
  posterImage: string;
  trailerVideoUrl: string;
  youtubeTrailerId?: string;
}

export interface Showtime {
  id: string;
  time: string;
  format: '2D' | 'IMAX' | '4DX' | 'Atmos';
  language: Language;
  fillRatio: number; // 0 to 1
  priceMultiplier: number;
}

export interface Theatre {
  id: string;
  name: string;
  area: string;
  distanceKm: number;
  amenities: string[];
  shows: Showtime[];
}

export const CITIES = ['Chennai', 'Bengaluru', 'Hyderabad', 'Kochi', 'Mumbai'] as const;
export type City = (typeof CITIES)[number];

// Central Default Theatre YouTube Video ID for all movies except Scene and Jailer 2
export const DEFAULT_THEATRE_YOUTUBE_ID = 'R4v8TSfnvmE';

export const MOVIES: Movie[] = [
  {
    id: 'scene',
    title: 'SCENE',
    languages: ['Tamil', 'Malayalam', 'Telugu', 'Hindi'],
    primaryLanguage: 'Tamil',
    genre: 'Action, Thriller',
    rating: 9.6,
    votes: '142K',
    duration: '2h 48m',
    certificate: 'UA',
    status: 'PRE-BOOKING OPEN',
    director: 'Jithu Madhavan',
    cast: ['Suriya', 'Sushin Shyam'],
    synopsis:
      'Suriya teams up with director Jithu Madhavan for a high-voltage action thriller packed with swagger, chaos, and explosive set pieces.',
    accentColor: '#f59e0b',
    skyColor: '#1e3a5f',
    posterGradient: 'linear-gradient(160deg, #0f172a 0%, #1e3a8a 45%, #f59e0b 100%)',
    posterImage: '/posters/scene.jpg',
    trailerVideoUrl: '/videos/jailer-2-hd.mp4',
    youtubeTrailerId: 'LM4ByXufv2w',
  },
  {
    id: 'jailer-2',
    title: 'JAILER 2',
    languages: ['Tamil', 'Telugu', 'Hindi', 'Kannada'],
    primaryLanguage: 'Tamil',
    genre: 'Action, Thriller',
    rating: 9.1,
    votes: '69.1K',
    duration: '2h 46m',
    certificate: 'UA 16+',
    status: 'NOW SHOWING',
    director: 'Nelson Dilipkumar',
    cast: ['Rajinikanth', 'Mohanlal', 'Shiva Rajkumar'],
    synopsis:
      'Muthuvel Pandian returns when a syndicate across South India threatens his family, unleashing a storm of dark humor and relentless action.',
    accentColor: '#eab308',
    skyColor: '#292524',
    posterGradient: 'linear-gradient(160deg, #18181b 0%, #422006 55%, #eab308 100%)',
    posterImage: '/posters/jailer-2.jpg',
    trailerVideoUrl: '/videos/jailer-2-hd.mp4',
  },
  {
    id: 'toxic',
    title: 'TOXIC',
    languages: ['Kannada', 'Tamil', 'Telugu', 'Hindi', 'Malayalam'],
    primaryLanguage: 'Kannada',
    genre: 'Gangster, Period',
    rating: 8.8,
    votes: '89.1K',
    duration: '2h 52m',
    certificate: 'A',
    status: 'NOW SHOWING',
    director: 'Geetu Mohandas',
    cast: ['Yash', 'Kiara Advani', 'Nayanthara'],
    synopsis:
      'Set in the neon-drenched underworld of coastal Goa, a ruthless empire builder navigates betrayal, power, and a deadly cartel war.',
    accentColor: '#94a3b8',
    skyColor: '#1e293b',
    posterGradient: 'linear-gradient(160deg, #09090b 0%, #27272a 55%, #64748b 100%)',
    posterImage: '/posters/toxic.svg',
    trailerVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    youtubeTrailerId: DEFAULT_THEATRE_YOUTUBE_ID,
  },
  {
    id: 'coolie',
    title: 'COOLIE',
    languages: ['Tamil', 'Telugu', 'Hindi'],
    primaryLanguage: 'Tamil',
    genre: 'Action, Thriller',
    rating: 8.4,
    votes: '45.1K',
    duration: '2h 38m',
    certificate: 'UA',
    status: 'NOW SHOWING',
    director: 'Lokesh Kanagaraj',
    cast: ['Rajinikanth', 'Nagarjuna', 'Upendra', 'Shruti Haasan'],
    synopsis:
      'A former harbor union leader confronts a gold-smuggling network operating through the port,igniting an explosive showdown.',
    accentColor: '#ef4444',
    skyColor: '#3b0712',
    posterGradient: 'linear-gradient(160deg, #18181b 0%, #7f1d1d 55%, #f59e0b 100%)',
    posterImage: '/posters/coolie.jpg',
    trailerVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
    youtubeTrailerId: DEFAULT_THEATRE_YOUTUBE_ID,
  },
  {
    id: 'leo',
    title: 'LEO',
    languages: ['Tamil', 'Hindi', 'Telugu'],
    primaryLanguage: 'Tamil',
    genre: 'Action, Crime',
    rating: 8.6,
    votes: '210K',
    duration: '2h 44m',
    certificate: 'UA 16+',
    status: 'NOW SHOWING',
    director: 'Lokesh Kanagaraj',
    cast: ['Vijay', 'Trisha', 'Sanjay Dutt', 'Arjun'],
    synopsis:
      'A mild-mannered cafe owner in Himachal Pradesh becomes a local hero, drawing the attention of a ruthless cartel who believe he is someone else.',
    accentColor: '#06b6d4',
    skyColor: '#083344',
    posterGradient: 'linear-gradient(160deg, #09090b 0%, #164e63 55%, #06b6d4 100%)',
    posterImage: '/posters/leo.svg',
    trailerVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    youtubeTrailerId: DEFAULT_THEATRE_YOUTUBE_ID,
  },
  {
    id: 'vikram',
    title: 'VIKRAM',
    languages: ['Tamil', 'Telugu', 'Hindi'],
    primaryLanguage: 'Tamil',
    genre: 'Action, Spy',
    rating: 9.0,
    votes: '310K',
    duration: '2h 55m',
    certificate: 'UA',
    status: 'NOW SHOWING',
    director: 'Lokesh Kanagaraj',
    cast: ['Kamal Haasan', 'Vijay Sethupathi', 'Fahadh Faasil'],
    synopsis:
      'A special investigator uncovers a web of masked vigilantes and a massive drug syndicate, leading to a high-octane clash of masterminds.',
    accentColor: '#dc2626',
    skyColor: '#2a0a0a',
    posterGradient: 'linear-gradient(160deg, #09090b 0%, #450a0a 55%, #dc2626 100%)',
    posterImage: '/posters/vikram.svg',
    trailerVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
    youtubeTrailerId: DEFAULT_THEATRE_YOUTUBE_ID,
  },
  {
    id: 'ramayana',
    title: 'RAMAYANA',
    languages: ['Hindi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam'],
    primaryLanguage: 'Hindi',
    genre: 'Epic, Mythology',
    rating: 9.4,
    votes: '98.4K',
    duration: '3h 10m',
    certificate: 'U',
    status: 'PRE-BOOKING OPEN',
    director: 'Nitesh Tiwari',
    cast: ['Ranbir Kapoor', 'Sai Pallavi', 'Yash'],
    synopsis:
      'A grand visual retelling of the timeless Indian epic, crafted for IMAX and large-format cinema.',
    accentColor: '#f97316',
    skyColor: '#431407',
    posterGradient: 'linear-gradient(160deg, #1c1917 0%, #7c2d12 55%, #f97316 100%)',
    posterImage: '/posters/ramayana.jpg',
    trailerVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
    youtubeTrailerId: DEFAULT_THEATRE_YOUTUBE_ID,
  },
  {
    id: 'empuraan',
    title: 'L2: EMPURAAN',
    languages: ['Malayalam', 'Tamil', 'Telugu', 'Hindi'],
    primaryLanguage: 'Malayalam',
    genre: 'Political, Thriller',
    rating: 8.9,
    votes: '76.2K',
    duration: '2h 50m',
    certificate: 'UA',
    status: 'NOW SHOWING',
    director: 'Prithviraj Sukumaran',
    cast: ['Mohanlal', 'Prithviraj Sukumaran', 'Tovino Thomas'],
    synopsis:
      'Stephen Nedumpally’s global syndicate faces its darkest reckoning as geopolitical conspiracies collide with Kerala’s power corridors.',
    accentColor: '#eab308',
    skyColor: '#1a1608',
    posterGradient: 'linear-gradient(160deg, #09090b 0%, #3f3f46 55%, #ca8a04 100%)',
    posterImage: '/posters/empuraan.jpg',
    trailerVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    youtubeTrailerId: DEFAULT_THEATRE_YOUTUBE_ID,
  },
];

// Deterministic hash for seeded showtimes
function hashString(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed: number): () => number {
  let s = seed || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const CITY_THEATRES: Record<City, { name: string; area: string; amenities: string[] }[]> = {
  Chennai: [
    { name: 'PVR: Palazzo, The Forum Vijaya Mall', area: 'Vadapalani', amenities: ['IMAX', 'Dolby Atmos', 'Recliners'] },
    { name: 'AGS Cinemas: T. Nagar', area: 'T. Nagar', amenities: ['4DX', 'Dolby Atmos'] },
    { name: 'Sathyam Cinemas: Royapettah', area: 'Royapettah', amenities: ['Dolby Atmos', 'Laser'] },
    { name: 'INOX: Marina Mall', area: 'OMR', amenities: ['2D', 'Dolby Atmos'] },
  ],
  Bengaluru: [
    { name: 'PVR: Orion Mall', area: 'Rajajinagar', amenities: ['IMAX', '4DX', 'Gold'] },
    { name: 'INOX: Garuda Mall', area: 'MG Road', amenities: ['Dolby Atmos', 'Laser'] },
    { name: 'Cinepolis: Nexus Shantiniketan', area: 'Whitefield', amenities: ['IMAX', 'VIP'] },
  ],
  Hyderabad: [
    { name: 'AMB Cinemas: Gachibowli', area: 'Gachibowli', amenities: ['Laser', 'Dolby Atmos', 'VIP'] },
    { name: 'Prasads Multiplex', area: 'Necklace Road', amenities: ['PCX', 'Dolby Atmos'] },
    { name: 'PVR: Nexus Mall', area: 'Kukatpally', amenities: ['4DX', 'Atmos'] },
  ],
  Kochi: [
    { name: 'PVR: Lulu Mall', area: 'Edappally', amenities: ['4DX', 'Dolby Atmos', 'Luxe'] },
    { name: 'Cinepolis: Centre Square', area: 'MG Road', amenities: ['IMAX', 'VIP'] },
  ],
  Mumbai: [
    { name: 'PVR ICON: Phoenix Palladium', area: 'Lower Parel', amenities: ['IMAX', 'Luxe', 'Atmos'] },
    { name: 'INOX: Inorbit Mall', area: 'Malad', amenities: ['4DX', 'Laser'] },
  ],
};

const TIME_SLOTS = ['10:15 AM', '01:30 PM', '04:45 PM', '06:30 PM', '09:45 PM', '11:15 PM'];
const FORMATS: Showtime['format'][] = ['2D', 'IMAX', '4DX', 'Atmos'];

export function getShows(movieId: string, city: City, day: string): Theatre[] {
  const movie = MOVIES.find((m) => m.id === movieId) || MOVIES[0];
  const seed = hashString(`${movieId}-${city}-${day}`);
  const rand = seededRandom(seed);
  const baseTheatres = CITY_THEATRES[city] || CITY_THEATRES.Chennai;

  return baseTheatres
    .map((t, idx) => {
      const distanceKm = Number((1.4 + rand() * 11.5).toFixed(1));
      const numShows = 3 + Math.floor(rand() * 3);
      const pickedIndices = new Set<number>();
      while (pickedIndices.size < numShows) {
        pickedIndices.add(Math.floor(rand() * TIME_SLOTS.length));
      }
      const shows: Showtime[] = Array.from(pickedIndices)
        .sort((a, b) => a - b)
        .map((slotIdx, sIdx) => {
          const format = FORMATS[Math.floor(rand() * FORMATS.length)];
          const fillRatio = Math.min(0.85, 0.18 + (slotIdx / TIME_SLOTS.length) * 0.45 + rand() * 0.25);
          return {
            id: `${movieId}-${city}-${day}-${idx}-${sIdx}`,
            time: TIME_SLOTS[slotIdx],
            format,
            language: movie.primaryLanguage,
            fillRatio,
            priceMultiplier: format === 'IMAX' ? 1.35 : format === '4DX' ? 1.5 : 1,
          };
        });

      return {
        id: `theatre-${city}-${idx}`,
        name: t.name,
        area: t.area,
        distanceKm,
        amenities: t.amenities,
        shows,
      };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);
}
