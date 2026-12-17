import Navigazione from "@/components/Navigazione";

/** Cornice comune a tutte le schermate dell'app (/app/...). */
export default function LayoutApp({ children }: LayoutProps<"/app">) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <Navigazione />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-28 pt-6 sm:px-6 sm:pb-16 sm:pt-10">
        {children}
      </main>
    </div>
  );
}
