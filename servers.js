const PLACE_ID = "107778070777162";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=8, stale-while-revalidate=15");

  if (req.method !== "GET") {
    return res.status(405).json({ error: "GET 요청만 지원합니다." });
  }

  const cursor = typeof req.query.cursor === "string" ? req.query.cursor : "";
  if (cursor.length > 2000) {
    return res.status(400).json({ error: "잘못된 페이지 커서입니다." });
  }

  const url = new URL(
    `https://games.roblox.com/v1/games/${PLACE_ID}/servers/Public`
  );
  url.searchParams.set("limit", "100");
  url.searchParams.set("sortOrder", "Asc");
  url.searchParams.set("excludeFullGames", "false");
  if (cursor) url.searchParams.set("cursor", cursor);

  try {
    const upstream = await fetch(url, {
      headers: { "Accept": "application/json" }
    });

    if (!upstream.ok) {
      return res.status(upstream.status === 429 ? 429 : 502).json({
        error: upstream.status === 429
          ? "Roblox 요청이 잠시 많습니다. 잠시 후 다시 시도해 주세요."
          : `Roblox 서버 목록을 가져오지 못했습니다. (HTTP ${upstream.status})`
      });
    }

    const payload = await upstream.json();
    const servers = Array.isArray(payload.data) ? payload.data : [];

    return res.status(200).json({
      placeId: PLACE_ID,
      data: servers.map((server) => ({
        id: server.id,
        playing: server.playing,
        maxPlayers: server.maxPlayers,
        ping: server.ping ?? null
      })),
      nextPageCursor: payload.nextPageCursor ?? null
    });
  } catch (error) {
    return res.status(502).json({
      error: "Roblox 서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요."
    });
  }
}