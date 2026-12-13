const IDEESS_OBJETIVO = new Set(["12671", "12750", "11079", "10241", "5624"]);

const URL_MINETUR =
  "https://energia.serviciosmin.gob.es/ServiciosRestCarburantes/PreciosCarburantes/EstacionesTerrestres/";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  try {
    const apiRes = await fetch(URL_MINETUR, {
      headers: { Accept: "application/json" },
    });
    if (!apiRes.ok) throw new Error(`MINETUR HTTP ${apiRes.status}`);

    const data = await apiRes.json();
    // Caché en el CDN de Vercel: sirve la respuesta guardada 1 h,
    // la renueva en segundo plano hasta 5 min más (stale-while-revalidate)
    // y, si MINETUR falla, sigue sirviendo la última buena hasta 24 h (stale-if-error)
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=3600, stale-while-revalidate=300, stale-if-error=86400"
    );
    res.status(200).json({
      Fecha: data.Fecha,
      ListaEESSPrecio: (data.ListaEESSPrecio ?? []).filter(e =>
        IDEESS_OBJETIVO.has(e["IDEESS"])
      ),
    });
  } catch (err) {
    res.status(502).json({
      error: err.message,
      causa: err.cause ? `${err.cause.code ?? ""} ${err.cause.message ?? err.cause}`.trim() : undefined,
    });
  }
}
