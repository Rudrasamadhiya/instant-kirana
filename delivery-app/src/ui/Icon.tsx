/**
 * Instant Kirana — Professional SVG Icon Library
 * Clean stroke-based icons, 24×24 grid, 1.75px stroke.
 * All drawn as raw SVG paths — zero external dependencies beyond react-native-svg.
 */
import React from 'react';
import Svg, { Path, Circle, Line, Polyline, Rect, G, Ellipse } from 'react-native-svg';

type Props = {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  filled?: boolean;
};

export type IconName =
  | 'home' | 'home-filled'
  | 'store' | 'store-filled'
  | 'package' | 'package-filled'
  | 'cart' | 'cart-filled'
  | 'search'
  | 'mic'
  | 'location'
  | 'location-filled'
  | 'star' | 'star-filled'
  | 'chevron-right' | 'chevron-left' | 'chevron-down' | 'chevron-up'
  | 'arrow-left' | 'arrow-right'
  | 'close' | 'plus' | 'minus' | 'check'
  | 'edit' | 'trash' | 'camera' | 'image'
  | 'globe' | 'language'
  | 'wallet' | 'credit-card' | 'cash'
  | 'bell' | 'bell-filled'
  | 'help' | 'info' | 'alert'
  | 'user' | 'user-filled'
  | 'phone'
  | 'logout'
  | 'dashboard' | 'chart-bar'
  | 'history' | 'clock'
  | 'bike' | 'delivery'
  | 'bag' | 'bag-filled'
  | 'tag' | 'gift' | 'moon' | 'lightning'
  | 'settings' | 'shield'
  | 'eye' | 'eye-off'
  | 'refresh' | 'share'
  | 'address' | 'work'
  | 'add-image'
  | 'receipt'
  | 'track'
  | 'online-dot'
  | 'map'
  | 'money'
  | 'coupon'
  | 'filter'
  | 'sort';

