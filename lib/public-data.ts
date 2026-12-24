import { events, type ClubEvent } from "./content";
export type ContentRow = {
  id: string;
  kind: "announcement" | "team" | "achievement" | "album";
  title: string;
  body: string;
  created_at: string;
  event_slug?: string | null;
};
export type Photo = { id: string; album: string; caption: string };
export type PublicData = {
  events: ClubEvent[];
  content: ContentRow[];
  photos: Photo[];
};
export async function rpc(op: string, payload: object) {
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw Error("Not configured");
  const res = await fetch(url + "/rest/v1/rpc/vachan_api", {
    method: "POST",
    headers: {
      apikey: key,
      ...(key.startsWith("eyJ") ? { Authorization: "Bearer " + key } : {}),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ op, payload }),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw Error("Database unavailable");
  return res.json();
}
export async function publicData(): Promise<PublicData> {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY)
    return { events, content: [], photos: [] };
  try {
    const data = (await rpc("publicData", {})) as PublicData;
    return {
      ...data,
      events: data.events.map((event) => ({
        ...event,
        cover:
          data.photos.find((p) =>
            data.content.some(
              (c) => c.id === p.album && c.event_slug === event.slug,
            ),
          )?.id ||
          event.poster ||
          null,
      })),
    };
  } catch {
    return { events: [], content: [], photos: [] };
  }
}
