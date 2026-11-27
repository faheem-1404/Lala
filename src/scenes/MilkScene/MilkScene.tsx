"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { DeviceProfile } from "@/hooks/useDeviceTier";
import { scrollState } from "@/hooks/scrollStore";
import { range, smoothstep, damp } from "@/utils/math";
import { Glass } from "./Glass";
import { Liquid } from "./Liquid";
import { MilkRibbon, type RibbonSpec } from "./MilkRibbon";
import { Ingredients } from "./Ingredients";
import { Droplets } from "./Droplets";
import { lalaAudio } from "@/utils/audio";

const RIBBONS: RibbonSpec[] = [
  { radius: 1.05, turns: 2.4, yFrom: -1.5, yTo: 1.5, phase: 0.4, direction: 1, tube: 0.17, tilt: 0.12 },
  { radius: 0.82, turns: 1.6, yFrom: 1.3, yTo: -1.3, phase: 2.6, direction: -1, tube: 0.12, tilt: 0.2 },
  { radius: 1.5, turns: 1.2, yFrom: -0.9, yTo: 1.1, phase: 4.1, direction: 1, tube: 0.14, tilt: 0.3 },
];

/**
 * Scene 01 + 02. Progress windows (story 0–1):
 *  0.00–0.14 hero: glass centred, one ribbon orbits, ingredients drift, camera dollies in.
 *  0.14–0.30 explosion: glass sinks away, three ribbons unwind outward, droplets burst, ingredients scatter.
 *  0.30–0.36 everything fades for the Sweet Universe.
 * Optimised: zero React state churn in the render loop; child uniforms driven directly in useFrame.
 */
export function MilkScene({ profile }: { profile: DeviceProfile }) {
  const glassGroup = useRef<THREE.Group>(null);
  const root = useRef<THREE.Group>(null);
  const splashed = useRef(false);

  const counts = useMemo(() => {
    const base = profile.tier === "low" ? 0.45 : profile.tier === "mid" ? 0.75 : 1;
    return {
      almonds: Math.round(26 * base),
      pistachios: Math.round(26 * base),
      saffron: Math.round(48 * base),
      droplets: profile.particles,
      segments: profile.ribbonSegments,
    };
  }, [profile]);

  useFrame((state, dt) => {
    const p = scrollState.smooth;
    const t = state.clock.elapsedTime;
    const burst = smoothstep(0.16, 0.31, p);
    const fade = 1 - smoothstep(0.3, 0.37, p);
    const glassFade = 1 - smoothstep(0.17, 0.25, p);

    if (glassGroup.current) {
      const sink = smoothstep(0.16, 0.27, p);
      glassGroup.current.position.y = damp(glassGroup.current.position.y, -sink * 4.2, 8, dt);
      const s = 1 - sink * 0.35;
      glassGroup.current.scale.setScalar(s);
      glassGroup.current.rotation.y = t * 0.12 + range(p, 0, 0.16) * 0.9;
      glassGroup.current.visible = glassFade > 0.001;
    }
    if (root.current) {
      root.current.rotation.y = damp(root.current.rotation.y, -range(p, 0, 0.34) * 0.5, 4, dt);
      root.current.visible = fade > 0.001;
    }
    if (burst > 0.35 && !splashed.current) {
      splashed.current = true;
      lalaAudio?.splash();
    }
    if (burst < 0.05) splashed.current = false;
  });

  return (
    <group ref={root}>
      <group ref={glassGroup}>
        <Glass profile={profile} />
        <Liquid />
        <Ingredients kind="almond" count={10} onSurface />
        <Ingredients kind="pistachio" count={12} onSurface />
        <Ingredients kind="saffron" count={14} onSurface />
      </group>

      <MilkRibbon spec={RIBBONS[0]} segments={counts.segments} />
      <MilkRibbon spec={RIBBONS[1]} segments={Math.round(counts.segments * 0.7)} isExtra />
      <MilkRibbon spec={RIBBONS[2]} segments={Math.round(counts.segments * 0.7)} isExtra />

      <Ingredients kind="almond" count={counts.almonds} />
      <Ingredients kind="pistachio" count={counts.pistachios} />
      <Ingredients kind="saffron" count={counts.saffron} />

      <Droplets count={counts.droplets} size={3.2} />
      <Droplets count={Math.round(counts.droplets * 0.25)} color="#e9c45a" size={2} spread={2.6} seed={11} />
    </group>
  );
}
