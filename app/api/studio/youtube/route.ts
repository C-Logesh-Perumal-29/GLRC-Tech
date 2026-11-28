import { NextRequest, NextResponse } from "next/server";
import { isStudioAuthed } from "@/lib/unlock";
import { fetchYoutubeMeta } from "@/lib/youtube";

export async function GET(req: NextRequest) {
  if (!(await isStudioAuthed())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const url = String(req.nextUrl.searchParams.get("url") || "").trim();
  const meta = await fetchYoutubeMeta(url);
  if (!meta) {
    return NextResponse.json(
      { error: "Couldn't read that YouTube link. Check it's public." },
      { status: 400 },
    );
  }
  return NextResponse.json({ ok: true, ...meta });
}
