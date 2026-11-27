"use client";

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ribbonVertex, ribbonFragment } from "@/shaders/ribbon";
import { scrollState } from "@/hooks/scrollStore";
import { smoothstep } from "@/utils/math";

const KEY_DIR = new THREE.Vector3(-0.6, 0.7, 0.6).normalize();

export interface RibbonSpec {
  radius: number;
  turns: number;
  yFrom: number;
  yTo: number;
  phase: number;
  direction: 1 | -1;
  tube: number;
  tilt: number;
}

function helix(spec: RibbonSpec, points = 80) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= points; i++) {
    const t = i / points;
    const a = spec.phase + spec.direction * t * spec.turns * Math.PI * 2;
    const r = spec.radius * (1 + 0.12 * Math.sin(t * Math.PI * 3.0));
    const y = spec.yFrom + (spec.yTo - spec.yFrom) * t;
    pts.push(new THREE.Vector3(Math.cos(a) * r, y + Math.sin(a) * spec.tilt, Math.sin(a) * r));
  }
  return new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.5);
}

export function MilkRibbon({
  spec,
  segments,
  unwind,
  opacity,
  time,
  isExtra = false,
}: {
  spec: RibbonSpec;
  segments: number;
  unwind?: number;
  opacity?: number;
  time?: number;
  isExtra?: boolean;
}) {
  const geometry = useMemo(() => new THREE.TubeGeometry(helix(spec), segments, spec.tube, 12, false), [spec, segments]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: ribbonVertex,
        fragmentShader: ribbonFragment,
        uniforms: {
          uTime: { value: 0 },
          uUnwind: { value: 0 },
          uAmp: { value: 0.07 },
          uFlatten: { value: 1 },
          uOpacity: { value: 1 },
          uColor: { value: new THREE.Color("#fbf0e0") },
          uShadow: { value: new THREE.Color("#c9a070") },
          uRim: { value: new THREE.Color("#e9c45a") },
          uKeyDir: { value: KEY_DIR },
        },
        transparent: true,
        side: THREE.DoubleSide,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    const p = scrollState.smooth;
    const t = state.clock.elapsedTime;
    const u = unwind !== undefined ? unwind : smoothstep(0.15, 0.29, p);
    const fade = 1 - smoothstep(0.3, 0.37, p);
    const extra = smoothstep(0.14, 0.2, p) * fade;
    const op = opacity !== undefined ? opacity : (isExtra ? extra : fade);

    material.uniforms.uTime.value = time !== undefined ? time : t;
    material.uniforms.uUnwind.value = u;
    material.uniforms.uOpacity.value = op;
  });

  return <mesh geometry={geometry} material={material} renderOrder={3} frustumCulled={false} />;
}
