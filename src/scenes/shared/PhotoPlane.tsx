"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { photoVertex, photoFragment } from "@/shaders/photo";
import { scrollState } from "@/hooks/scrollStore";

export interface PhotoPlaneProps {
  texture: THREE.Texture;
  position: [number, number, number];
  rotation?: [number, number, number];
  height?: number;
  reveal?: number; // 0..1
  opacity?: number;
  time?: number;
  tint?: string;
  /** optional offset applied per frame (floating) */
  float?: { amp: number; speed: number; phase: number };
  /** dynamic per-frame values without React state re-renders */
  getFrameState?: (time: number, progress: number) => { reveal?: number; opacity?: number; yOffset?: number };
}

/** A photograph floating in 3D with rounded corners, warm grade and a scroll-driven reveal wipe. */
export function PhotoPlane({ texture, position, rotation = [0, 0, 0], height = 1.5, reveal = 1, opacity = 1, time, tint = "#d4af37", float, getFrameState }: PhotoPlaneProps) {
  const img = texture.image as { width?: number; height?: number } | undefined;
  const aspect = img?.width && img?.height ? img.width / img.height : 1;
  const width = height * aspect;

  const geometry = useMemo(() => new THREE.PlaneGeometry(width, height, 1, 1), [width, height]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: photoVertex,
        fragmentShader: photoFragment,
        uniforms: {
          uMap: { value: texture },
          uOpacity: { value: 1 },
          uRadius: { value: 0.035 },
          uAspect: { value: aspect },
          uTime: { value: 0 },
          uReveal: { value: 0 },
          uTint: { value: new THREE.Color(tint) },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [texture, aspect, tint],
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  const group = useMemo(() => new THREE.Group(), []);

  useFrame((state) => {
    const t = time !== undefined ? time : state.clock.elapsedTime;
    let rev = reveal;
    let op = opacity;
    let yOff = 0;

    if (getFrameState) {
      const dynamic = getFrameState(t, scrollState.smooth);
      if (dynamic.reveal !== undefined) rev = dynamic.reveal;
      if (dynamic.opacity !== undefined) op = dynamic.opacity;
      if (dynamic.yOffset !== undefined) yOff = dynamic.yOffset;
    }

    material.uniforms.uTime.value = t;
    material.uniforms.uReveal.value = rev;
    material.uniforms.uOpacity.value = op;
    if (float) {
      group.position.set(position[0], position[1] + yOff + Math.sin(t * float.speed + float.phase) * float.amp, position[2]);
      group.rotation.set(rotation[0], rotation[1] + Math.sin(t * float.speed * 0.6 + float.phase) * 0.03, rotation[2]);
    } else {
      group.position.set(position[0], position[1] + yOff, position[2]);
      group.rotation.set(...rotation);
    }
    group.visible = op > 0.002 && rev > 0.001;
  });

  return (
    <primitive object={group}>
      <mesh geometry={geometry} material={material} renderOrder={5} />
    </primitive>
  );
}
