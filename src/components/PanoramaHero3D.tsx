'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Movie, MOVIES } from '@/data/movies';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Play, Star } from 'lucide-react';

function drawPosterToCanvas(
  ctx: CanvasRenderingContext2D,
  movie: Movie,
  img?: HTMLImageElement
) {
  // Base gradient
  const grad = ctx.createLinearGradient(0, 0, 512, 720);
  grad.addColorStop(0, '#09090b');
  grad.addColorStop(0.45, movie.skyColor);
  grad.addColorStop(1, movie.accentColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 720);

  // Action picture cover-fit
  if (img) {
    const scale = Math.max(512 / img.width, 720 / img.height);
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.drawImage(img, (512 - w) / 2, (720 - h) / 2, w, h);
  }

  // Dark bottom vignette for crisp title
  const vig = ctx.createLinearGradient(0, 340, 0, 720);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(0.6, 'rgba(0,0,0,0.65)');
  vig.addColorStop(1, 'rgba(0,0,0,0.95)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 340, 512, 380);

  // Top rating pill
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.beginPath();
  ctx.roundRect(24, 24, 175, 36, 18);
  ctx.fill();
  ctx.fillStyle = movie.accentColor;
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`★ ${movie.rating}  •  ${movie.certificate}`, 40, 48);

  // Title
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 50px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(movie.title, 256, 585, 440);

  // Subtitle
  ctx.fillStyle = '#e4e4e7';
  ctx.font = '600 19px sans-serif';
  ctx.fillText(`${movie.primaryLanguage} · ${movie.genre}`, 256, 628, 440);

  // Cast
  ctx.fillStyle = '#a1a1aa';
  ctx.font = '500 15px sans-serif';
  ctx.fillText(movie.cast.slice(0, 2).join('  •  '), 256, 665, 440);
}

function useMoviePosterTexture(movie: Movie): THREE.CanvasTexture {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 720;
    const ctx = canvas.getContext('2d')!;
    drawPosterToCanvas(ctx, movie);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [movie]);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = movie.posterImage;
    img.onload = () => {
      const canvas = texture.image as HTMLCanvasElement;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        drawPosterToCanvas(ctx, movie, img);
        texture.needsUpdate = true;
      }
    };
  }, [movie, texture]);

  return texture;
}

function FloatingParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(180 * 3);
    for (let i = 0; i < 180; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 18;
      arr[i * 3 + 1] = (Math.random() - 0.3) * 8;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 14;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.03;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.05} color="#fbbf24" transparent opacity={0.55} sizeAttenuation />
    </points>
  );
}

interface ScreenMeshProps {
  movie: Movie;
  index: number;
  total: number;
  ringAngleRef: React.MutableRefObject<number>;
  activeIndex: number;
  onSelect: (index: number) => void;
}

function ScreenMesh({ movie, index, total, ringAngleRef, activeIndex, onSelect }: ScreenMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const texture = useMoviePosterTexture(movie);

  const baseAngle = (index / total) * Math.PI * 2;
  const radius = 6.4;

  useFrame(({ clock }) => {
    if (!groupRef.current || !matRef.current) return;
    const angle = baseAngle + ringAngleRef.current;
    const x = Math.sin(angle) * radius;
    const z = Math.cos(angle) * radius - radius + 1.4;
    const isFront = index === activeIndex;
    const floatY = isFront ? Math.sin(clock.elapsedTime * 2) * 0.05 : 0;

    groupRef.current.position.set(x, floatY, z);
    groupRef.current.rotation.y = angle;

    const cosAngle = Math.cos(angle);
    const targetScale = isFront ? 1.15 : 0.88 + Math.max(0, cosAngle) * 0.12;
    groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, 1), 0.12);

    const brightness = 0.32 + Math.max(0, cosAngle) * 0.68;
    matRef.current.color.setRGB(brightness, brightness, brightness);
    matRef.current.emissiveIntensity = isFront ? 0.14 : 0.0;
  });

  const isFront = index === activeIndex;

  return (
    <group
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(index);
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Poster Screen */}
      <mesh>
        <planeGeometry args={[2.1, 2.95]} />
        <meshStandardMaterial
          ref={matRef}
          map={texture}
          emissive={movie.accentColor}
          emissiveIntensity={0}
          roughness={0.32}
          metalness={0.1}
        />
      </mesh>
      {/* Glowing Frame for Active Screen */}
      {isFront && (
        <mesh position={[0, 0, -0.02]}>
          <planeGeometry args={[2.22, 3.07]} />
          <meshBasicMaterial color={movie.accentColor} transparent opacity={0.45} />
        </mesh>
      )}
    </group>
  );
}

