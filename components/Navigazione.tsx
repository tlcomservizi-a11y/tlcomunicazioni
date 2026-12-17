"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const VOCI = [
  { href: "/app", etichetta: "Rispondi" },
  { href: "/app/agenda", etichetta: "Agenda" },
  { href: "/app/storico", etichetta: "Storico" },
  { href: "/app/salone", etichetta: "Salone" },
];

/** Menu dell'app: in alto su computer, in basso (come una app) su telefono. */
export default function Navigazione() {
  const percorso = usePathname();
  const attiva = (href: string) =>
    href === "/app" ? percorso === "/app" : percorso.startsWith(href);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-bordo/70 bg-sfondo/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-accento" aria-hidden />
            AgendaPiena
          </Link>
          <nav className="hidden gap-1 sm:flex" aria-label="Menu principale">
            {VOCI.map((v) => (
              <Link
                key={v.href}
                href={v.href}
                aria-current={attiva(v.href) ? "page" : undefined}
                className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
                  attiva(v.href)
                    ? "bg-superficie-2 text-testo"
                    : "text-tenue hover:text-testo"
                }`}
              >
                {v.etichetta}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-bordo/70 bg-sfondo/90 backdrop-blur sm:hidden"
        aria-label="Menu principale"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="grid grid-cols-4">
          {VOCI.map((v) => (
            <Link
              key={v.href}
              href={v.href}
              aria-current={attiva(v.href) ? "page" : undefined}
              className={`flex h-14 items-center justify-center text-sm ${
                attiva(v.href) ? "font-medium text-accento" : "text-tenue"
              }`}
            >
              {v.etichetta}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
