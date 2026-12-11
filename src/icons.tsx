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
export const Pencil = ({ size = 28, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M11 4.5H6a2 2 0 0 0-2 2V18a2 2 0 0 0 2 2h11.5a2 2 0 0 0 2-2v-5" {...stroke(color)} />
    <Path d="M18.4 3.6a2 2 0 0 1 2.9 2.9L12.5 15.3 9 16l.7-3.5z" {...stroke(color)} />
  </Svg>
);
export const Barcode = ({ size = 30, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M3 7V5a1 1 0 0 1 1-1h2M18 4h2a1 1 0 0 1 1 1v2M21 17v2a1 1 0 0 1-1 1h-2M6 20H4a1 1 0 0 1-1-1v-2" {...stroke(color)} />
    <Line x1="7" y1="8" x2="7" y2="16" {...stroke(color)} />
    <Line x1="10" y1="8" x2="10" y2="16" {...stroke(color)} strokeWidth={2.6} />
    <Line x1="13" y1="8" x2="13" y2="16" {...stroke(color)} />
    <Line x1="15.5" y1="8" x2="15.5" y2="16" {...stroke(color)} strokeWidth={2.6} />
    <Line x1="18" y1="8" x2="18" y2="16" {...stroke(color)} />
  </Svg>
);
export const Bookmark = ({ size = 28, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M7 3.5h10a1 1 0 0 1 1 1V20l-6-4-6 4V4.5a1 1 0 0 1 1-1z" {...stroke(color)} />
  </Svg>
);
export const Close = ({ size = 30, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="12" cy="12" r="9.5" {...stroke(color)} />
    <Line x1="9" y1="9" x2="15" y2="15" {...stroke(color)} />
    <Line x1="15" y1="9" x2="9" y2="15" {...stroke(color)} />
  </Svg>
);
export const Bowl = ({ size = 28, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0z" {...stroke(color)} />
    <Path d="M9 3.5c-.9 1.1.9 2.2 0 3.3M12.5 3.5c-.9 1.1.9 2.2 0 3.3M16 3.5c-.9 1.1.9 2.2 0 3.3" {...stroke(color)} />
  </Svg>
);

// ---- Profile tab ----
export const Chevron = ({ size = 22, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M9 5l7 7-7 7" {...stroke(color)} strokeWidth={2} /></Svg>
);
export const Shoe = ({ size = 28, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M3 16.5V9.5c0-.8.9-1.2 1.5-.7l1.2 1c1.2 1 3 .8 3.9-.4l.6-.8 2.3 2.2c.7.7 1.6 1.1 2.6 1.3l3.3.6A2.6 2.6 0 0 1 21 15.3v1.2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" {...stroke(color)} />
    <Line x1="3" y1="14.5" x2="21" y2="14.5" {...stroke(color)} />
  </Svg>
);
export const Drumstick = ({ size = 28, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M14.5 3.5a6 6 0 0 1 0 12c-1.3 0-2.5-.4-3.4-1.1l-2.6 2.6a2.2 2.2 0 1 1-2.9 2.9 2.2 2.2 0 1 1-1.6-3.8 2.2 2.2 0 0 1 3.4-.9l2.6-2.6A6 6 0 0 1 14.5 3.5z" {...stroke(color)} />
    <Path d="M13 7.5a3.5 3.5 0 0 1 4 2" {...stroke(color)} />
  </Svg>
);
export const Bread = ({ size = 28, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M5.5 19.5c-2-2-1.5-6 2.5-10s9-6 11-4-.5 7-4.5 11-7 5-9 3z" {...stroke(color)} />
    <Path d="M10 9.5l2 2M13 7l2 2M7.5 12.5l2 2" {...stroke(color)} />
  </Svg>
);
export const Drop = ({ size = 28, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M12 3.5c3 3.6 6 7 6 10.5a6 6 0 0 1-12 0c0-3.5 3-6.9 6-10.5z" {...stroke(color)} />
    <Path d="M9.5 15a2.6 2.6 0 0 0 2.5 2.5" {...stroke(color)} />
  </Svg>
);
export const Scale = ({ size = 24, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" {...stroke(color)} />
    <Path d="M8 10a4 4 0 0 1 8 0z" {...stroke(color)} />
    <Line x1="12" y1="10" x2="13.3" y2="7.8" {...stroke(color)} />
  </Svg>
);
export const Target = ({ size = 24, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="12" cy="12" r="8.5" {...stroke(color)} />
    <Circle cx="12" cy="12" r="4.5" {...stroke(color)} />
    <Circle cx="12" cy="12" r="0.8" fill={color} stroke={color} />
  </Svg>
);
export const Flag = ({ size = 24, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Line x1="5.5" y1="21" x2="5.5" y2="3.5" {...stroke(color)} />
    <Path d="M5.5 4h12l-2.5 4 2.5 4h-12" {...stroke(color)} />
  </Svg>
);
export const Trend = ({ size = 24, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M3.5 7.5l6 6 3.5-3.5 7.5 7.5" {...stroke(color)} />
    <Path d="M15 17.5h5.5V12" {...stroke(color)} />
  </Svg>
);
export const Ruler = ({ size = 24, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M3 15.5L15.5 3l5.5 5.5L8.5 21z" {...stroke(color)} />
    <Path d="M7 11.5l2 2M10 8.5l1.5 1.5M13 5.5l2 2" {...stroke(color)} />
  </Svg>
);
export const Person = ({ size = 22, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="12" cy="8.5" r="3.8" {...stroke(color)} />
    <Path d="M4.5 20c.9-3.6 3.9-5.6 7.5-5.6s6.6 2 7.5 5.6" {...stroke(color)} />
  </Svg>
);
export const XMark = ({ size = 20, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Line x1="6" y1="6" x2="18" y2="18" {...stroke(color)} strokeWidth={2.2} />
    <Line x1="18" y1="6" x2="6" y2="18" {...stroke(color)} strokeWidth={2.2} />
  </Svg>
);
