import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { CHANNEL_IGNORE_PATH, youtubeVideoId } from "@/lib/channel-sync";
import { persistFiles, readJsonFile, removeFiles } from "@/lib/github";
import type { Resource, Video } from "@/lib/types";
import { isStudioAuthed } from "@/lib/unlock";
import { fetchYoutubeMeta } from "@/lib/youtube";

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
}

function mimeFor(name: string) {
  const ext = path.extname(name).toLowerCase();
  if (ext === ".pdf") return "application/pdf";
  if (ext === ".docx")
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  if (ext === ".doc") return "application/msword";
  if (ext === ".png") return "image/png";
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".webp") return "image/webp";
  if (ext === ".gif") return "image/gif";
  return "application/octet-stream";
}

function resourceType(mime: string, name: string): Resource["type"] {
  if (mime.includes("pdf") || name.endsWith(".pdf")) return "pdf";
  if (mime.includes("word") || name.endsWith(".docx") || name.endsWith(".doc"))
    return "docx";
  if (mime.startsWith("image/")) return "image";
  return "other";
}

function nextOrder(videos: Video[]) {
  return videos.reduce((max, video) => Math.max(max, video.order || 0), 0) + 1;
}

function thumbPaths(slug: string) {
  return [".webp", ".jpg", ".jpeg", ".png", ".gif"].map(
    (ext) => `public/thumbs/${slug}${ext}`,
  );
}

function videoFromMeta(
  form: FormData,
  videos: Video[],
  meta: { title: string },
  existing?: Video,
): Video {
  const youtubeUrl = String(form.get("youtubeUrl") || existing?.youtubeUrl || "").trim();
  const urlChanged = Boolean(existing && existing.youtubeUrl !== youtubeUrl);
  const title = !existing || urlChanged ? meta.title : existing.title;
  return {
    slug: existing?.slug || slugify(title),
    title,
    tamilTitle:
      existing && !urlChanged && existing.tamilTitle !== existing.title
        ? existing.tamilTitle
        : title,
    description: existing?.description || "",
    cluster: (form.get("cluster") as Video["cluster"]) || existing?.cluster || "stories",
    format: (form.get("format") as Video["format"]) || existing?.format || "short",
    orientation:
      (form.get("orientation") as Video["orientation"]) ||
      existing?.orientation ||
      "portrait",
    series: existing?.series,
    episode: existing?.episode,
    youtubeUrl,
    featured: existing?.featured ?? false,
    order: existing?.order ?? nextOrder(videos),
  };
}

const FILE_EXTS = new Set([
  ".pdf",
  ".doc",
  ".docx",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".txt",
  ".xlsx",
  ".pptx",
]);

