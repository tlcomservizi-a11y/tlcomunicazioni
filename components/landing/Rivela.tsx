"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import stili from "./landing.module.css";

/** Ritorna true la prima volta che l'elemento entra nello schermo. */
export function useVisibile<T extends Element>() {
  const ref = useRef<T>(null);
  const [visibile, setVisibile] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || visibile || typeof IntersectionObserver === "undefined") return;
    const osservatore = new IntersectionObserver(
      ([voce]) => {
        if (voce.isIntersecting) {
          setVisibile(true);
          osservatore.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    osservatore.observe(el);
    return () => osservatore.disconnect();
  }, [visibile]);

  return { ref, visibile };
}

/** Fa comparire dolcemente il contenuto quando si scorre fino a lui. */
export default function Rivela({
  children,
  ritardo = 0,
  className = "",
}: {
  children: ReactNode;
  ritardo?: number;
  className?: string;
}) {
  const { ref, visibile } = useVisibile<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={`${stili.rivela} ${visibile ? stili.rivelaVisibile : ""} ${className}`}
      style={{ transitionDelay: `${ritardo}ms` }}
    >
      {children}
    </div>
  );
}
