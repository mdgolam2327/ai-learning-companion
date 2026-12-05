export function EditorialBackground() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-b from-[#FAF9F6] to-[#F3F4F6]"
      aria-hidden="true"
    >
      {/* Subtle drifting dot-grid */}
      <div
        className="animate-drift absolute -inset-6 opacity-[0.05]"
        style={{
          backgroundImage:
            "radial-gradient(#171717 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Faint floating math/array doodles */}
      <span className="animate-float absolute left-[8%] top-[18%] font-mono text-2xl font-medium text-[#171717] opacity-[0.045]">
        [ ]
      </span>
      <span className="animate-float absolute right-[12%] top-[24%] font-mono text-lg font-medium text-[#171717] opacity-[0.045]">
        mid
      </span>
      <span className="animate-float absolute left-[14%] bottom-[20%] font-mono text-lg font-medium text-[#171717] opacity-[0.045]">
        0..8
      </span>
      <span className="animate-float absolute right-[10%] bottom-[16%] font-mono text-xl font-medium text-[#171717] opacity-[0.045]">
        ÷2
      </span>
    </div>
  );
}