export async function GET() {
  if (!(await isStudioAuthed())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const [videos, resources] = await Promise.all([
    readJsonFile<Video[]>("content/videos.json"),
    readJsonFile<Resource[]>("content/resources.json"),
  ]);
  return NextResponse.json({ ok: true, videos, resources });
}

export async function POST(req: NextRequest) {
  if (!(await isStudioAuthed())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await req.formData();
  const kind = String(form.get("kind") || "");

  if (kind === "video") {
    const videos = await readJsonFile<Video[]>("content/videos.json");
    const youtubeUrl = String(form.get("youtubeUrl") || "").trim();
    const originalSlug = slugify(String(form.get("originalSlug") || ""));
    const meta = await fetchYoutubeMeta(youtubeUrl);
    if (!meta) {
      return NextResponse.json(
        { error: "Couldn't read that YouTube link. Check it's public." },
        { status: 400 },
      );
    }

    const idx = originalSlug
      ? videos.findIndex((item) => item.slug === originalSlug)
      : -1;
    if (originalSlug && idx < 0) {
      return NextResponse.json({ error: "Film not found" }, { status: 404 });
    }
    const existing = idx >= 0 ? videos[idx] : undefined;
    const next = videoFromMeta(form, videos, meta, existing);
    if (!next.slug) {
      return NextResponse.json({ error: "Title required" }, { status: 400 });
    }

    const taken = videos.find(
      (item) => item.slug === next.slug && item.slug !== originalSlug,
    );
    if (taken) {
      return NextResponse.json(
        { error: "That slug is already used by another film." },
        { status: 400 },
      );
    }

    if (idx >= 0) videos[idx] = { ...videos[idx], ...next };
    else videos.push(next);

    const writes: { path: string; content: string }[] = [
      {
        path: "content/videos.json",
        content: JSON.stringify(videos, null, 2) + "\n",
      },
    ];
    const ignored = await readJsonFile<string[]>(CHANNEL_IGNORE_PATH).catch(() => [] as string[]);
    if (ignored.includes(meta.id)) {
      writes.push({
        path: CHANNEL_IGNORE_PATH,
        content: JSON.stringify(
          ignored.filter((item) => item !== meta.id),
          null,
          2,
        ) + "\n",
      });
    }

    const saved = await persistFiles(
      writes,
      originalSlug ? `studio: update video ${next.slug}` : `studio: add video ${next.slug}`,
    );
    return NextResponse.json({
      ok: true,
      slug: next.slug,
      video: next,
      videos,
      ...saved,
    });
  }

  if (kind === "resource") {
    const resources = await readJsonFile<Resource[]>("content/resources.json");
    const originalId = slugify(String(form.get("originalId") || ""));
    const existing = originalId
      ? resources.find((entry) => entry.id === originalId)
      : undefined;
    if (originalId && !existing) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    const upload = form.get("file");
    const file = upload instanceof File && upload.size > 0 ? upload : null;
    if (!file && !existing) {
      return NextResponse.json({ error: "File required" }, { status: 400 });
    }
    if (file && file.size > 8 * 1024 * 1024) {
      return NextResponse.json({ error: "Keep files under 8 MB." }, { status: 400 });
    }

    const fileName = file ? file.name : existing!.file;
    const ext = path.extname(fileName).toLowerCase();
    if (file && !FILE_EXTS.has(ext)) {
      return NextResponse.json(
        { error: "Use PDF, Word, PowerPoint, Excel, text, or an image." },
        { status: 400 },
      );
    }

    const title = String(form.get("title") || (file ? file.name : existing?.title) || "").trim();
    const id = existing?.id || slugify(title);
    if (!id) {
      return NextResponse.json({ error: "Title required" }, { status: 400 });
    }
    const taken = resources.find((entry) => entry.id === id && entry.id !== originalId);
    if (taken) {
      return NextResponse.json({ error: "That title is already used." }, { status: 400 });
    }

    const filename = file ? `${id}${ext}` : existing!.file;
    const mime = file ? file.type || mimeFor(file.name) : existing!.mime;
    const item: Resource = {
      id,
      title,
      description: String(form.get("description") || existing?.description || ""),
      videoSlug: String(form.get("videoSlug") || existing?.videoSlug || ""),
      cluster: (form.get("cluster") as Resource["cluster"]) || existing?.cluster || "stories",
      type: resourceType(mime, filename),
      file: filename,
      mime,
    };

    const idx = existing ? resources.findIndex((entry) => entry.id === existing.id) : -1;
    if (idx >= 0) resources[idx] = item;
    else resources.unshift(item);

    const writes: { path: string; content: Buffer | string }[] = [
      {
        path: "content/resources.json",
        content: JSON.stringify(resources, null, 2) + "\n",
      },
    ];
    if (file) {
      writes.unshift({
        path: `vault-files/${filename}`,
        content: Buffer.from(await file.arrayBuffer()),
      });
    }

    const saved = await persistFiles(
      writes,
      existing ? `studio: update file ${id}` : `studio: add file ${id}`,
    );

    if (existing && file && existing.file !== filename) {
      await removeFiles([`vault-files/${existing.file}`], `studio: replace file ${id}`);
    }

    return NextResponse.json({ ok: true, id, resource: item, resources, ...saved });
  }

  return NextResponse.json({ error: "Unknown kind" }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  if (!(await isStudioAuthed())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const kind = req.nextUrl.searchParams.get("kind") || "resource";
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  if (kind === "video") {
    const videos = await readJsonFile<Video[]>("content/videos.json");
    const removed = videos.find((item) => item.slug === id);
    const next = videos.filter((item) => item.slug !== id);
    if (!removed) {
      return NextResponse.json({ error: "Film not found" }, { status: 404 });
    }
    const writes: { path: string; content: string }[] = [
      {
        path: "content/videos.json",
        content: JSON.stringify(next, null, 2) + "\n",
      },
    ];
    const removedId = youtubeVideoId(removed.youtubeUrl);
    if (removedId) {
      const ignored = await readJsonFile<string[]>(CHANNEL_IGNORE_PATH).catch(
        () => [] as string[],
      );
      if (!ignored.includes(removedId)) {
        writes.push({
          path: CHANNEL_IGNORE_PATH,
          content: JSON.stringify([...ignored, removedId], null, 2) + "\n",
        });
      }
    }
    const saved = await persistFiles(writes, `studio: delete video ${id}`);
    await removeFiles(thumbPaths(id), `studio: delete thumb ${id}`);
    return NextResponse.json({ ok: true, videos: next, ...saved });
  }

  const resources = await readJsonFile<Resource[]>("content/resources.json");
  const current = resources.find((item) => item.id === id);
  if (!current) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
  const next = resources.filter((item) => item.id !== id);
  const saved = await persistFiles(
    [
      {
        path: "content/resources.json",
        content: JSON.stringify(next, null, 2) + "\n",
      },
    ],
    `studio: remove file ${id}`,
  );
  await removeFiles([`vault-files/${current.file}`], `studio: delete file ${id}`);
  return NextResponse.json({ ok: true, resources: next, ...saved });
}
