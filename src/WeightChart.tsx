import React, { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';
import { addDays, parseDate, rollingAverage, type Point } from './logic';
import { T, useTheme } from './ui';

const short = (d: string) => parseDate(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

/**
 * Last 8 weeks. The blue line is your 7-day average, faint dots are each weigh-in.
 * Numbers sit on the right, dashed lines mark the dates along the bottom.
 */
export function WeightChart({ points, end, height = 220 }: { points: Point[]; end: string; height?: number }) {
  const t = useTheme();
  const [W, setW] = useState(0);
  const H = height;
  const from = addDays(end, -55);
  const pts = points.filter(p => p.date >= from && p.date <= end);

  if (pts.length < 2) {
    return <View style={{ height: 110, justifyContent: 'center' }}><T mute style={{ textAlign: 'center' }}>Weigh in a couple of times to see your trend.</T></View>;
  }
  const avg = rollingAverage(pts);
  const vals = pts.map(p => p.value);
  const step = Math.max(1, Math.ceil((Math.max(...vals) - Math.min(...vals) + 2) / 5));
  const lo = Math.floor((Math.min(...vals) - 1) / step) * step;
  const hi = Math.ceil((Math.max(...vals) + 1) / step) * step;
  const L = 4, R = 40, TOP = 10, B = 26;
  const span = parseDate(end).getTime() - parseDate(from).getTime();
  const x = (d: string) => L + ((parseDate(d).getTime() - parseDate(from).getTime()) / span) * (W - L - R);
  const y = (v: number) => TOP + ((hi - v) / (hi - lo)) * (H - TOP - B);
  const ticks: number[] = [];
  for (let v = lo; v <= hi; v += step) ticks.push(v);
  // four date guides: 8, 6, 4 and 2 weeks ago... evenly spread across the window
  const guides = [0, 1, 2, 3].map(i => addDays(from, Math.round((i * 55) / 3)));
  const last = avg[avg.length - 1];

  return (
    <View onLayout={e => setW(e.nativeEvent.layout.width)} style={{ height: H }}>
      {W > 0 && (
        <Svg width={W} height={H}>
          {guides.map((d, i) => (
            <React.Fragment key={d}>
              <Line x1={x(d)} x2={x(d)} y1={TOP} y2={H - B + 4} stroke={t.line} strokeDasharray="3 4" />
              {i < 3 && <SvgText x={x(d) + 4} y={H - 6} fontSize={11} fill={t.mute}>{short(d)}</SvgText>}
            </React.Fragment>
          ))}
          {ticks.map(v => <SvgText key={v} x={W - R + 10} y={y(v) + 4} fontSize={11} fill={t.mute}>{v}</SvgText>)}
          {pts.map(p => <Circle key={p.date} cx={x(p.date)} cy={y(p.value)} r={2.5} fill={t.mute} opacity={0.45} />)}
          <Polyline points={avg.map(p => `${x(p.date)},${y(p.value)}`).join(' ')} fill="none" stroke={t.acc} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
          <Circle cx={x(last.date)} cy={y(last.value)} r={5} fill={t.bg} stroke={t.acc} strokeWidth={2.5} />
        </Svg>
      )}
    </View>
  );
}
