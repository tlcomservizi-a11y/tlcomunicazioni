import { inSerie, leggiAgenda, salvaAgenda } from "@/lib/archivio";

export const dynamic = "force-dynamic";

function errore(messaggio: string, stato: number) {
  return Response.json({ errore: messaggio }, { status: stato });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    return await inSerie(async () => {
      const agenda = await leggiAgenda();
      const rimasti = agenda.filter((app) => app.id !== id);
      if (rimasti.length === agenda.length) return errore("Appuntamento non trovato.", 404);
      await salvaAgenda(rimasti);
      return Response.json({ ok: true });
    });
  } catch {
    return errore("Non riesco a cancellare l'appuntamento.", 500);
  }
}
