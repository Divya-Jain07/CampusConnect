import React from 'react';

export const WelcomeBanner: React.FC<{
  studentFirstName?: string;
  anonymousMode?: boolean;
}> = ({ studentFirstName = 'Pranay', anonymousMode = false }) => {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-transparent pt-2 pb-1">
      <div className="flex items-center justify-between gap-6">
        <div className="relative z-10 max-w-xl py-2">
          <h2 className="cc-theme-transition text-2xl sm:text-[28px] font-semibold tracking-tight text-[var(--cc-text)]">
            Welcome back, {anonymousMode ? 'Student' : studentFirstName}!
          </h2>
          <p className="cc-theme-transition mt-1.5 text-sm text-[var(--cc-text-muted)]">
            Your student support hub, all in one place.
          </p>
          <div className="cc-theme-transition mt-4 h-[3px] w-11 rounded-full bg-[var(--cc-primary)]" />
        </div>

        {/* Subtle Editorial Campus Illustration (cream/beige architecture + muted green foliage) */}
        <div
          className="hidden md:block shrink-0 select-none pointer-events-none"
          aria-hidden="true"
        >
          <svg
            width="320"
            height="112"
            viewBox="0 0 320 112"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="opacity-95"
          >
            {/* Soft organic background shape */}
            <path
              d="M42 110C48 64 95 28 165 24C235 20 292 50 310 110H42Z"
              fill="#EAE8DF"
              fillOpacity="0.65"
            />
            {/* Distant foliage */}
            <circle cx="72" cy="84" r="22" fill="#C4D4C7" />
            <circle cx="96" cy="88" r="18" fill="#B2C7B7" />
            <circle cx="272" cy="82" r="24" fill="#B8CBBF" />
            <circle cx="294" cy="90" r="16" fill="#A5BCA9" />

            {/* University Main Building */}
            <rect
              x="118"
              y="38"
              width="126"
              height="72"
              rx="2"
              fill="#EFECE2"
              stroke="#DCD7C8"
            />
            {/* Center Pediment / Tower */}
            <rect
              x="156"
              y="22"
              width="50"
              height="88"
              rx="2"
              fill="#F5F2E9"
              stroke="#DCD7C8"
            />
            <polygon
              points="153,22 181,8 209,22"
              fill="#D9D3C3"
              stroke="#C9C2B0"
            />
            {/* Windows Left Wing */}
            <rect x="128" y="50" width="8" height="12" rx="1" fill="#C8C4B4" />
            <rect x="141" y="50" width="8" height="12" rx="1" fill="#C8C4B4" />
            <rect x="128" y="70" width="8" height="12" rx="1" fill="#C8C4B4" />
            <rect x="141" y="70" width="8" height="12" rx="1" fill="#C8C4B4" />
            {/* Windows Center */}
            <rect x="166" y="34" width="9" height="13" rx="1" fill="#B8B4A4" />
            <rect x="179" y="34" width="9" height="13" rx="1" fill="#B8B4A4" />
            <rect x="192" y="34" width="9" height="13" rx="1" fill="#B8B4A4" />
            <rect x="166" y="55" width="9" height="13" rx="1" fill="#B8B4A4" />
            <rect x="179" y="55" width="9" height="13" rx="1" fill="#B8B4A4" />
            <rect x="192" y="55" width="9" height="13" rx="1" fill="#B8B4A4" />
            {/* Arched Entrance */}
            <path
              d="M174 110V90C174 86.134 177.134 83 181 83C184.866 83 188 86.134 188 90V110H174Z"
              fill="#073B32"
              fillOpacity="0.75"
            />
            {/* Windows Right Wing */}
            <rect x="215" y="50" width="8" height="12" rx="1" fill="#C8C4B4" />
            <rect x="228" y="50" width="8" height="12" rx="1" fill="#C8C4B4" />
            <rect x="215" y="70" width="8" height="12" rx="1" fill="#C8C4B4" />
            <rect x="228" y="70" width="8" height="12" rx="1" fill="#C8C4B4" />

            {/* Foreground Muted Green Trees */}
            <circle cx="104" cy="96" r="15" fill="#4E7B62" />
            <circle cx="88" cy="100" r="11" fill="#3D6951" />
            <circle cx="252" cy="95" r="16" fill="#4E7B62" />
            <circle cx="268" cy="101" r="11" fill="#3D6951" />
            {/* Ground line */}
            <line
              x1="40"
              y1="110"
              x2="312"
              y2="110"
              stroke="#DCD7C8"
              strokeWidth="1.5"
            />
          </svg>
        </div>
      </div>
    </section>
  );
};
