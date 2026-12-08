// SkyLayer.js — dessine étoiles, tracés et noms de constellations dans le <Svg> du viseur
import React from 'react';
import { Circle, G, Path, Text as SvgText } from 'react-native-svg';
import { project, type Frame, type WorldVec } from './skyMath';

const LIMIT = 4; // ignore les points très hors champ (évite les segments aberrants près des bords)

export type SkyStar = { id: string; name?: string; mag: number; w: WorldVec };
export type SkyConstellation = { id: string; name: string; lines: WorldVec[][]; center: WorldVec };
export type Sky = { stars: SkyStar[]; constellations: SkyConstellation[] };

type ScreenPoint = { x: number; y: number; visible: boolean };

type SkyLayerProps = {
  frame: Frame | null | undefined;
  sky: Sky | null | undefined;
  width: number;
  height: number;
  fovH: number;
  fovV: number;
  showLines?: boolean;
  showNames?: boolean;
};

export default function SkyLayer({ frame, sky, width, height, fovH, fovV, showLines = true, showNames = true }: SkyLayerProps) {
  if (!frame || !sky) return null;
  const cx = width / 2;
  const cy = height / 2;

  const toScreen = (w: WorldVec): ScreenPoint | null => {
    const pr = project(frame, w, fovH, fovV);
    if (!pr.inFront || Math.abs(pr.xN) > LIMIT || Math.abs(pr.yN) > LIMIT) return null;
    return { x: cx + pr.xN * cx, y: cy - pr.yN * cy, visible: pr.visible };
  };

  // Tous les segments dans un seul <Path> : bien plus léger qu'un <Line> par segment
  let d = '';
  const names: ({ id: string; name: string } & ScreenPoint)[] = [];
  if (showLines) {
    sky.constellations.forEach((c) => {
      let drawn = false;
      c.lines.forEach((line) => {
        for (let i = 1; i < line.length; i++) {
          const a = toScreen(line[i - 1]);
          const b = toScreen(line[i]);
          if (a && b && (a.visible || b.visible)) {
            d += `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
            drawn = true;
          }
        }
      });
      if (drawn && showNames) {
        const c0 = toScreen(c.center);
        if (c0) names.push({ id: c.id, name: c.name, ...c0 });
      }
    });
  }

  const stars: (SkyStar & ScreenPoint)[] = [];
  sky.stars.forEach((s) => {
    const p = toScreen(s.w);
    if (p && p.visible) stars.push({ ...s, ...p });
  });

  return (
    <G>
      {d !== '' && <Path d={d} stroke="#5fd068" strokeWidth={1.5} opacity={0.75} fill="none" />}

      {stars.map((s) => (
        <G key={s.id}>
          <Circle cx={s.x} cy={s.y} r={Math.max(1, 3.5 - 0.6 * s.mag)} fill="white" opacity={0.95} />
          {showNames && s.name && s.mag < 1.7 && (
            <SvgText x={s.x + 6} y={s.y - 6} fill="white" fontSize={12} opacity={0.85}>{s.name}</SvgText>
          )}
        </G>
      ))}

      {names.map((n) => (
        <SvgText key={n.id} x={n.x} y={n.y} fill="#b9b4ff" fontSize={15} textAnchor="middle" opacity={0.85}>
          {n.name}
        </SvgText>
      ))}
    </G>
  );
}
