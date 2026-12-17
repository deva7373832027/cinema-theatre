'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, Ticket, MapPin, ChevronDown, User, Volume2, VolumeX } from 'lucide-react';
import {
  isSoundEnabled,
  playDiagonalSlideSound,
  playHomeSound,
  playMenuCloseSound,
  playMenuOpenSound,
  playNavSound,
  playToggleSound,
  setSoundEnabled,
} from '@/utils/feedback';
import { CITIES, City, MOVIES } from '@/data/movies';
import { useBookingStore } from '@/store/bookingStore';
import { useRouter } from 'next/navigation';

export function Navbar() {
  const { city, setCity, tickets } = useBookingStore();
  const [mounted, setMounted] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [cityOpen, setCityOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    setSoundOn(isSoundEnabled());
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => setUser(d.user || null))
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.refresh();
  };

  const filteredMovies = searchQuery.trim()
    ? MOVIES.filter(
        (m) =>
          m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.genre.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.languages.some((l) => l.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : [];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#08090d]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-8">
          <Link href="/" onClick={() => playHomeSound()} className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-rose-500 text-black shadow-lg shadow-amber-400/25 transition-all duration-300 group-hover:scale-110 group-hover:rotate-6">
              <Ticket className="h-5 w-5 fill-black/10" />
            </div>
            <span className="text-lg font-black tracking-wider text-white transition-transform group-hover:translate-x-0.5">
              CINEVERSE
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-400">
            <Link href="/" onClick={() => playNavSound()} className="text-white transition-all hover:text-amber-400 hover:-translate-y-0.5">
              Home
            </Link>
            <Link href="/events" onClick={() => playNavSound()} className="transition-all hover:text-amber-400 hover:-translate-y-0.5">
              Events
            </Link>
            <Link href="/plays" onClick={() => playNavSound()} className="transition-all hover:text-amber-400 hover:-translate-y-0.5">
              Plays
            </Link>
            <Link href="/sports" onClick={() => playNavSound()} className="transition-all hover:text-amber-400 hover:-translate-y-0.5">
              Sports
            </Link>
          </nav>
        </div>

        {/* Search + Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Search */}
          <div className="relative hidden sm:block">
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-sm text-zinc-300 focus-within:border-amber-400/50 focus-within:bg-white/10">
              <Search className="h-4 w-4 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                placeholder="Search movies, languages..."
                className="w-44 bg-transparent text-xs text-white placeholder-zinc-500 outline-none lg:w-56"
              />
            </div>

            {searchFocused && filteredMovies.length > 0 && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-white/10 bg-[#12141c] p-2 shadow-2xl">
                {filteredMovies.map((m) => (
                  <button
                    key={m.id}
                    onMouseDown={() => router.push(`/movie/${m.id}`)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/10"
                  >
                    <div>
                      <p className="text-xs font-bold text-white">{m.title}</p>
                      <p className="text-[11px] text-zinc-400">
                        {m.primaryLanguage} · {m.genre}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-amber-400">★ {m.rating}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sound ON/OFF */}
          <button
            onClick={() => {
              const next = !soundOn;
              setSoundEnabled(next);
              setSoundOn(next);
              if (next) playToggleSound(true);
            }}
            title={soundOn ? 'Sound ON' : 'Sound OFF'}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300 transition-all hover:scale-110 hover:border-amber-400/40 hover:text-amber-400"
          >
            {mounted && !soundOn ? <VolumeX className="h-3.5 w-3.5 text-zinc-500" /> : <Volume2 className="h-3.5 w-3.5 text-amber-400" />}
          </button>

          {/* My Tickets */}
          <Link
            href="/tickets"
            onClick={() => playDiagonalSlideSound()}
            className="btn-diagonal relative flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition-all hover:scale-105 hover:border-amber-400/40 hover:bg-white/10"
          >
            <Ticket className="h-3.5 w-3.5 text-amber-400" />
            <span className="hidden sm:inline">My tickets</span>
            {mounted && tickets.length > 0 && (
              <span className="ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-black">
                {tickets.length}
              </span>
            )}
          </Link>

          {/* City Selector */}
          <div className="relative">
            <button
              onClick={() => {
                if (cityOpen) playMenuCloseSound();
                else playMenuOpenSound();
                setCityOpen(!cityOpen);
              }}
              className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-all hover:scale-105 hover:border-amber-400/40 hover:bg-white/10"
            >
              <MapPin className="h-3.5 w-3.5 text-amber-400" />
              <span className="hidden sm:inline">{mounted ? city : 'Chennai'}</span>
              <ChevronDown className="h-3 w-3 text-zinc-400" />
            </button>

            {cityOpen && (
              <div className="absolute right-0 mt-2 w-40 rounded-2xl border border-white/10 bg-[#12141c] p-1.5 shadow-2xl">
                {CITIES.map((c: City) => (
                  <button
                    key={c}
                    onClick={() => {
                      setCity(c);
                      setCityOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                      c === city ? 'bg-amber-400/15 font-semibold text-amber-400' : 'text-zinc-300 hover:bg-white/10'
                    }`}
                  >
                    {c}
                    {c === city && <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sign in / User */}
          {mounted && user ? (
            <button
              onClick={handleLogout}
              title="Click to sign out"
              className="btn-diagonal flex items-center gap-1.5 rounded-full border border-purple-400/40 bg-purple-500/20 px-3.5 py-1.5 text-xs font-bold text-purple-200 transition-transform hover:scale-105"
            >
              <User className="h-3.5 w-3.5 text-amber-400" />
              <span className="hidden sm:inline">{user.name.split(' ')[0]} · Sign out</span>
            </button>
          ) : (
            <Link
              href="/login"
              className="btn-diagonal flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 to-rose-500 px-4 py-1.5 text-xs font-bold text-black shadow-lg shadow-amber-400/20 transition-transform hover:scale-105"
            >
              <User className="h-3.5 w-3.5 sm:hidden" />
              <span className="hidden sm:inline">Sign in</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
