interface BrandLogoProps {
  className?: string;
  showWordmark?: boolean;
  showTagline?: boolean;
  inverted?: boolean;
}

export function BrandLogo({
  className = 'w-11 h-11',
  showWordmark = false,
  showTagline = false,
  inverted = false,
}: BrandLogoProps) {
  return (
    <div className="inline-flex items-center gap-3 shrink-0">
      <svg
        viewBox="0 0 56 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ta-feather-grad" x1="28" y1="8" x2="46" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9B5DE5" />
            <stop offset="100%" stopColor="#5B2A6E" />
          </linearGradient>
          <linearGradient id="ta-heart-grad" x1="20" y1="10" x2="30" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF75A0" />
            <stop offset="100%" stopColor="#D63B74" />
          </linearGradient>
        </defs>

        {/* Soft lavender halo */}
        <circle
          cx="28"
          cy="28"
          r="26"
          className={
            inverted
              ? 'fill-white/10 stroke-white/25'
              : 'fill-[#F5EEFA] dark:fill-[#261938] stroke-[#DCCBE9] dark:stroke-[#4A3566]'
          }
          strokeWidth="1.25"
        />

        {/* Open book base pages */}
        <path
          d="M11 39C11 35.8 13.5 34.3 16.8 34.3C21.5 34.3 25.3 36.2 28 39.2C30.7 36.2 34.5 34.3 39.2 34.3C42.5 34.3 45 35.8 45 39V23.5C45 21.2 43.1 19.6 40.7 19.6C35.7 19.6 31.1 21.4 28 24.7C24.9 21.4 20.3 19.6 15.3 19.6C12.9 19.6 11 21.2 11 23.5V39Z"
          className={
            inverted
              ? 'fill-[#230E3C] stroke-white/90'
              : 'fill-white dark:fill-[#170F23] stroke-[#5B2A6E] dark:stroke-[#E2C6F7]'
          }
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Book page inner lines */}
        <path
          d="M15.5 25.5C18.5 25.5 21.5 26.3 24 28M15.5 29.8C18.5 29.8 21.5 30.6 24 32.3M40.5 25.5C37.5 25.5 34.5 26.3 32 28M40.5 29.8C37.5 29.8 34.5 30.6 32 32.3"
          className={inverted ? 'stroke-white/40' : 'stroke-[#C9B6DC] dark:stroke-[#5E487D]'}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* Center spine */}
        <path
          d="M28 24.7V39.2"
          className={inverted ? 'stroke-white/90' : 'stroke-[#5B2A6E] dark:stroke-[#E2C6F7]'}
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Purple feather quill */}
        <path
          d="M29.8 31.5C32.2 22.8 37.8 13.8 45.8 9.8C44.4 16.5 40.6 23.5 33.4 28.6L29.8 31.5Z"
          fill="url(#ta-feather-grad)"
          fillOpacity="0.88"
          stroke={inverted ? '#F3DDFB' : '#4A1C62'}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M28.2 34.2L42.8 13"
          stroke={inverted ? '#F7EAFF' : '#3C1452'}
          strokeWidth="1.3"
          strokeLinecap="round"
        />

        {/* Pink heart above the book */}
        <path
          d="M19.2 13.8C19.2 11.9 20.7 10.5 22.5 10.5C23.6 10.5 24.6 11.1 25.2 12C25.8 11.1 26.8 10.5 27.9 10.5C29.7 10.5 31.2 11.9 31.2 13.8C31.2 17 25.2 20.6 25.2 20.6C25.2 20.6 19.2 17 19.2 13.8Z"
          fill="url(#ta-heart-grad)"
        />
      </svg>

      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-editorial text-xl sm:text-2xl font-bold tracking-tight whitespace-nowrap ${
              inverted ? 'text-white' : 'text-[#3C1459] dark:text-[#F7F1FA]'
            }`}
          >
            তোমাৰ অনুভৱ
          </span>
          <span
            className={`text-[10px] sm:text-[11px] font-bold tracking-[0.22em] uppercase mt-0.5 whitespace-nowrap ${
              inverted ? 'text-[#E9D7F7]' : 'text-[#703C8C] dark:text-[#E5B8F4]'
            }`}
          >
            TOMAR ANUBHAV
          </span>
          {showTagline && (
            <span
              className={`text-[10px] italic mt-0.5 whitespace-nowrap ${
                inverted ? 'text-[#F6C8DB]' : 'text-[#9E4670] dark:text-[#F082A9]'
              }`}
            >
              Every Word Has a Feeling.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
