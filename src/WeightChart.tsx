import React, { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';
import { addDays, parseDate, rollingAverage, type Point } from './logic';
import { T, useTheme } from './ui';

const short = (d: string) => parseDate(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

/** Last 8 weeks: daily weigh-ins as dots, 7-day rolling average as a line. */
export function WeightChart({ points, end }: { points: Point[]; end: string }) {
  const t = useTheme();
  const [W, setW] = useState(0);
  const H = 240;
  const from = addDays(end, -55);
  const pts = points.filter(p => p.date >= from && p.date <= end);

  if (pts.length < 2) {
    return <View style={{ height: 120, justifyContent: 'center' }}><T mute style={{ textAlign: 'center' }}>Log a couple of weigh-ins to see your trend.</T></View>;
  }
  const avg = rollingAverage(pts);
  const vals = pts.map(p => p.value);
  const lo = Math.floor(Math.min(...vals) - 1);
  const hi = Math.ceil(Math.max(...vals) + 1);
  const L = 36, R = 8, TOP = 8, B = 24;
  const span = parseDate(end).getTime() - parseDate(from).getTime();
  const x = (d: string) => L + ((parseDate(d).getTime() - parseDate(from).getTime()) / span) * (W - L - R);
  const y = (v: number) => TOP + ((hi - v) / (hi - lo)) * (H - TOP - B);
  const step = Math.max(1, Math.ceil((hi - lo) / 5));
  const ticks: number[] = [];
  for (let v = lo; v <= hi; v += step) ticks.push(v);

  return (
    <View onLayout={e => setW(e.nativeEvent.layout.width)} style={{ height: H }}>
      {W > 0 && (
        <Svg width={W} height={H}>
          {ticks.map(v => (
            <React.Fragment key={v}>
              <Line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke={t.line} />
              <SvgText x={L - 6} y={y(v) + 4} fontSize={11} fill={t.mute} textAnchor="end">{v}</SvgText>
            </React.Fragment>
          ))}
          <SvgText x={L} y={H - 6} fontSize={11} fill={t.mute}>{short(from)}</SvgText>
          <SvgText x={W - R} y={H - 6} fontSize={11} fill={t.mute} textAnchor="end">{short(end)}</SvgText>
          {pts.map(p => <Circle key={p.date} cx={x(p.date)} cy={y(p.value)} r={3} fill={t.mute} opacity={0.5} />)}
          <Polyline points={avg.map(p => `${x(p.date)},${y(p.value)}`).join(' ')} fill="none" stroke={t.acc} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
        </Svg>
      )}
    </View>
  );
}
