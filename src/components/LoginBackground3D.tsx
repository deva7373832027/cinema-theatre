'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';

function FloatingFrames() {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  const particles = useMemo(() => {
    const arr = new Float32Array(120 * 3);
    for (let i = 0; i < 120; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 16;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 10;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return arr;
  }, []);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.05;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = Math.sin(t * 0.4) * 0.35;
      ring1Ref.current.rotation.y += delta * 0.25;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z += delta * 0.18;
      ring2Ref.current.rotation.x = Math.cos(t * 0.3) * 0.4;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh ref={ring1Ref} position={[0, 0, -2]}>
        <torusGeometry args={[3.4, 0.04, 16, 80]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.45} />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 0, -2.5]}>
        <torusGeometry args={[4.6, 0.03, 16, 90]} />
        <meshBasicMaterial color="#f59e0b" transparent opacity={0.3} />
      </mesh>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particles, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.05} color="#e9d5ff" transparent opacity={0.6} sizeAttenuation />
      </points>
    </group>
  );
}

export function LoginBackground3D() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  if (!mounted) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-0">
      <Canvas camera={{ position: [0, 0, 6], fov: 50 }} dpr={[1, 1.5]}>
        <FloatingFrames />
      </Canvas>
    </div>
  );
}
