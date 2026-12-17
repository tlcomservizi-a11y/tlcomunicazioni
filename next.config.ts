import type { NextConfig } from "next";

// Tutto gira in locale: i dati stanno nei file della cartella data/.
// Niente cache delle pagine: ogni richiesta legge i file aggiornati.
const nextConfig: NextConfig = {
  // Nasconde il bollino di sviluppo di Next.js, che copre il menu in basso su telefono.
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
