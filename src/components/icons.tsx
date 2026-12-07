import type { SVGProps } from 'react';
import type { StepIcon } from '../types';

type IconProps = SVGProps<SVGSVGElement>;

const base = (props: IconProps): IconProps => ({
  'aria-hidden': true,
  focusable: false,
  ...props,
});

export function CameraIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...base(props)}>
      <rect x="3.75" y="2.75" width="16.5" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="12" cy="9" r="3.4" stroke="currentColor" strokeWidth="1.4" />
      <path d="M12 12.4v2.1" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M9.5 17.75v3.5M14.5 17.75v3.5M6.5 21.25h11"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...base(props)}>
      <path
        d="M12 2.5 4.25 5.4v6.1c0 4.6 3.2 8.4 7.75 9.9 4.55-1.5 7.75-5.3 7.75-9.9V5.4L12 2.5Z"
        fill="#F1F3F6"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SensorIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...base(props)}>
      <rect x="8.25" y="2.75" width="7.5" height="5.5" rx="1.2" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="10.75" cy="5.5" r="0.75" fill="currentColor" />
      <circle cx="13.25" cy="5.5" r="0.75" fill="currentColor" />
      <path d="M8.5 11.5c2 1.3 5 1.3 7 0" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <path
        d="M5.5 14.25c3.6 2.4 9.4 2.4 13 0"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M2.75 17.5c5 3.4 13.5 3.4 18.5 0"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function KeypadIcon(props: IconProps) {
  const dots = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      dots.push(
        <circle
          key={`${row}-${col}`}
          cx={5.25 + col * 4.5}
          cy={10 + row * 4.5}
          r="1.55"
          stroke="currentColor"
          strokeWidth="1.1"
        />,
      );
    }
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" {...base(props)}>
      <path
        d="M9.25 6.25 12 3.5l2.75 2.75"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {dots}
    </svg>
  );
}

export const stepIcons: Record<StepIcon, (props: IconProps) => JSX.Element> = {
  camera: CameraIcon,
  shield: ShieldIcon,
  sensor: SensorIcon,
  keypad: KeypadIcon,
};

/** Solid triangle used for the accordion state indicator. */
export function TriangleIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 10 7" fill="currentColor" {...base(props)}>
      <path d="M5 7 0 0h10L5 7Z" />
    </svg>
  );
}

export function MinusIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 12 12" fill="none" {...base(props)}>
      <path d="M2 6h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 12 12" fill="none" {...base(props)}>
      <path d="M2 6h8M6 2v8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function TruckIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 28 24" fill="none" {...base(props)}>
      <path
        d="M8 4.5h11v12.25M19 8.5h3.6l3.15 4.1v4.15H24"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M11.4 16.75h5.1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M2 8.5h8M3.5 12.5h6.5M5 4.5h1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="8.6" cy="17.25" r="2.6" stroke="currentColor" strokeWidth="2" />
      <circle cx="21.4" cy="17.25" r="2.6" stroke="currentColor" strokeWidth="2" />
      <path d="M5 16.75H4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" {...base(props)}>
      <path
        d="m3.5 8.5 3 3 6-7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" {...base(props)}>
      <path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
