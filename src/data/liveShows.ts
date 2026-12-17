export interface LiveShowItem {
  id: string;
  category: 'events' | 'plays' | 'sports';
  title: string;
  subtitle: string;
  venue: string;
  date: string;
  time: string;
  price: number;
  tag: string;
  gradient: string;
}

export const LIVE_SHOWS: LiveShowItem[] = [
  // Events
  {
    id: 'anirudh-hukum',
    category: 'events',
    title: 'Anirudh Live: Hukum World Tour',
    subtitle: 'IMAX Arena Simulcast · Dolby Atmos',
    venue: 'PVR: Palazzo IMAX Hall',
    date: 'Sat, 31 Oct',
    time: '07:30 PM',
    price: 450,
    tag: 'Selling Fast',
    gradient: 'from-amber-500/30 via-orange-900/40 to-zinc-950',
  },
  {
    id: 'ar-rahman-symphony',
    category: 'events',
    title: 'A. R. Rahman: Symphony in 3D',
    subtitle: 'Concert Film & Live Encore',
    venue: 'Sathyam Cinemas: Royapettah',
    date: 'Sun, 01 Nov',
    time: '06:00 PM',
    price: 380,
    tag: 'Dolby Atmos',
    gradient: 'from-sky-500/30 via-blue-900/40 to-zinc-950',
  },
  {
    id: 'zakir-khan-live',
    category: 'events',
    title: 'Zakir Khan: Mannpasand Special',
    subtitle: 'Stand-Up Comedy Special Screening',
    venue: 'AGS Cinemas: T. Nagar',
    date: 'Fri, 30 Oct',
    time: '08:45 PM',
    price: 290,
    tag: 'Comedy',
    gradient: 'from-purple-500/30 via-fuchsia-900/40 to-zinc-950',
  },

  // Plays
  {
    id: 'ponniyin-stage',
    category: 'plays',
    title: 'Ponniyin Selvan: Stage Musical',
    subtitle: 'Grand Theatrical Adaptation',
    venue: 'Cineverse Grand Auditorium',
    date: 'Sat, 31 Oct',
    time: '05:00 PM',
    price: 350,
    tag: 'Classic',
    gradient: 'from-rose-500/30 via-red-950/50 to-zinc-950',
  },
  {
    id: 'mughal-e-azam-play',
    category: 'plays',
    title: 'Mughal-E-Azam: The Broadway Play',
    subtitle: 'Live Orchestra & Heritage Stage',
    venue: 'INOX: Marina Auditorium',
    date: 'Sun, 01 Nov',
    time: '07:00 PM',
    price: 490,
    tag: 'Award Winner',
    gradient: 'from-yellow-500/30 via-amber-950/50 to-zinc-950',
  },

  // Sports
  {
    id: 'csk-vs-mi-imax',
    category: 'sports',
    title: 'IPL Fan Park: CSK vs MI (4K IMAX)',
    subtitle: 'Live Stadium Audio · 3D Hall Experience',
    venue: 'PVR: Palazzo IMAX Screen 1',
    date: 'Today, 29 Oct',
    time: '07:30 PM',
    price: 320,
    tag: 'Live 4K',
    gradient: 'from-yellow-400/35 via-amber-900/40 to-zinc-950',
  },
  {
    id: 'ind-vs-aus-test',
    category: 'sports',
    title: 'India vs Australia: Border-Gavaskar',
    subtitle: 'Big Screen Fan Screening',
    venue: 'Sathyam Cinemas: Royapettah',
    date: 'Tomorrow, 30 Oct',
    time: '09:30 AM',
    price: 240,
    tag: 'Cricket',
    gradient: 'from-blue-500/35 via-indigo-950/50 to-zinc-950',
  },
  {
    id: 'ucl-final-night',
    category: 'sports',
    title: 'Champions League: Big Screen Night',
    subtitle: 'Dolby Atmos Stadium Feed',
    venue: 'AGS Cinemas: T. Nagar',
    date: 'Sat, 31 Oct',
    time: '12:30 AM',
    price: 280,
    tag: 'Football',
    gradient: 'from-emerald-500/30 via-teal-950/50 to-zinc-950',
  },
];