interface RingSceneProps {
  movies: Movie[];
  targetAngleRef: React.MutableRefObject<number>;
  ringAngleRef: React.MutableRefObject<number>;
  velocityRef: React.MutableRefObject<number>;
  isDraggingRef: React.MutableRefObject<boolean>;
  activeIndex: number;
  onSelect: (index: number) => void;
  accentColor: string;
}

function RingScene({
  movies,
  targetAngleRef,
  ringAngleRef,
  velocityRef,
  isDraggingRef,
  activeIndex,
  onSelect,
  accentColor,
}: RingSceneProps) {
  useFrame(() => {
    if (isDraggingRef.current) {
      ringAngleRef.current += velocityRef.current;
      velocityRef.current *= 0.9;
    } else {
      ringAngleRef.current = THREE.MathUtils.lerp(ringAngleRef.current, targetAngleRef.current, 0.09);
    }
  });

  return (
    <>
      <ambientLight intensity={1.15} />
      <pointLight position={[0, 4, 5]} intensity={2.6} color="#ffffff" />
      <pointLight position={[0, -3, 3]} intensity={1.5} color={accentColor} />

      <FloatingParticles />

      {/* 3D Stage Floor & Glowing Rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.78, -4.5]}>
        <circleGeometry args={[9.5, 64]} />
        <meshStandardMaterial color="#0b0d14" roughness={0.25} metalness={0.7} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.76, -4.5]}>
        <ringGeometry args={[6.2, 6.26, 64]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.4} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.76, -4.5]}>
        <ringGeometry args={[4.4, 4.43, 64]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.12} />
      </mesh>

      {movies.map((movie, idx) => (
        <ScreenMesh
          key={movie.id}
          movie={movie}
          index={idx}
          total={movies.length}
          ringAngleRef={ringAngleRef}
          activeIndex={activeIndex}
          onSelect={onSelect}
        />
      ))}
    </>
  );
}

export function PanoramaHero3D() {
  const router = useRouter();
  const movies = MOVIES;
  const total = movies.length;
  const stepAngle = (Math.PI * 2) / total;

  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const ringAngleRef = useRef(0);
  const targetAngleRef = useRef(0);
  const velocityRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastXRef = useRef(0);

  const goToIndex = (idx: number) => {
    const normalized = ((idx % total) + total) % total;
    setActiveIndex(normalized);
    const desired = -normalized * stepAngle;
    const current = targetAngleRef.current;
    const diff = ((desired - current + Math.PI) % (Math.PI * 2)) - Math.PI;
    targetAngleRef.current = current + (diff < -Math.PI ? diff + Math.PI * 2 : diff);
    setProgress(0);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (isDraggingRef.current) return;
      setProgress((prev) => {
        if (prev >= 100) {
          goToIndex(activeIndex + 1);
          return 0;
        }
        return prev + 2;
      });
    }, 104);
    return () => clearInterval(interval);
  }, [activeIndex]);

  const activeMovie = movies[activeIndex];

  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    lastXRef.current = e.clientX;
    velocityRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    velocityRef.current = dx * 0.0045;
  };

  const handlePointerUp = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    const nearest = Math.round(-ringAngleRef.current / stepAngle);
    goToIndex(nearest);
  };

  const handleScreenSelect = (idx: number) => {
    if (idx === activeIndex) {
      router.push(`/movie/${movies[idx].id}`);
    } else {
      goToIndex(idx);
    }
  };

  return (
    <section
      className="relative h-[560px] sm:h-[620px] w-full overflow-hidden select-none"
      style={{
        background: `radial-gradient(circle at 50% 0%, ${activeMovie.skyColor} 0%, #08090d 68%)`,
        transition: 'background 0.8s ease',
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* Projector Beam */}
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-80 w-[440px] -translate-x-1/2 opacity-25 blur-2xl"
        style={{
          background: `conic-gradient(from 180deg at 50% 0%, transparent 140deg, ${activeMovie.accentColor} 180deg, transparent 220deg)`,
        }}
      />

      {/* Header */}
      <div className="pointer-events-none absolute inset-x-0 top-6 z-10 flex flex-col items-center text-center px-4">
        <div className="text-3xl sm:text-4xl font-black tracking-tight text-white drop-shadow-lg">
          CINE<span className="text-amber-400">VERSE</span>
        </div>
        <p className="mt-1 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.28em] text-zinc-400">
          Drag to explore · Tap a screen to book
        </p>
      </div>

      {/* 3D Canvas */}
      <div className="h-full w-full cursor-grab active:cursor-grabbing">
        {mounted && (
          <Canvas camera={{ position: [0, 0.15, 5.2], fov: 46 }} dpr={[1, 1.5]}>
            <RingScene
              movies={movies}
              targetAngleRef={targetAngleRef}
              ringAngleRef={ringAngleRef}
              velocityRef={velocityRef}
              isDraggingRef={isDraggingRef}
              activeIndex={activeIndex}
              onSelect={handleScreenSelect}
              accentColor={activeMovie.accentColor}
            />
          </Canvas>
        )}
      </div>

      {/* Bottom Floating Movie Card */}
      <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex items-center justify-center px-4">
        <div className="pointer-events-auto flex w-full max-w-xl items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#0e1017]/90 p-3.5 sm:p-4 backdrop-blur-xl shadow-2xl">
          <button
            onClick={() => goToIndex(activeIndex - 1)}
            aria-label="Previous movie"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300 transition-colors hover:bg-white/15 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
                {activeMovie.status}
              </span>
              <span className="ml-auto text-[11px] font-mono text-zinc-500">
                {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
            </div>
            <h2 className="truncate text-lg sm:text-xl font-black tracking-wide text-white">
              {activeMovie.title}
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <span className="rounded border border-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-300">
                {activeMovie.certificate}
              </span>
              <span>{activeMovie.primaryLanguage}</span>
              <span>·</span>
              <span className="truncate">{activeMovie.genre}</span>
              <span>·</span>
              <span className="flex items-center gap-1 font-semibold text-amber-400">
                <Star className="h-3 w-3 fill-amber-400" /> {activeMovie.rating}
              </span>
            </div>
            <div className="mt-2 h-0.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-amber-400 transition-all duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => router.push(`/movie/${activeMovie.id}`)}
              className="hidden sm:flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/15"
            >
              <Play className="h-3 w-3 fill-white" /> Trailer
            </button>
            <button
              onClick={() => router.push(`/movie/${activeMovie.id}`)}
              className="rounded-full bg-amber-400 px-4 py-2 text-xs font-bold text-black shadow-lg shadow-amber-400/20 transition-transform hover:scale-105"
            >
              {activeMovie.status === 'PRE-BOOKING OPEN' ? 'Pre-book' : 'Book'}
            </button>
          </div>

          <button
            onClick={() => goToIndex(activeIndex + 1)}
            aria-label="Next movie"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300 transition-colors hover:bg-white/15 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
