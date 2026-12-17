'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MOVIES, getShows, Showtime, Theatre } from '@/data/movies';
import { Navbar } from '@/components/Navbar';
import { useBookingStore } from '@/store/bookingStore';
import {
  ArrowDown,
  Clock,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Square,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  playClickFeedback,
  playForwardSound,
  playPrevNextSound,
  playRewindSound,
  playStopSound,
} from '@/utils/feedback';

const DAYS = ['Today, 29 Oct', 'Tomorrow, 30 Oct', 'Sat, 31 Oct'];

export function MovieDetailClient({ id }: { id: string }) {
  const router = useRouter();
  const { city, setBookingContext } = useBookingStore();

  const movieIndex = Math.max(0, MOVIES.findIndex((m) => m.id === id));
  const movie = MOVIES[movieIndex] || MOVIES[0];
  const prevMovie = MOVIES[(movieIndex - 1 + MOVIES.length) % MOVIES.length];
  const nextMovie = MOVIES[(movieIndex + 1) % MOVIES.length];

  const [selectedDay, setSelectedDay] = useState(DAYS[0]);
  const [muted, setMuted] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [controlsVisible, setControlsVisible] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showtimesRef = useRef<HTMLDivElement>(null);

  const theatres = useMemo(() => getShows(movie.id, city, selectedDay), [movie.id, city, selectedDay]);

  const sendYtCommand = (func: string, args: unknown[] = []) => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func, args }),
      '*'
    );
  };

  const showControlsTemporarily = () => {
    setControlsVisible(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      setControlsVisible(false);
    }, 2000);
  };

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      // Immediately stop and mute any active video/iframe audio on route or movie change
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.muted = true;
        videoRef.current.src = '';
      }
      if (iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }),
          '*'
        );
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func: 'mute', args: [] }),
          '*'
        );
      }
    };
  }, [movie.id]);

  const toggleSound = () => {
    playClickFeedback();
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (movie.youtubeTrailerId) {
      sendYtCommand(nextMuted ? 'mute' : 'unMute');
    } else if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  const togglePlay = () => {
    playClickFeedback();
    const nextPlaying = !playing;
    setPlaying(nextPlaying);
    if (movie.youtubeTrailerId) {
      sendYtCommand(nextPlaying ? 'playVideo' : 'pauseVideo');
    } else if (videoRef.current) {
      if (nextPlaying) videoRef.current.play().catch(() => {});
      else videoRef.current.pause();
    }
  };

  const handleStop = () => {
    playStopSound();
    setPlaying(false);
    setMuted(true);
    if (movie.youtubeTrailerId) {
      sendYtCommand('pauseVideo');
      sendYtCommand('seekTo', [0, true]);
      sendYtCommand('mute');
    } else if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
      videoRef.current.muted = true;
    }
  };

  const handleRewind10 = () => {
    playRewindSound();
    if (videoRef.current && !movie.youtubeTrailerId) {
      videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 10);
    }
  };

  const handleForward10 = () => {
    playForwardSound();
    if (videoRef.current && !movie.youtubeTrailerId) {
      videoRef.current.currentTime = Math.min(
        videoRef.current.duration || 999,
        videoRef.current.currentTime + 10
      );
    }
  };

  const handlePrevVideo = () => {
    playPrevNextSound();
    router.push(`/movie/${prevMovie.id}`);
  };

  const handleNextVideo = () => {
    playPrevNextSound();
    router.push(`/movie/${nextMovie.id}`);
  };

  const handleSelectShow = (theatre: Theatre, show: Showtime) => {
    playClickFeedback();
    setBookingContext(movie, theatre, show, selectedDay);
    router.push('/seats');
  };

  return (
    <div className="min-h-screen bg-[#08090d] text-white">
      <Navbar />

      {/* Trailer-first Full-Screen Hero */}
      <section
        className="relative h-[76vh] min-h-[480px] w-full overflow-hidden bg-black"
        onMouseMove={showControlsTemporarily}
        onMouseLeave={() => setControlsVisible(false)}
        onClick={showControlsTemporarily}
      >
        {movie.youtubeTrailerId ? (
          <iframe
            ref={iframeRef}
            src={`https://www.youtube.com/embed/${movie.youtubeTrailerId}?autoplay=1&mute=${muted ? 1 : 0}&loop=1&playlist=${movie.youtubeTrailerId}&enablejsapi=1&controls=0&rel=0`}
            title={`${movie.title} Trailer`}
            allow="autoplay; encrypted-media"
            className="h-full w-full scale-105 object-cover brightness-[1.08] contrast-[1.04] saturate-[1.06] pointer-events-none"
          />
        ) : (
          <video
            ref={videoRef}
            src={movie.trailerVideoUrl}
            poster={movie.posterImage}
            autoPlay
            loop
            muted={muted}
            playsInline
            onPlay={() => setAutoplayBlocked(false)}
            onLoadedData={() => {
              if (videoRef.current && !muted) {
                videoRef.current.play().catch(() => {
                  setAutoplayBlocked(true);
                });
              }
            }}
            className="h-full w-full object-cover brightness-[1.08] contrast-[1.04] saturate-[1.06]"
          />
        )}

        {autoplayBlocked && (
          <button
            onClick={() => {
              setAutoplayBlocked(false);
              setMuted(false);
              videoRef.current?.play().catch(() => {});
            }}
            className="absolute left-1/2 top-6 z-30 -translate-x-1/2 flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-xs font-black text-black shadow-2xl animate-bounce"
          >
            <Volume2 className="h-4 w-4" /> Tap to Play with Sound
          </button>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08090d] via-[#08090d]/35 to-transparent" />

        {/* Auto-Hiding Center Video Navigation Controls */}
        <div
          className={`absolute inset-0 z-20 flex items-center justify-center transition-opacity duration-300 ${
            controlsVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 rounded-full border border-white/15 bg-black/55 px-4 py-2.5 backdrop-blur-xl shadow-2xl"
          >
            <button
              onClick={handlePrevVideo}
              title={`Previous: ${prevMovie.title}`}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-all hover:scale-110 hover:bg-white/20 active:scale-95"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              onClick={handleRewind10}
              title="Rewind 10s"
              className="flex h-10 items-center gap-1 rounded-full bg-white/10 px-3 text-xs font-bold text-white transition-all hover:scale-105 hover:bg-white/20 active:scale-95"
            >
              <RotateCcw className="h-3.5 w-3.5" /> 10s
            </button>
            <button
              onClick={togglePlay}
              title={playing ? 'Pause' : 'Play'}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-400 text-black shadow-lg transition-all hover:scale-110 active:scale-95"
            >
              {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-black" />}
            </button>
            <button
              onClick={handleStop}
              title="Stop & Reset (00:00)"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-500/80 text-white transition-all hover:scale-110 hover:bg-rose-500 active:scale-95"
            >
              <Square className="h-4 w-4 fill-white" />
            </button>
            <button
              onClick={handleForward10}
              title="Forward 10s"
              className="flex h-10 items-center gap-1 rounded-full bg-white/10 px-3 text-xs font-bold text-white transition-all hover:scale-105 hover:bg-white/20 active:scale-95"
            >
              10s <RotateCw className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={handleNextVideo}
              title={`Next: ${nextMovie.title}`}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-all hover:scale-110 hover:bg-white/20 active:scale-95"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Bottom Info & Quick Actions */}
        <div className="absolute inset-x-0 bottom-8 z-20 mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:flex-row sm:items-end sm:justify-between sm:px-6">
          <div className="flex items-end gap-4">
            <div className="relative hidden sm:flex h-36 w-24 shrink-0 overflow-hidden rounded-xl border border-white/20 shadow-2xl">
              <img src={movie.posterImage} alt={movie.title} className="h-full w-full object-cover" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded bg-red-600/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  Official Trailer
                </span>
                <span className="rounded border border-white/20 px-2 py-0.5 text-[10px] font-semibold text-zinc-200">
                  {movie.certificate}
                </span>
                <span className="text-zinc-300">
                  {movie.languages.slice(0, 3).join(' · ')} · {movie.duration}
                </span>
              </div>

              <h1 className="mt-2 text-4xl sm:text-5xl font-black tracking-tight text-white">
                {movie.title}
              </h1>

              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs sm:text-sm text-zinc-300">
                <span className="flex items-center gap-1 font-bold text-amber-400">
                  <Star className="h-4 w-4 fill-amber-400" /> {movie.rating}
                </span>
                <span>|</span>
                <span>{movie.genre}</span>
                <span>|</span>
                <span className="text-zinc-400">
                  {movie.cast.join(', ')} · Dir. {movie.director}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleStop}
              className="flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-500/20 px-3.5 py-2.5 text-xs font-semibold text-rose-200 backdrop-blur-md transition-all hover:bg-rose-500/35 active:scale-95"
            >
              <Square className="h-3.5 w-3.5 fill-current" /> Stop
            </button>
            <button
              onClick={toggleSound}
              className="flex items-center gap-2 rounded-full border border-white/20 bg-black/50 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/15"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-amber-400" />}
              {muted ? 'Sound off' : 'Sound on'}
            </button>
            <button
              onClick={() => {
                playClickFeedback();
                showtimesRef.current?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="btn-diagonal flex items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-rose-600/30 transition-transform hover:scale-105"
            >
              Book tickets <ArrowDown className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Synopsis & Showtimes */}
      <main ref={showtimesRef} className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <p className="max-w-3xl text-sm leading-relaxed text-zinc-400">{movie.synopsis}</p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 className="text-xl font-black text-white">Theatres & Showtimes in {city}</h2>
            <p className="text-xs text-zinc-400">Select a showtime to enter the 3D cinema hall</p>
          </div>

          <div className="flex gap-2">
            {DAYS.map((day) => (
              <button
                key={day}
                onClick={() => {
                  playClickFeedback();
                  setSelectedDay(day);
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                  selectedDay === day
                    ? 'bg-amber-400 text-black'
                    : 'border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {theatres.map((theatre) => (
            <div
              key={theatre.id}
              className="rounded-2xl border border-white/10 bg-[#10121a] p-5 transition-colors hover:border-white/20"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-base font-bold text-white">{theatre.name}</h3>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-amber-400" /> {theatre.area} · {theatre.distanceKm} km away
                    </span>
                    <div className="flex gap-1.5">
                      {theatre.amenities.map((a) => (
                        <span key={a} className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-zinc-300">
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                {theatre.shows.map((show) => {
                  const isFastFilling = show.fillRatio > 0.65;
                  return (
                    <button
                      key={show.id}
                      onClick={() => handleSelectShow(theatre, show)}
                      className="group flex flex-col items-start rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-4 py-2.5 text-left transition-all hover:border-amber-400 hover:bg-amber-400/10"
                    >
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-emerald-400 group-hover:text-amber-400" />
                        <span className="text-sm font-bold text-white">{show.time}</span>
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-[10px] font-semibold">
                        <span className="text-zinc-400">{show.format}</span>
                        <span className={isFastFilling ? 'text-amber-400' : 'text-emerald-400'}>
                          {isFastFilling ? 'Fast filling' : 'Available'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
