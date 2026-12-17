import { redirect } from "next/navigation";

// Segnaposto: la landing page arriva all'ultimo passo.
export default function Home() {
  redirect("/app");
}
