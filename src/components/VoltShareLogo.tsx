import React from 'react';

interface VoltShareLogoProps {
  className?: string;
  size?: number;
  variant?: 'default' | 'inverted';
}

export function VoltShareLogo({
  className = '',
  size = 32,
  variant = 'default',
}: VoltShareLogoProps) {
  const pinFill = variant === 'inverted' ? '#A3E635' : '#0B192C';
  const boltFill = variant === 'inverted' ? '#0B192C' : '#A3E635';
  const ringStroke = variant === 'inverted' ? '#0B192C' : '#84CC16';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Location Pin outer body */}
      <path
        d="M20 3C12.268 3 6 9.268 6 17C6 26.8 18.2 36.2 19.35 37.07C19.735 37.36 20.265 37.36 20.65 37.07C21.8 36.2 34 26.8 34 17C34 9.268 27.732 3 20 3Z"
        fill={pinFill}
      />
      {/* Subtle inner precision ring */}
      <circle
        cx="20"
        cy="16.5"
        r="9.5"
        stroke={ringStroke}
        strokeWidth="1.25"
        strokeOpacity="0.45"
      />
      {/* Electric Bolt core */}
      <path
        d="M21.4 8.5L14.2 18.1H19.4L18.1 25.5L25.8 15.6H20.5L21.4 8.5Z"
        fill={boltFill}
      />
    </svg>
  );
}
