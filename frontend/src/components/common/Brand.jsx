import React from 'react';
import { Link } from 'react-router-dom';

export function FraudLensLogoMark({ size = 38 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0 }}
    >
      <defs>
        <linearGradient id="flBrandBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0D2A54" />
          <stop offset="55%" stopColor="#1668E3" />
          <stop offset="100%" stopColor="#0EA5C6" />
        </linearGradient>
        <linearGradient id="flBrandLens" x1="20" y1="20" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#BAE6FD" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#flBrandBg)" />
      <rect x="2" y="2" width="60" height="60" rx="14" stroke="white" strokeOpacity="0.18" strokeWidth="1.5" />
      <path
        d="M32 10L48 16.5V30.5C48 41.2 41.1 50.1 32 54C22.9 50.1 16 41.2 16 30.5V16.5L32 10Z"
        fill="white"
        fillOpacity="0.1"
        stroke="white"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <circle cx="30.5" cy="29.5" r="8.2" stroke="url(#flBrandLens)" strokeWidth="2.8" />
      <path d="M36.8 35.8L41.8 40.8" stroke="#67E8F9" strokeWidth="3" strokeLinecap="round" />
      <circle cx="30.5" cy="29.5" r="2.7" fill="#67E8F9" />
    </svg>
  );
}

export default function Brand({ dark = false }) {
  return (
    <Link to="/" className={`brand ${dark ? 'brand-dark' : ''}`}>
      <span style={{ background: 'transparent', padding: 0, boxShadow: '0 6px 16px rgba(14, 165, 198, 0.25)' }}>
        <FraudLensLogoMark size={38} />
      </span>
      <div>
        <strong>FraudLens</strong>
        <small>Pattern intelligence</small>
      </div>
    </Link>
  );
}
