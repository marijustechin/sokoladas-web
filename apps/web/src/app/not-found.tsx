import Link from "next/link";
import { btnPrimary, btnSecondary } from "@/lib/ui";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
      <img
        src="/brand/page-not-found.webp"
        alt="Nusivylusi šokolado figūrėlė"
        width={280}
        height={280}
        className="h-32 w-32 sm:h-40 sm:w-40"
      />
      <p className="eyebrow mt-4 text-caramel">404</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-chocolate-900">
        Šio gabalėlio neradome
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        Puslapis galėjo būti perkeltas arba nuoroda pasenusi. Sugrįžkime prie
        to, kas tikrai yra.
      </p>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className={btnPrimary}>
          Į pradžią
        </Link>
        <Link href="/parduotuve" className={btnSecondary}>
          Į el. parduotuvę
        </Link>
      </div>
    </div>
  );
}
