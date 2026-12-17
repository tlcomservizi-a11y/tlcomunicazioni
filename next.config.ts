import type { NextConfig } from "next";

// Tutto gira in locale: i dati stanno nei file della cartella data/.
// Niente cache delle pagine: ogni richiesta legge i file aggiornati.
const nextConfig: NextConfig = {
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
