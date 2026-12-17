'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import { SeatCategory, SeatInfo } from '@/store/bookingStore';

export type CameraPreset = 'overview' | 'stage' | 'balcony' | 'birdsEye' | 'tour' | 'seat';

export interface HallSeat extends SeatInfo {
  x: number;
  y: number;
  z: number;
  isSold: boolean;
  pairId?: string;
}

const PRESETS: Record<
  Exclude<CameraPreset, 'tour' | 'seat'>,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  overview: { pos: [8.8, 6.4, 8.8], target: [0, 1.8, -5.2] },
  stage: { pos: [0, 2.3, -5.8], target: [0, 2.5, 5.0] },
  balcony: { pos: [0, 7.6, 11.4], target: [0, 2.4, -7.0] },
  birdsEye: { pos: [0, 11.4, 2.5], target: [0, 0.5, 1.2] },
};

const CATEGORY_COLORS: Record<SeatCategory, string> = {
  Classic: '#3b82f6',
  Prime: '#10b981',
  Balcony: '#a855f7',
  'Royal Recliner': '#f59e0b',
};

function createLabelTexture(text: string, bg = '#0f172a', fg = '#38bdf8'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(8, 8, 112, 112, 24);
  ctx.fill();
  ctx.strokeStyle = fg;
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 64, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function VideoScreen({
  videoUrl,
  youtubeId,
  screenColor,
  muted,
}: {
  videoUrl: string;
  youtubeId?: string;
  screenColor: string;
  muted: boolean;
}) {
  const [videoTex, setVideoTex] = useState<THREE.VideoTexture | null>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const { camera } = useThree();

  useEffect(() => {
    if (youtubeId) return;
    const video = document.createElement('video');
    videoElRef.current = video;
    video.src = videoUrl;
    video.crossOrigin = 'anonymous';
    video.loop = true;
    video.muted = muted;
    video.playsInline = true;
    video.autoplay = true;

    const onCanPlay = () => {
      video.play().catch(() => {});
      const tex = new THREE.VideoTexture(video);
      tex.colorSpace = THREE.SRGBColorSpace;
      setVideoTex(tex);
    };

    video.addEventListener('canplay', onCanPlay);
    video.load();

    return () => {
      video.removeEventListener('canplay', onCanPlay);
      video.pause();
      video.muted = true;
      video.src = '';
      videoElRef.current = null;
    };
  }, [videoUrl, youtubeId]);

  useEffect(() => {
    if (videoElRef.current) {
      videoElRef.current.muted = muted;
      if (!muted) {
        videoElRef.current.play().catch(() => {});
      }
    }
  }, [muted]);

  useFrame(() => {
    if (matRef.current) {
      const isBehindScreen = camera.position.z < -7.2;
      const targetOpacity = isBehindScreen ? 0.15 : 1.0;
      matRef.current.opacity = THREE.MathUtils.lerp(matRef.current.opacity, targetOpacity, 0.1);
    }
  });

  if (youtubeId) {
    return (
      <group position={[0, 3.8, -7.84]}>
        <mesh position={[0, 0, -0.05]}>
          <planeGeometry args={[16.2, 6.0]} />
          <meshBasicMaterial color="#05070c" />
        </mesh>
        <Html transform position={[0, 0, 0.02]} scale={0.78} occlude={false}>
          <div className="h-[305px] w-[820px] overflow-hidden bg-black shadow-2xl">
            <iframe
              key={`${youtubeId}-${muted ? 'm' : 'u'}`}
              src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&mute=${muted ? 1 : 0}&loop=1&playlist=${youtubeId}&rel=0&modestbranding=1`}
              title="Theatre Screen Video"
              allow="autoplay; encrypted-media"
              className="h-full w-full border-0 brightness-[1.08] contrast-[1.04] saturate-[1.06]"
            />
          </div>
        </Html>
      </group>
    );
  }

  return (
    <mesh position={[0, 3.8, -7.85]}>
      <planeGeometry args={[16.2, 6.0]} />
      {videoTex ? (
        <meshBasicMaterial
          ref={matRef}
          map={videoTex}
          transparent
          opacity={1}
          toneMapped={false}
        />
      ) : (
        <meshStandardMaterial color={screenColor} roughness={0.3} />
      )}
    </mesh>
  );
}

// Automatic RGB Side, Screen Frame & Stage Lights (shared material so all bars sync)
function AutoRgbLights({ enabled }: { enabled: boolean }) {
  const rgbMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#38bdf8',
        emissiveIntensity: 1.8,
      }),
    []
  );
  const colorObj = useMemo(() => new THREE.Color(), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const pulse = enabled ? 0.65 + 0.35 * Math.sin(t * 2.4) : 0.15;
    colorObj.setHSL((t * 0.09) % 1, 0.92, 0.56);
    rgbMat.color.copy(colorObj);
    rgbMat.emissive.copy(colorObj);
    rgbMat.emissiveIntensity = pulse * 2.0;
  });

  return (
    <group>
      {/* Stage Front RGB Strip */}
      <mesh position={[0, 0.74, -6.1]} material={rgbMat}>
        <boxGeometry args={[18.2, 0.08, 0.1]} />
      </mesh>
      {/* Screen Outer Rectangle RGB Frame (Top, Bottom, Left, Right) */}
      <mesh position={[0, 6.86, -7.8]} material={rgbMat}>
        <boxGeometry args={[16.5, 0.14, 0.14]} />
      </mesh>
      <mesh position={[0, 0.74, -7.8]} material={rgbMat}>
        <boxGeometry args={[16.5, 0.14, 0.14]} />
      </mesh>
      <mesh position={[-8.2, 3.8, -7.8]} material={rgbMat}>
        <boxGeometry args={[0.14, 6.2, 0.14]} />
      </mesh>
      <mesh position={[8.2, 3.8, -7.8]} material={rgbMat}>
        <boxGeometry args={[0.14, 6.2, 0.14]} />
      </mesh>
      {/* Left & Right Wall RGB Cove Bars */}
      {[-11.65, 11.65].map((xPos, i) => (
        <group key={i}>
          <mesh position={[xPos, 5.4, -1.5]} material={rgbMat}>
            <boxGeometry args={[0.14, 0.14, 13]} />
          </mesh>
          <mesh position={[xPos, 2.2, -5.8]} material={rgbMat}>
            <boxGeometry args={[0.12, 3.8, 0.14]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// Small Dolby Atmos & Surround Speaker Setups
function DolbySpeakers() {
  const speakerPositions: [number, number, number, number][] = [
    [-11.4, 4.4, -4.5, Math.PI / 2],
    [-11.4, 4.4, 0.5, Math.PI / 2],
    [-11.4, 4.4, 5.5, Math.PI / 2],
    [11.4, 4.4, -4.5, -Math.PI / 2],
    [11.4, 4.4, 0.5, -Math.PI / 2],
    [11.4, 4.4, 5.5, -Math.PI / 2],
    [-4.5, 7.3, -7.5, 0],
    [0, 7.3, -7.5, 0],
    [4.5, 7.3, -7.5, 0],
  ];

  return (
    <group>
      {speakerPositions.map(([x, y, z, rotY], idx) => (
        <group key={idx} position={[x, y, z]} rotation={[0, rotY, 0]}>
          <mesh>
            <boxGeometry args={[0.45, 0.68, 0.36]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.4} />
          </mesh>
          <mesh position={[0, 0.14, 0.19]}>
            <circleGeometry args={[0.11, 16]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.9} />
          </mesh>
          <mesh position={[0, -0.14, 0.19]}>
            <circleGeometry args={[0.14, 16]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// Auto-Color Changing LED Staircases flanking the stage & seating aisles
function BlueLedStaircases() {
  const steps = useMemo(() => Array.from({ length: 12 }, (_, i) => i), []);
  const ledMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#0284c7',
        emissiveIntensity: 2.2,
      }),
    []
  );
  const stepMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1e1b4b',
        roughness: 0.7,
      }),
    []
  );
  const colorObj = useMemo(() => new THREE.Color(), []);

  useFrame(({ clock }) => {
    colorObj.setHSL(((clock.elapsedTime * 0.14) + 0.55) % 1, 0.9, 0.55);
    ledMat.color.copy(colorObj);
    ledMat.emissive.copy(colorObj);
  });

  return (
    <group>
      {/* Left & Right Side Staircases leading from screen/stage up through audience rows */}
      {[-6.6, 6.6].map((xPos, sideIdx) => (
        <group key={sideIdx}>
          {steps.map((i) => {
            const z = -5.6 + i * 1.08;
            const y = 0.08 + i * 0.24;
            return (
              <group key={i} position={[xPos, y, z]}>
                <mesh material={stepMat}>
                  <boxGeometry args={[1.35, 0.16, 1.05]} />
                </mesh>
                {/* Glowing Blue LED strip along edge of each step */}
                <mesh position={[0, 0.09, -0.5]} material={ledMat}>
                  <boxGeometry args={[1.36, 0.04, 0.06]} />
                </mesh>
              </group>
            );
          })}
        </group>
      ))}

      {/* Center Aisle Blue LED Floor Strips */}
      {steps.slice(0, 10).map((i) => (
        <mesh key={`center-${i}`} position={[0, 0.04 + i * 0.22, -4.1 + i * 1.15]} material={ledMat}>
          <boxGeometry args={[0.9, 0.03, 0.06]} />
        </mesh>
      ))}

      {/* Soft blue ambient glow illuminating the stairs */}
      <pointLight position={[-6.6, 2.5, 0]} intensity={1.8} color="#38bdf8" distance={10} />
      <pointLight position={[6.6, 2.5, 0]} intensity={1.8} color="#38bdf8" distance={10} />
    </group>
  );
}

// Row Alphabet Markers (A - J) and Column Numbers (1 - 14)
function RowAndColumnLabels({ rows }: { rows: { row: string; y: number; z: number }[] }) {
  const rowTextures = useMemo(
    () =>
      rows.map((r) => ({
        ...r,
        tex: createLabelTexture(r.row, '#090d16', '#38bdf8'),
      })),
    [rows]
  );

  const colTextures = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const col = i + 1;
        const offset = col <= 7 ? -0.65 : 0.65;
        const x = (col - 7.5) * 0.72 + offset;
        return {
          col,
          x,
          tex: createLabelTexture(String(col), '#090d16', '#fbbf24'),
        };
      }),
    []
  );

  return (
    <group>
      {/* Row Alphabets along center aisle */}
      {rowTextures.map((r) => (
        <mesh key={r.row} position={[0, r.y + 0.14, r.z]} rotation={[-Math.PI / 4, 0, 0]}>
          <planeGeometry args={[0.42, 0.42]} />
          <meshBasicMaterial map={r.tex} />
        </mesh>
      ))}
      {/* Column Numbers along front row */}
      {colTextures.map((c) => (
        <mesh key={c.col} position={[c.x, 0.12, -4.55]} rotation={[-Math.PI / 3, 0, 0]}>
          <planeGeometry args={[0.38, 0.38]} />
          <meshBasicMaterial map={c.tex} />
        </mesh>
      ))}
    </group>
  );
}

interface CameraRigProps {
  preset: CameraPreset;
  seatTarget: [number, number, number] | null;
}

function CameraRig({ preset, seatTarget }: CameraRigProps) {
  const { camera } = useThree();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const controlsRef = useRef<any>(null);
  const desiredPos = useRef(new THREE.Vector3(...PRESETS.overview.pos));
  const desiredTarget = useRef(new THREE.Vector3(...PRESETS.overview.target));
  const tourAngle = useRef(0);

  useEffect(() => {
    if (preset === 'seat' && seatTarget) {
      desiredPos.current.set(seatTarget[0], seatTarget[1] + 0.95, seatTarget[2] + 0.28);
      desiredTarget.current.set(0, 3.4, -7.8);
    } else if (preset !== 'tour' && preset !== 'seat') {
      desiredPos.current.set(...PRESETS[preset].pos);
      desiredTarget.current.set(...PRESETS[preset].target);
    }
  }, [preset, seatTarget]);

  useFrame((_, delta) => {
    if (preset === 'tour') {
      tourAngle.current += delta * 0.35;
      desiredPos.current.set(
        Math.sin(tourAngle.current) * 8.5,
        5.8 + Math.sin(tourAngle.current * 0.5) * 1.2,
        4.5 + Math.cos(tourAngle.current) * 5.0
      );
      desiredTarget.current.set(0, 2.6, -4.5);
    }

    camera.position.lerp(desiredPos.current, 0.08);
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -10.5, 10.5);
    camera.position.y = THREE.MathUtils.clamp(camera.position.y, 1.2, 11.4);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -6.8, 12.8);

    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget.current, 0.08);
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.08}
      maxDistance={18}
      minDistance={2.5}
      maxPolarAngle={Math.PI / 2 - 0.05}
    />
  );
}

const SHIRT_COLORS = [
  '#ef4444',
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#a855f7',
  '#ec4899',
  '#06b6d4',
  '#f8fafc',
];

// Animated Rajinikanth Fan Audience with colourful clothes & natural jumping/clapping
function FanCelebrationAudience() {
  const groupRef = useRef<THREE.Group>(null);
  const fans = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        x: -6.2 + i * 0.82,
        phase: i * 0.85,
        speed: 3.2 + (i % 4) * 0.6,
        shirt: SHIRT_COLORS[i % SHIRT_COLORS.length],
        isJumper: i % 3 !== 0,
      })),
    []
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.elapsedTime;
    groupRef.current.children.forEach((child, idx) => {
      const fan = fans[idx];
      if (!fan) return;
      const jump = fan.isJumper ? Math.max(0, Math.sin(t * fan.speed + fan.phase)) * 0.18 : 0;
      child.position.y = 0.72 + jump;
      child.rotation.z = Math.sin(t * 4.5 + fan.phase) * 0.06;
    });
  });

  return (
    <group ref={groupRef}>
      {fans.map((f, idx) => (
        <group key={idx} position={[f.x, 0.72, -5.4]}>
          {/* Colourful Shirt Torso */}
          <mesh position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.14, 0.16, 0.48, 8]} />
            <meshStandardMaterial color={f.shirt} roughness={0.65} />
          </mesh>
          {/* Head */}
          <mesh position={[0, 0.62, 0]}>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshStandardMaterial color="#d97706" roughness={0.7} />
          </mesh>
          {/* Raised Clapping Arms */}
          <mesh position={[-0.16, 0.56, 0]} rotation={[0, 0, 0.45]}>
            <cylinderGeometry args={[0.04, 0.04, 0.34, 6]} />
            <meshStandardMaterial color={f.shirt} roughness={0.65} />
          </mesh>
          <mesh position={[0.16, 0.56, 0]} rotation={[0, 0, -0.45]}>
            <cylinderGeometry args={[0.04, 0.04, 0.34, 6]} />
            <meshStandardMaterial color={f.shirt} roughness={0.65} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// Colourful Paper Confetti Celebration around the audience area (below screen)
function PaperConfettiCelebration() {
  const groupRef = useRef<THREE.Group>(null);
  const papers = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        x: (Math.random() - 0.5) * 14,
        y: 0.9 + Math.random() * 2.2,
        z: -5.8 + Math.random() * 3.5,
        speed: 0.6 + Math.random() * 0.9,
        spin: (Math.random() - 0.5) * 3,
        color: SHIRT_COLORS[i % SHIRT_COLORS.length],
      })),
    []
  );

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.children.forEach((child, idx) => {
      const p = papers[idx];
      if (!p) return;
      child.position.y -= p.speed * delta;
      child.rotation.x += p.spin * delta;
      child.rotation.z += p.spin * delta;
      if (child.position.y < 0.7) {
        child.position.y = 3.1;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {papers.map((p, idx) => (
        <mesh key={idx} position={[p.x, p.y, p.z]}>
          <planeGeometry args={[0.14, 0.09]} />
          <meshBasicMaterial color={p.color} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

interface CinemaHall3DProps {
  seats: HallSeat[];
  selectedSeatIds: Set<string>;
  onSeatClick: (seat: HallSeat) => void;
  preset: CameraPreset;
  seatTarget: [number, number, number] | null;
  houseLights: boolean;
  rgbLights: boolean;
  videoMuted: boolean;
  showFanCelebration?: boolean;
  screenColor: string;
  videoUrl: string;
  youtubeId?: string;
}

export function CinemaHall3D(props: CinemaHall3DProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  if (!mounted) {
    return <div className="h-full w-full bg-[#08090d]" />;
  }
  return <CinemaHall3DInner {...props} />;
}

function CinemaHall3DInner({
  seats,
  selectedSeatIds,
  onSeatClick,
  preset,
  seatTarget,
  houseLights,
  rgbLights,
  videoMuted,
  showFanCelebration = false,
  screenColor,
  videoUrl,
  youtubeId,
}: CinemaHall3DProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const rowCoords = useMemo(() => {
    const map = new Map<string, { row: string; y: number; z: number }>();
    seats.forEach((s) => {
      if (!map.has(s.row)) map.set(s.row, { row: s.row, y: s.y, z: s.z });
    });
    return Array.from(map.values());
  }, [seats]);

  // Shared geometries for zero-lag rendering
  const cushionGeo = useMemo(() => new THREE.BoxGeometry(0.56, 0.2, 0.5), []);
  const coupleCushionGeo = useMemo(() => new THREE.BoxGeometry(0.72, 0.2, 0.5), []);
  const backGeo = useMemo(() => new THREE.BoxGeometry(0.56, 0.52, 0.14), []);
  const coupleBackGeo = useMemo(() => new THREE.BoxGeometry(0.72, 0.52, 0.14), []);

  return (
    <Canvas camera={{ position: PRESETS.overview.pos, fov: 50 }} dpr={[1, 1.5]} className="h-full w-full">
      <color attach="background" args={[houseLights ? '#101420' : '#05070c']} />
      <ambientLight intensity={houseLights ? 0.95 : 0.4} />
      <directionalLight position={[0, 10, 6]} intensity={houseLights ? 1.1 : 0.45} />
      <pointLight position={[0, 4.5, -5]} intensity={1.8} color={screenColor} distance={22} />

      <CameraRig preset={preset} seatTarget={seatTarget} />

      {/* Cinema Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2.5]}>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial color="#121018" roughness={0.9} />
      </mesh>

      {/* Acoustic Side Walls */}
      <mesh position={[-11.8, 6, 2.5]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[24, 12]} />
        <meshStandardMaterial color="#10121b" roughness={0.95} />
      </mesh>
      <mesh position={[11.8, 6, 2.5]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[24, 12]} />
        <meshStandardMaterial color="#10121b" roughness={0.95} />
      </mesh>

      {/* Glowing Green EXIT Signs */}
      <mesh position={[-11.7, 3.2, -3.5]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.1, 0.45]} />
        <meshBasicMaterial color="#22c55e" />
      </mesh>
      <mesh position={[11.7, 3.2, -3.5]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.1, 0.45]} />
        <meshBasicMaterial color="#22c55e" />
      </mesh>

      {/* Red Velvet Curtains */}
      <mesh position={[-9.1, 3.8, -7.75]}>
        <boxGeometry args={[2.2, 6.4, 0.35]} />
        <meshStandardMaterial color="#7f1d1d" roughness={0.85} />
      </mesh>
      <mesh position={[9.1, 3.8, -7.75]}>
        <boxGeometry args={[2.2, 6.4, 0.35]} />
        <meshStandardMaterial color="#7f1d1d" roughness={0.85} />
      </mesh>

      {/* Stage Platform */}
      <mesh position={[0, 0.35, -7.2]}>
        <boxGeometry args={[18.2, 0.7, 2.2]} />
        <meshStandardMaterial color="#18121c" roughness={0.7} />
      </mesh>

      {/* Automatic RGB Lights, Dolby Speakers & Auto-Color LED Staircases */}
      <AutoRgbLights enabled={rgbLights} />
      <DolbySpeakers />
      <BlueLedStaircases />
      <RowAndColumnLabels rows={rowCoords} />

      {/* Live Video Cinema Screen */}
      <VideoScreen
        videoUrl={videoUrl}
        youtubeId={youtubeId}
        screenColor={screenColor}
        muted={videoMuted}
      />

      {/* Jailer 2 Fan Celebration & Paper Confetti */}
      {showFanCelebration && (
        <>
          <FanCelebrationAudience />
          <PaperConfettiCelebration />
        </>
      )}

      {/* Bigger, Easy-to-See 3D Seats */}
      {seats.map((seat) => {
        const isSelected = selectedSeatIds.has(seat.id);
        const isHovered = hoveredId === seat.id;
        const baseColor = seat.isSold
          ? '#475569'
          : isSelected
          ? '#2dd4bf'
          : CATEGORY_COLORS[seat.category];

        return (
          <group
            key={seat.id}
            position={[seat.x, seat.y, seat.z]}
            scale={isHovered && !seat.isSold ? 1.08 : 1}
            onClick={(e) => {
              e.stopPropagation();
              if (!seat.isSold) onSeatClick(seat);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              if (!seat.isSold) {
                setHoveredId(seat.id);
                document.body.style.cursor = 'pointer';
              }
            }}
            onPointerOut={() => {
              setHoveredId(null);
              document.body.style.cursor = 'auto';
            }}
          >
            <mesh position={[0, 0.2, 0]} geometry={seat.isCouple ? coupleCushionGeo : cushionGeo}>
              <meshStandardMaterial
                color={baseColor}
                emissive={isSelected || isHovered ? baseColor : '#000000'}
                emissiveIntensity={isSelected ? 0.55 : isHovered ? 0.3 : 0}
                roughness={0.42}
              />
            </mesh>
            <mesh position={[0, 0.48, 0.18]} geometry={seat.isCouple ? coupleBackGeo : backGeo}>
              <meshStandardMaterial
                color={baseColor}
                emissive={isSelected || isHovered ? baseColor : '#000000'}
                emissiveIntensity={isSelected ? 0.45 : isHovered ? 0.25 : 0}
                roughness={0.48}
              />
            </mesh>
          </group>
        );
      })}
    </Canvas>
  );
}
