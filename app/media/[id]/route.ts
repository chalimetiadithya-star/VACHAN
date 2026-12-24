import { rpc } from "@/lib/public-data";
import { z } from "zod";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success)
    return new Response(null, { status: 404 });
  try {
    const { data } = await rpc("image", { id });
    if (!data) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(Buffer.from(data, "base64")), {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "public, max-age=60",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
