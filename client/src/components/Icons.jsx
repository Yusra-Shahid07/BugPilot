// Saare icons inline SVG mein — koi icon library nahi.
import { useId } from 'react';

export function BugIcon({ size = 56, className = '' }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`bugBody${id}`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="var(--color-bug-light)" />
          <stop offset="0.55" stopColor="var(--color-bug-mid)" />
          <stop offset="1" stopColor="var(--color-icon)" />
        </radialGradient>
      </defs>
      <g stroke="var(--color-icon)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        {/* antennae */}
        <path d="M27 14l-3-5" />
        <path d="M37 14l3-5" />
        {/* legs */}
        <path d="M17 31l-5-3-3 2" />
        <path d="M16 40H9l-3 2" />
        <path d="M18 49l-5 4-1 4" />
        <path d="M47 31l5-3 3 2" />
        <path d="M48 40h7l3 2" />
        <path d="M46 49l5 4 1 4" />
      </g>
      {/* head */}
      <path d="M23.5 22c0-5 3.8-8.5 8.5-8.5s8.5 3.5 8.5 8.5z" fill="var(--color-icon)" />
      {/* body */}
      <path
        d="M32 21.5c9.2 0 16.5 7.6 16.5 17.5S41.2 57.5 32 57.5 15.5 48.9 15.5 39 22.8 21.5 32 21.5z"
        fill={`url(#bugBody${id})`}
      />
      {/* wing split */}
      <path d="M32 23v34" stroke="var(--color-icon)" strokeWidth="2.4" />
      <path d="M33.4 25v30" stroke="var(--color-card-bg)" strokeOpacity="0.55" strokeWidth="1.2" />
      {/* shine */}
      <path
        d="M21.5 34c1-3.5 3.5-6.5 7-8"
        stroke="#fff"
        strokeOpacity="0.35"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Background ke soft layered shapes aur leaves (mockup jaise)
export function BackgroundShapes({ showLeaves = false }) {
  const id = useId().replace(/:/g, '');
  return (
    <div className="bg-shapes" aria-hidden="true">

      <svg className="bg-corner bg-bottom-left" viewBox="0 0 520 480" preserveAspectRatio="xMinYMax meet">
        <defs>
          <linearGradient id={`darkBL${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--color-shape-dark-light)" />
            <stop offset="1" stopColor="var(--color-shape-dark)" />
          </linearGradient>
        </defs>
        <path d="M0 110C100 100 185 160 225 245 265 330 310 400 345 480H0z" fill="var(--color-shape-light)" />
        <path d="M0 215C80 215 140 270 160 345 175 400 205 445 240 480H0z" fill="var(--color-shape-mid)" opacity="0.75" />
        <path d="M0 250C65 262 105 315 100 375 97 415 80 450 62 480H0z" fill={`url(#darkBL${id})`} />
      </svg>


      {showLeaves && (
        <>
      <svg className="bg-leaves bg-leaves-left" viewBox="0 0 200 260">
        <path d="M30 250C60 180 95 110 160 20" stroke="var(--color-leaf)" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M150 30c-30 5-50 25-55 50 30-3 50-22 55-50z" fill="var(--color-leaf)" />
        <path d="M120 75c-32 0-55 15-65 40 32 5 55-12 65-40z" fill="var(--color-leaf)" />
        <path d="M95 120c-30-5-55 5-70 28 30 10 55 0 70-28z" fill="var(--color-leaf)" />
        <path d="M118 88c22-20 50-24 75-10-20 22-48 25-75 10z" fill="var(--color-leaf)" />
      </svg>

      <svg className="bg-leaves bg-leaves-right" viewBox="0 0 200 260">
        <path d="M170 250C140 180 105 110 40 20" stroke="var(--color-leaf)" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M50 30c30 5 50 25 55 50-30-3-50-22-55-50z" fill="var(--color-leaf)" />
        <path d="M80 75c32 0 55 15 65 40-32 5-55-12-65-40z" fill="var(--color-leaf)" />
        <path d="M105 120c30-5 55 5 70 28-30 10-55 0-70-28z" fill="var(--color-leaf)" />
        <path d="M82 88C60 68 32 64 7 78c20 22 48 25 75 10z" fill="var(--color-leaf)" />
      </svg>
        </>
      )}
    </div>
  );
}

// Card ke corners ke upar aane wali waves (mockup mein card ka top-right
// aur bottom-right corner background ke neeche chhupa hua hai)
export function CardCornerShapes() {
  const id = useId().replace(/:/g, '');
  const dark = (gid) => (
    <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="var(--color-shape-dark-light)" />
      <stop offset="1" stopColor="var(--color-shape-dark)" />
    </linearGradient>
  );
  return (
    <>
      {/* Card ka top-right corner svg point (300,120) pe hai */}
      <svg className="card-corner card-corner-top" viewBox="0 0 1400 700" overflow="visible" aria-hidden="true">
        <defs>{dark(`cornerTop${id}`)}</defs>
        <path d="M30 -500C40 -300 50 -100 60 0C80 90 160 150 250 160 300 165 318 250 400 330 480 410 700 450 1000 460 1150 465 1300 462 1400 460V-500z" fill="var(--color-shape-light)" />
        <path d="M262 -500C272 -300 282 -100 290 0C310 60 380 88 465 92 560 96 620 135 700 178 780 220 850 235 1000 238 1150 240 1300 236 1400 234V-500z" fill="var(--color-shape-mid)" opacity="0.8" />
        <path d="M540 -500C548 -300 555 -100 560 0C580 40 650 62 750 64 850 66 960 50 1100 40 1250 30 1350 28 1400 28V-500z" fill="var(--color-shape-light)" opacity="0.85" />
        <path d="M292 142C360 140 425 185 475 250 532 322 605 365 710 385 860 412 1100 405 1400 398V255C1100 266 860 258 730 236 610 214 528 162 462 140 402 120 340 124 292 142z" fill={`url(#cornerTop${id})`} />
      </svg>

      {/* Card ka bottom-right corner svg point (300,580) pe hai */}
      <svg className="card-corner card-corner-bottom" viewBox="0 0 1400 1100" overflow="visible" aria-hidden="true">
        <defs>{dark(`cornerBottom${id}`)}</defs>
        <path d="M-300 1100C-200 930 -90 770 0 700C80 620 190 568 290 560 400 550 520 500 640 420 740 355 850 330 1000 322 1150 316 1300 314 1400 314V1100z" fill="var(--color-shape-light)" />
        <path d="M-80 1100C10 930 100 760 180 700C260 640 350 615 450 605 560 594 660 550 760 495 830 458 920 446 1050 442 1200 438 1320 437 1400 437V1100z" fill="var(--color-shape-mid)" opacity="0.8" />
        <path d="M150 1100C230 920 310 750 380 700C440 655 520 640 610 635 700 630 800 600 900 568 1000 540 1150 530 1400 528V1100z" fill={`url(#cornerBottom${id})`} />
      </svg>
    </>
  );
}

export function UploadCloudIcon({ size = 80 }) {
  return (
    <svg width={size} height={size * 0.75} viewBox="0 0 80 60" fill="none" aria-hidden="true">
      <path
        d="M24 46H19C11.8 46 6 40.4 6 33.5 6 27.1 11 21.8 17.5 21.1 19.6 12.4 27.5 6 37 6c9.8 0 17.9 6.9 19.6 16 7.6.4 13.4 6.4 13.4 13.6C70 41.3 65.3 46 59.5 46H56"
        stroke="var(--color-icon)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M40 54V28M40 28l-9 9M40 28l9 9"
        stroke="var(--color-icon)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SparkleIcon({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="currentColor" aria-hidden="true">
      <path d="M14 6c.9 5.6 3.4 8.1 9 9-5.6.9-8.1 3.4-9 9-.9-5.6-3.4-8.1-9-9 5.6-.9 8.1-3.4 9-9z" />
      <path d="M27 3c.45 2.8 1.7 4.05 4.5 4.5-2.8.45-4.05 1.7-4.5 4.5-.45-2.8-1.7-4.05-4.5-4.5C25.3 7.05 26.55 5.8 27 3z" />
      <path d="M26 22c.45 2.8 1.7 4.05 4.5 4.5-2.8.45-4.05 1.7-4.5 4.5-.45-2.8-1.7-4.05-4.5-4.5 2.8-.45 4.05-1.7 4.5-4.5z" />
    </svg>
  );
}

export function CloseIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function ArrowUpIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 20V5M12 5l-6.5 6.5M12 5l6.5 6.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ArrowDownIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 4v15M12 19l-6.5-6.5M12 19l6.5-6.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function TrashIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.5 6h17" />
        <path d="M9 6V3.5h6V6" />
        <path d="M5.5 6l1 14.5h11l1-14.5" />
        <path d="M10 10v7M14 10v7" />
      </g>
    </svg>
  );
}

export function PlusIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 4v16M4 12h16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function RefreshIcon({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 12a8 8 0 1 1-2.35-5.65" />
        <path d="M20 4v5h-5" />
      </g>
    </svg>
  );
}

export function CheckIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4.5 12.5l5 5 10-11" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function WarningIcon({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path
        d="M17.4 5.5c1.15-2 4.05-2 5.2 0l15 26c1.15 2-.3 4.5-2.6 4.5H5c-2.3 0-3.75-2.5-2.6-4.5l15-26z"
        fill="var(--color-warn-icon)"
      />
      <path d="M20 14v10" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="20" cy="29.5" r="2.1" fill="#fff" />
    </svg>
  );
}

export function SuccessCircleIcon({ size = 52 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 52 52" aria-hidden="true">
      <circle cx="26" cy="26" r="26" fill="var(--color-success-icon)" />
      <path d="M15 27l7.5 7.5L37.5 18.5" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ErrorCircleIcon({ size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill="var(--color-error-icon)" />
      <path d="M24 12v15" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" />
      <circle cx="24" cy="34.5" r="2.6" fill="#fff" />
    </svg>
  );
}

export function Spinner() {
  return <span className="spinner" aria-hidden="true" />;
}
