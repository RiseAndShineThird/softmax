import React from 'react';
import Svg, { Circle, Line, Path } from 'react-native-svg';

type P = { size?: number; color: string };
const stroke = (color: string) => ({ stroke: color, strokeWidth: 1.8, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const });

export const Flame = ({ size = 28, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.2 1.2-3.6 2.4-4.6.3 1.6 1 2.6 2.1 3.1C11 9 11.2 5.8 12 3z" {...stroke(color)} />
  </Svg>
);
export const Gauge = ({ size = 28, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" {...stroke(color)} />
    <Path d="M7.5 14a4.5 4.5 0 0 1 9 0" {...stroke(color)} />
    <Line x1="12" y1="14" x2="14" y2="11.5" {...stroke(color)} />
  </Svg>
);
export const Gear = ({ size = 22, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="12" cy="12" r="3" {...stroke(color)} />
    <Path d="M12 2.5l1.6 2.3 2.7-.6.6 2.7 2.3 1.6-1.2 2.5 1.2 2.5-2.3 1.6-.6 2.7-2.7-.6L12 21.5l-1.6-2.3-2.7.6-.6-2.7-2.3-1.6L6 13 4.8 10.5l2.3-1.6.6-2.7 2.7.6z" {...stroke(color)} />
  </Svg>
);
export const Info = ({ size = 22, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="12" cy="12" r="9" {...stroke(color)} />
    <Line x1="12" y1="11" x2="12" y2="16.5" {...stroke(color)} />
    <Circle cx="12" cy="7.8" r="0.6" fill={color} stroke={color} />
  </Svg>
);
export const Plus = ({ size = 30, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="12" cy="12" r="9.5" {...stroke(color)} />
    <Line x1="12" y1="7.5" x2="12" y2="16.5" {...stroke(color)} />
    <Line x1="7.5" y1="12" x2="16.5" y2="12" {...stroke(color)} />
  </Svg>
);
export const ArrowDown = ({ size = 80, color }: P) => (
  <Svg width={size * 0.4} height={size} viewBox="0 0 20 50">
    <Line x1="10" y1="2" x2="10" y2="46" {...stroke(color)} strokeWidth={1.5} />
    <Path d="M3 39l7 7 7-7" {...stroke(color)} strokeWidth={1.5} />
  </Svg>
);
