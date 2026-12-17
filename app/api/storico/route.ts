import { leggiStorico } from "@/lib/archivio";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return Response.json(await leggiStorico());
  } catch {
    return Response.json({ errore: "Non riesco a leggere lo storico." }, { status: 500 });
  }
}
