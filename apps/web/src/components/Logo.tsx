import Link from "next/link";

export function Logo({
  tone = "chocolate",
  className = "",
  onClick,
}: {
  tone?: "chocolate" | "cream";
  className?: string;
  onClick?: () => void;
}) {
  const src =
    tone === "cream"
      ? "/brand/sm-logo-creme.webp"
      : "/brand/sokoladas-logo-chocolate.webp";
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="Šokolado meistrai — į pradžią"
      className={`group inline-flex items-center ${className}`}
    >
      <img
        src={src}
        alt="Šokolado meistrai"
        width={250}
        height={154}
        className="h-11 w-auto transition-transform duration-500 group-hover:-rotate-1 sm:h-12"
      />
    </Link>
  );
}