const STROKE = { strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export default function Icon({ name, size = 24, color = '#0f172a', strokeWidth = 1.75, filled = false }: Props) {
  const s = { stroke: color, strokeWidth, fill: 'none', ...STROKE };
  const sf = { stroke: 'none', fill: color };
  const d = size;

  const icons: Record<IconName, React.JSX.Element> = {

    // ── Navigation ─────────────────────────────────────────

    'home': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9.5z" {...s} />
        <Path d="M9 21V12h6v9" {...s} />
      </Svg>
    ),
    'home-filled': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9.5z" fill={color} stroke={color} strokeWidth={strokeWidth} {...STROKE} />
        <Path d="M9 21V13h6v8" stroke="#fff" strokeWidth={1.5} fill="none" {...STROKE} />
      </Svg>
    ),

    'store': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M3 9h18v1a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V9z" {...s} />
        <Path d="M3 9l2-5h14l2 5" {...s} />
        <Path d="M5 13v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" {...s} />
        <Path d="M10 17h4" {...s} />
        <Line x1="9" y1="17" x2="15" y2="17" {...s} />
      </Svg>
    ),
    'store-filled': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M3 9h18v1a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V9z" fill={color} {...STROKE} />
        <Path d="M3 9l2-5h14l2 5" stroke={color} strokeWidth={strokeWidth} fill="none" {...STROKE} />
        <Path d="M5 13v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" fill={color} stroke={color} strokeWidth={strokeWidth} {...STROKE} />
        <Path d="M9 17h6" stroke="#fff" strokeWidth={1.5} fill="none" strokeLinecap="round" />
      </Svg>
    ),

    'package': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M16.5 9.4l-9-5.19" {...s} />
        <Path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" {...s} />
        <Polyline points="3.29 7 12 12 20.71 7" {...s} />
        <Line x1="12" y1="22" x2="12" y2="12" {...s} />
      </Svg>
    ),
    'package-filled': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" fill={color} stroke={color} strokeWidth={strokeWidth} {...STROKE} />
        <Polyline points="3.29 7 12 12 20.71 7" stroke="#fff" strokeWidth={1.5} fill="none" {...STROKE} />
        <Line x1="12" y1="22" x2="12" y2="12" stroke="#fff" strokeWidth={1.5} strokeLinecap="round" />
      </Svg>
    ),

    'cart': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" {...s} />
        <Line x1="3" y1="6" x2="21" y2="6" {...s} />
        <Path d="M16 10a4 4 0 0 1-8 0" {...s} />
      </Svg>
    ),
    'cart-filled': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" fill={color} stroke={color} strokeWidth={strokeWidth} {...STROKE} />
        <Line x1="3" y1="6" x2="21" y2="6" stroke="#fff" strokeWidth={1.5} strokeLinecap="round" />
        <Path d="M16 10a4 4 0 0 1-8 0" stroke="#fff" strokeWidth={1.5} fill="none" {...STROKE} />
      </Svg>
    ),

    'bag': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M6 2 4 6v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6l-2-4H6z" {...s} />
        <Path d="M4 6h16" {...s} />
        <Path d="M16 10a4 4 0 0 1-8 0" {...s} />
      </Svg>
    ),
    'bag-filled': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M6 2 4 6v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6l-2-4H6z" fill={color} stroke={color} strokeWidth={strokeWidth} {...STROKE} />
        <Path d="M4 6h16" stroke="#fff" strokeWidth={1.5} strokeLinecap="round" />
        <Path d="M16 10a4 4 0 0 1-8 0" stroke="#fff" strokeWidth={1.5} fill="none" {...STROKE} />
      </Svg>
    ),

    // ── Search & Input ──────────────────────────────────────

    'search': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Circle cx="11" cy="11" r="7.5" {...s} />
        <Line x1="21" y1="21" x2="16.5" y2="16.5" {...s} />
      </Svg>
    ),
    'mic': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Rect x="9" y="2" width="6" height="11" rx="3" {...s} />
        <Path d="M5 10a7 7 0 0 0 14 0" {...s} />
        <Line x1="12" y1="19" x2="12" y2="23" {...s} />
        <Line x1="8" y1="23" x2="16" y2="23" {...s} />
      </Svg>
    ),
    'filter': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Polyline points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" {...s} />
      </Svg>
    ),
    'sort': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Line x1="3" y1="6" x2="21" y2="6" {...s} />
        <Line x1="6" y1="12" x2="18" y2="12" {...s} />
        <Line x1="9" y1="18" x2="15" y2="18" {...s} />
      </Svg>
    ),

    // ── Location ────────────────────────────────────────────

    'location': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" {...s} />
        <Circle cx="12" cy="9" r="2.5" {...s} />
      </Svg>
    ),
    'location-filled': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill={color} stroke={color} strokeWidth={strokeWidth} {...STROKE} />
        <Circle cx="12" cy="9" r="2.5" fill="#fff" />
      </Svg>
    ),
    'map': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Polyline points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" {...s} />
        <Line x1="8" y1="2" x2="8" y2="18" {...s} />
        <Line x1="16" y1="6" x2="16" y2="22" {...s} />
      </Svg>
    ),
    'address': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9.5z" {...s} />
        <Path d="M9 21V12h6v9" {...s} />
        <Circle cx="12" cy="7" r="1" fill={color} stroke={color} />
      </Svg>
    ),
    'work': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Rect x="2" y="7" width="20" height="14" rx="2" {...s} />
        <Path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" {...s} />
        <Line x1="12" y1="12" x2="12" y2="12" {...s} />
        <Path d="M2 13h20" {...s} />
      </Svg>
    ),

    // ── Stars & Ratings ─────────────────────────────────────

    'star': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Polyline points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" {...s} />
      </Svg>
    ),
    'star-filled': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Polyline points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill={color} stroke={color} strokeWidth={strokeWidth} {...STROKE} />
      </Svg>
    ),

    // ── Chevrons / Arrows ───────────────────────────────────

    'chevron-right': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Polyline points="9 18 15 12 9 6" {...s} />
      </Svg>
    ),
    'chevron-left': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Polyline points="15 18 9 12 15 6" {...s} />
      </Svg>
    ),
    'chevron-down': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Polyline points="6 9 12 15 18 9" {...s} />
      </Svg>
    ),
    'chevron-up': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Polyline points="18 15 12 9 6 15" {...s} />
      </Svg>
    ),
    'arrow-left': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Line x1="20" y1="12" x2="4" y2="12" {...s} />
        <Polyline points="10 18 4 12 10 6" {...s} />
      </Svg>
    ),
    'arrow-right': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Line x1="4" y1="12" x2="20" y2="12" {...s} />
        <Polyline points="14 6 20 12 14 18" {...s} />
      </Svg>
    ),

    // ── Actions ─────────────────────────────────────────────

    'close': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Line x1="18" y1="6" x2="6" y2="18" {...s} />
        <Line x1="6" y1="6" x2="18" y2="18" {...s} />
      </Svg>
    ),
    'plus': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Line x1="12" y1="5" x2="12" y2="19" {...s} />
        <Line x1="5" y1="12" x2="19" y2="12" {...s} />
      </Svg>
    ),
    'minus': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Line x1="5" y1="12" x2="19" y2="12" {...s} />
      </Svg>
    ),
    'check': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Polyline points="20 6 9 17 4 12" {...s} />
      </Svg>
    ),
    'edit': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" {...s} />
        <Path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" {...s} />
      </Svg>
    ),
    'trash': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Polyline points="3 6 5 6 21 6" {...s} />
        <Path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" {...s} />
        <Path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" {...s} />
        <Line x1="10" y1="11" x2="10" y2="17" {...s} />
        <Line x1="14" y1="11" x2="14" y2="17" {...s} />
      </Svg>
    ),
    'camera': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" {...s} />
        <Circle cx="12" cy="13" r="4" {...s} />
      </Svg>
    ),
    'image': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Rect x="3" y="3" width="18" height="18" rx="2" {...s} />
        <Circle cx="8.5" cy="8.5" r="1.5" {...s} />
        <Polyline points="21 15 16 10 5 21" {...s} />
      </Svg>
    ),
    'add-image': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M21 12V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h8" {...s} />
        <Circle cx="8.5" cy="8.5" r="1.5" {...s} />
        <Polyline points="3 17 9 11 14 16" {...s} />
        <Line x1="17" y1="3" x2="17" y2="9" {...s} />
        <Line x1="14" y1="6" x2="20" y2="6" {...s} />
      </Svg>
    ),
    'refresh': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Polyline points="23 4 23 10 17 10" {...s} />
        <Path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" {...s} />
      </Svg>
    ),
    'share': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Circle cx="18" cy="5" r="3" {...s} />
        <Circle cx="6" cy="12" r="3" {...s} />
        <Circle cx="18" cy="19" r="3" {...s} />
        <Line x1="8.59" y1="13.51" x2="15.42" y2="17.49" {...s} />
        <Line x1="15.41" y1="6.51" x2="8.59" y2="10.49" {...s} />
      </Svg>
    ),
    'eye': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" {...s} />
        <Circle cx="12" cy="12" r="3" {...s} />
      </Svg>
    ),
    'eye-off': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" {...s} />
        <Path d="M1 1l22 22" {...s} />
      </Svg>
    ),

    // ── Payment & Finance ────────────────────────────────────

    'globe': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Circle cx="12" cy="12" r="10" {...s} />
        <Path d="M2 12h20" {...s} />
        <Path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10A15.3 15.3 0 0 1 12 2z" {...s} />
      </Svg>
    ),
    'language': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M5 8l6 6" {...s} />
        <Path d="M4 14l6-6 2-3" {...s} />
        <Path d="M2 5h12" {...s} />
        <Path d="M7 2h1" {...s} />
        <Path d="M22 22l-5-10-5 10" {...s} />
        <Path d="M14 18h6" {...s} />
      </Svg>
    ),
    'wallet': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4" {...s} />
        <Path d="M4 6v12a2 2 0 0 0 2 2h14v-4" {...s} />
        <Path d="M18 12a2 2 0 0 0-2 2c0 1.1.9 2 2 2h4v-4h-4z" {...s} />
      </Svg>
    ),
    'credit-card': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Rect x="1" y="4" width="22" height="16" rx="2" {...s} />
        <Line x1="1" y1="10" x2="23" y2="10" {...s} />
        <Line x1="5" y1="15" x2="10" y2="15" {...s} />
      </Svg>
    ),
    'cash': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Rect x="1" y="4" width="22" height="14" rx="2" {...s} />
        <Path d="M1 10h22" {...s} />
        <Circle cx="12" cy="14" r="2" {...s} />
      </Svg>
    ),
    'money': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M12 2v20M17 5H9.5a3.5 3.5 0 1 0 0 7h5a3.5 3.5 0 1 1 0 7H6" {...s} />
      </Svg>
    ),

    // ── Notifications ────────────────────────────────────────

    'bell': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" {...s} />
        <Path d="M13.73 21a2 2 0 0 1-3.46 0" {...s} />
      </Svg>
    ),
    'bell-filled': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" fill={color} stroke={color} strokeWidth={strokeWidth} {...STROKE} />
        <Path d="M13.73 21a2 2 0 0 1-3.46 0" stroke={color} strokeWidth={strokeWidth} fill="none" {...STROKE} />
      </Svg>
    ),

    // ── Info / Status ─────────────────────────────────────────

    'help': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Circle cx="12" cy="12" r="10" {...s} />
        <Path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" {...s} />
        <Line x1="12" y1="17" x2="12.01" y2="17" {...s} />
      </Svg>
    ),
    'info': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Circle cx="12" cy="12" r="10" {...s} />
        <Line x1="12" y1="8" x2="12" y2="12" {...s} />
        <Line x1="12" y1="16" x2="12.01" y2="16" {...s} />
      </Svg>
    ),
    'alert': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" {...s} />
        <Line x1="12" y1="9" x2="12" y2="13" {...s} />
        <Line x1="12" y1="17" x2="12.01" y2="17" {...s} />
      </Svg>
    ),
    'shield': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" {...s} />
      </Svg>
    ),
    'online-dot': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Circle cx="12" cy="12" r="7" fill={color} />
        <Circle cx="12" cy="12" r="11" stroke={color} strokeWidth={1.5} fill="none" strokeOpacity={0.25} />
      </Svg>
    ),

    // ── User / Auth ───────────────────────────────────────────

    'user': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" {...s} />
        <Circle cx="12" cy="7" r="4" {...s} />
      </Svg>
    ),
    'user-filled': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" fill={color} stroke={color} strokeWidth={strokeWidth} {...STROKE} />
        <Circle cx="12" cy="7" r="4" fill={color} stroke={color} strokeWidth={strokeWidth} />
      </Svg>
    ),
    'phone': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.07 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3 1.17h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" {...s} />
      </Svg>
    ),
    'logout': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" {...s} />
        <Polyline points="16 17 21 12 16 7" {...s} />
        <Line x1="21" y1="12" x2="9" y2="12" {...s} />
      </Svg>
    ),

    // ── Dashboard / Analytics ─────────────────────────────────

    'dashboard': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Rect x="3" y="3" width="7" height="7" {...s} />
        <Rect x="14" y="3" width="7" height="7" {...s} />
        <Rect x="14" y="14" width="7" height="7" {...s} />
        <Rect x="3" y="14" width="7" height="7" {...s} />
      </Svg>
    ),
    'chart-bar': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Line x1="18" y1="20" x2="18" y2="10" {...s} />
        <Line x1="12" y1="20" x2="12" y2="4" {...s} />
        <Line x1="6" y1="20" x2="6" y2="14" {...s} />
        <Line x1="2" y1="20" x2="22" y2="20" {...s} />
      </Svg>
    ),

    // ── Time / History ────────────────────────────────────────

    'history': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Polyline points="1 4 1 10 7 10" {...s} />
        <Path d="M3.51 15a9 9 0 1 0 .49-5" {...s} />
        <Polyline points="12 7 12 12 15 15" {...s} />
      </Svg>
    ),
    'clock': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Circle cx="12" cy="12" r="10" {...s} />
        <Polyline points="12 6 12 12 16 14" {...s} />
      </Svg>
    ),
    'receipt': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Polyline points="5 3 3 3 3 21 5 21 7 18 9 21 11 18 13 21 15 18 17 21 19 18 21 21 21 3" {...s} />
        <Path d="M9 8h6M9 12h6M9 16h4" {...s} />
      </Svg>
    ),
    'track': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Circle cx="12" cy="12" r="3" {...s} />
        <Path d="M6.343 17.657a8 8 0 1 1 11.314 0" {...s} />
        <Path d="M3.515 20.485a12 12 0 1 1 16.97 0" {...s} />
      </Svg>
    ),

    // ── Delivery ──────────────────────────────────────────────

    'bike': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Circle cx="5.5" cy="17.5" r="3.5" {...s} />
        <Circle cx="18.5" cy="17.5" r="3.5" {...s} />
        <Path d="M15 6H9l-3 7.5" {...s} />
        <Path d="M15 6l3 7.5" {...s} />
        <Path d="M12 6V3.5A1.5 1.5 0 0 1 13.5 2H16" {...s} />
        <Line x1="9" y1="13.5" x2="18.5" y2="13.5" {...s} />
      </Svg>
    ),
    'delivery': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Rect x="1" y="3" width="15" height="13" rx="1" {...s} />
        <Path d="M16 8h4l3 6v3h-7V8z" {...s} />
        <Circle cx="5.5" cy="18.5" r="2.5" {...s} />
        <Circle cx="18.5" cy="18.5" r="2.5" {...s} />
        <Line x1="9" y1="16" x2="13" y2="16" {...s} />
      </Svg>
    ),

    // ── Offers & Promo ────────────────────────────────────────

    'tag': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" {...s} />
        <Line x1="7" y1="7" x2="7.01" y2="7" {...s} />
      </Svg>
    ),
    'coupon': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Rect x="2" y="5" width="20" height="14" rx="2" {...s} />
        <Path d="M2 10h20" {...s} />
        <Path d="M6 5v4M6 14v4M18 5v4M18 14v4" {...s} />
        <Path d="M9 13h6M9 16h2" {...s} />
      </Svg>
    ),
    'gift': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Polyline points="20 12 20 22 4 22 4 12" {...s} />
        <Rect x="2" y="7" width="20" height="5" {...s} />
        <Line x1="12" y1="22" x2="12" y2="7" {...s} />
        <Path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" {...s} />
        <Path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" {...s} />
      </Svg>
    ),
    'moon': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" {...s} />
      </Svg>
    ),
    'lightning': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Polyline points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" {...s} />
      </Svg>
    ),

    // ── Settings ──────────────────────────────────────────────

    'settings': (
      <Svg width={d} height={d} viewBox="0 0 24 24">
        <Circle cx="12" cy="12" r="3" {...s} />
        <Path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" {...s} />
      </Svg>
    ),
  };

  return icons[name] ?? (
    <Svg width={d} height={d} viewBox="0 0 24 24">
      <Circle cx="12" cy="12" r="9" {...s} />
    </Svg>
  );
}
