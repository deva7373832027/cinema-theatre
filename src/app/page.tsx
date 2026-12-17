'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { PanoramaHero3D } from '@/components/PanoramaHero3D';
import { Language, Movie, MOVIES } from '@/data/movies';
import { useBookingStore } from '@/store/bookingStore';
import { ArrowRight, Star } from 'lucide-react';

const LANGUAGES: ('All' | Language)[] = ['All', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Hindi'];

function MovieCard3D({ movie, index }: { movie: Movie; index: number }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 12, ry: x * 12 });
  };

  return (
    <Link
      href={`/movie/${movie.id}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: 'transform 0.18s ease-out',
      }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#10121a] hover:border-amber-400/50 hover:shadow-2xl hover:shadow-amber-400/15"
    >
      {/* Action Poster Image */}
      <div className="relative h-80 w-full overflow-hidden p-4 flex flex-col justify-between bg-zinc-950">
        <img
          src={movie.posterImage}
          alt={movie.title}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10121a] via-[#10121a]/30 to-black/40" />

        <div className="relative z-10 flex items-center justify-between">
          <span className="rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-bold text-amber-400 backdrop-blur-md">
            <Star className="h-3 w-3 fill-amber-400" />
            {movie.rating} · {movie.votes}
          </span>
        </div>

        <div className="relative z-10">
          <span className="inline-block rounded border border-white/25 bg-black/55 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-100 backdrop-blur-sm">
            {movie.certificate} · {movie.genre}
          </span>
          <h3 className="mt-2 text-2xl font-black tracking-wide text-white drop-shadow-lg">
            {movie.title}
          </h3>
          <p className="mt-0.5 text-xs text-zinc-200 drop-shadow">
            {movie.languages.slice(0, 3).join(' · ')}
          </p>
        </div>
      </div>

      {/* Card Footer */}
      <div className="p-4 pt-2 bg-[#10121a]">
        <div className="btn-diagonal flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 py-2.5 text-xs font-bold text-black shadow-lg shadow-amber-400/15 transition-transform group-hover:scale-[1.02]">
          Book tickets <ArrowRight className="h-3.5 w-3.5" />
        </div>
      </div>
    </Link>
  );
}

export default function HomePage() {
  const { city } = useBookingStore();
  const [mounted, setMounted] = useState(false);
  const [selectedLang, setSelectedLang] = useState<'All' | Language>('All');

  useEffect(() => {
    setMounted(true);
  }, []);

  const filteredMovies =
    selectedLang === 'All'
      ? MOVIES
      : MOVIES.filter((m) => m.languages.includes(selectedLang));

  return (
    <div className="min-h-screen bg-[#08090d] text-white">
      <Navbar />
      <PanoramaHero3D />

      {/* Now Showing Section */}
      <main className="animate-fade-up mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Now showing in {mounted ? city : 'Chennai'}
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Book tickets for movies running in theatres near you
            </p>
          </div>
          <span className="text-xs font-semibold text-amber-400">
            Showing {filteredMovies.length} movies
          </span>
        </div>

        {/* Language Filter Pills */}
        <div className="mt-6 flex flex-wrap gap-2">
          {LANGUAGES.map((lang) => (
            <button
              key={lang}
              onClick={() => setSelectedLang(lang)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                selectedLang === lang
                  ? 'bg-amber-400 text-black shadow-lg shadow-amber-400/20'
                  : 'border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        {/* 3D Tilt Movie Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredMovies.map((movie, idx) => (
            <MovieCard3D key={movie.id} movie={movie} index={idx} />
          ))}
        </div>

        {/* Marquee Strip */}
        <div className="mt-14 overflow-hidden border-y border-white/10 py-4 text-center">
          <p className="text-xs sm:text-sm font-semibold tracking-wider text-zinc-400">
            ✦ Your seat is <span className="text-amber-400">waiting</span>. ✦ Lights down.{' '}
            <span className="text-amber-400">Phones off.</span> ✦ Every format.{' '}
            <span className="text-white">IMAX · 4DX · Atmos.</span> ✦
          </p>
        </div>
      </main>
    </div>
  );
}
