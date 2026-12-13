import Link from "next/link";

export function Logo({
  tone = "chocolate",
  className = "",
}: {
  tone?: "chocolate" | "cream";
  className?: string;
}) {
  const color = tone === "cream" ? "text-cream" : "text-chocolate-800";
  const crown = tone === "cream" ? "#EBDCCD" : "#522C1B";
  return (
    <Link
      href="/"
      aria-label="Šokolado meistrai — į pradžią"
      className={`group inline-flex items-center gap-2.5 ${color} ${className}`}
    >
      <svg
        viewBox="0 0 40 40"
        className="h-9 w-9 shrink-0 transition-transform duration-500 group-hover:-rotate-3"
        aria-hidden
      >
        <path
          d="M5 27.5h30l-2.6-16-7.9 6.8L20 7l-4.5 11.3L7.6 11.5 5 27.5Z"
          fill="none"
          stroke={crown}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="31.5" r="1.5" fill={crown} />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="text-[15px] font-semibold tracking-[0.2em] uppercase">
          Šokolado
        </span>
        <span className="mt-0.5 text-[20px] font-light tracking-[0.02em]">
          meistrai
        </span>
      </span>
    </Link>
  );
}
