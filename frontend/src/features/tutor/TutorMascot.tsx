export type MascotMood = "idle" | "thinking" | "redirect" | "celebrate";

interface TutorMascotProps {
  mood?: MascotMood;
  size?: "sm" | "md";
}

export function TutorMascot({ mood = "idle", size = "sm" }: TutorMascotProps) {
  const dimensions = size === "sm" ? "h-8 w-8" : "h-10 w-10";

  const motionClass =
    mood === "celebrate"
      ? "animate-bounce-happy"
      : mood === "redirect"
        ? "animate-wave"
        : "animate-float";

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center ${dimensions} ${motionClass}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
      >
        {/* Graduation cap */}
        <path
          d="M24 5L8 12L24 19L40 12L24 5Z"
          fill="#18181B"
          stroke="#18181B"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M36 14V21" stroke="#525252" strokeWidth="1.5" strokeLinecap="round" />

        {/* Owl / Bot Head */}
        <rect
          x="11"
          y="16"
          width="26"
          height="24"
          rx="12"
          fill="#FFFFFF"
          stroke="#18181B"
          strokeWidth="1.75"
        />

        {/* Round Glasses */}
        <circle
          cx="18.5"
          cy="27"
          r="4.5"
          fill="#FAFAFA"
          stroke="#18181B"
          strokeWidth="1.5"
        />
        <circle
          cx="29.5"
          cy="27"
          r="4.5"
          fill="#FAFAFA"
          stroke="#18181B"
          strokeWidth="1.5"
        />
        <path d="M23 27H25" stroke="#18181B" strokeWidth="1.5" />

        {/* Blinking Eyes */}
        <g className="animate-blink">
          <circle cx="18.5" cy="27" r="1.5" fill="#18181B" />
          <circle cx="29.5" cy="27" r="1.5" fill="#18181B" />
        </g>

        {/* Cute Beak / Smile */}
        {mood === "celebrate" ? (
          <path
            d="M21.5 33.5C22.5 35 25.5 35 26.5 33.5"
            stroke="#059669"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M22.5 33.5L24 35.5L25.5 33.5"
            stroke="#525252"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Thinking lightbulb doodle */}
        {mood === "thinking" && (
          <g>
            <circle cx="41" cy="11" r="3.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.2" />
            <path d="M41 5V6.5M45.5 11H44M36.5 11H38" stroke="#D97706" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        )}

        {/* Celebratory sparkles */}
        {mood === "celebrate" && (
          <g>
            <path d="M6 12L7.5 9L9 12L12 13.5L9 15L7.5 18L6 15L3 13.5L6 12Z" fill="#059669" />
            <circle cx="42" cy="18" r="2" fill="#D97706" />
          </g>
        )}
      </svg>
    </div>
  );
}
