export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "no-store" };

export async function GET() {
  if (process.env.NODE_ENV !== "development") {
    return new Response(null, { status: 404, headers });
  }

  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    const { prisma } = await import("@/lib/client");
    const query = prisma.$queryRaw<{ ok: number }[]>`SELECT 1 AS ok`;
    const result = await Promise.race([
      query,
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("Health probe timeout")),
          5000,
        );
      }),
    ]);

    if (result.length === 1 && result[0]?.ok === 1) {
      return Response.json(
        { status: "ok", database: "up" },
        { status: 200, headers },
      );
    }
  } catch {
    // Never expose database connection details in a health response.
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }

  return Response.json(
    { status: "unavailable", database: "down" },
    { status: 503, headers },
  );
}
