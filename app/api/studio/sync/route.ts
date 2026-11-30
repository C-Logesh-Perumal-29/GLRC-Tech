import { NextResponse } from "next/server";
import { CHANNEL_IGNORE_PATH, fetchUploads, mergeUploads } from "@/lib/channel-sync";
import { persistFiles, readJsonFile } from "@/lib/github";
import type { SiteConfig, Video } from "@/lib/types";
import { isStudioAuthed } from "@/lib/unlock";

export const dynamic = "force-dynamic";

export async function POST() {
  if (!(await isStudioAuthed())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [site, videos, ignored] = await Promise.all([
      readJsonFile<SiteConfig>("content/site.json"),
      readJsonFile<Video[]>("content/videos.json"),
      readJsonFile<string[]>(CHANNEL_IGNORE_PATH).catch(() => [] as string[]),
    ]);
    const uploads = await fetchUploads(site.youtubeChannelId);
    const result = mergeUploads(videos, uploads, ignored);
    if (!result.added.length) {
      return NextResponse.json({ ok: true, added: [], videos });
    }
    const saved = await persistFiles(
      [
        {
          path: "content/videos.json",
          content: `${JSON.stringify(result.videos, null, 2)}\n`,
        },
      ],
      `studio: sync ${result.added.length} youtube upload${result.added.length === 1 ? "" : "s"}`,
    );
    return NextResponse.json({ ok: true, added: result.added, videos: result.videos, ...saved });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Couldn't read the YouTube channel.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
