"use client";

import { Eye, EyeOff } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { GoldSelect } from "@/components/gold-select";
import { StudioFiles } from "@/components/studio-files";
import { YtThumb } from "@/components/yt-thumb";
import { clusters } from "@/lib/content";
import type { ClusterId, Orientation, Resource, Video, VideoFormat } from "@/lib/types";
import { youtubeId, youtubeThumb } from "@/lib/youtube";

const emptyDraft = {
  youtubeUrl: "",
  cluster: "stories" as ClusterId,
  format: "short" as VideoFormat,
  orientation: "portrait" as Orientation,
};

function draftFrom(video: Video) {
  return {
    youtubeUrl: video.youtubeUrl,
    cluster: video.cluster,
    format: video.format,
    orientation: video.orientation,
  };
}

function kindLabel(video: Video) {
  return video.orientation === "portrait" ? "Short" : "Video";
}

export default function StudioPage() {
  const formCardRef = useRef<HTMLElement>(null);
  const [authed, setAuthed] = useState(false);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState(emptyDraft);
  const [picked, setPicked] = useState("");
  const [catalog, setCatalog] = useState<Video[]>([]);
  const [files, setFiles] = useState<Resource[]>([]);
  const [query, setQuery] = useState("");
  const [clusterFilter, setClusterFilter] = useState<"all" | ClusterId>("all");
  const [panel, setPanel] = useState<"films" | "files">("films");
  const [pendingDelete, setPendingDelete] = useState<Video | null>(null);
  const [preview, setPreview] = useState<{ title: string; thumbnail: string } | null>(
    null,
  );
  const [showPin, setShowPin] = useState(false);

  const editing = Boolean(picked);

  const loadCatalog = async (next?: Video[]) => {
    if (next) {
      setCatalog(next);
      return;
    }
    const res = await fetch("/api/studio/content", { cache: "no-store" });
    const data = await res.json();
    if (data.ok) {
      setCatalog(data.videos as Video[]);
      if (Array.isArray(data.resources)) setFiles(data.resources as Resource[]);
    }
  };

  useEffect(() => {
    fetch("/api/studio")
      .then((res) => res.json())
      .then((data) => setAuthed(Boolean(data.ok)))
      .catch(() => setAuthed(false));
  }, []);

  useEffect(() => {
    if (authed) loadCatalog();
  }, [authed]);

  useEffect(() => {
    const url = draft.youtubeUrl.trim();
    if (!youtubeId(url)) {
      setPreview(null);
      return;
    }
    let ignore = false;
    const timer = setTimeout(async () => {
      const res = await fetch(`/api/studio/youtube?url=${encodeURIComponent(url)}`);
      const data = await res.json();
      if (ignore) return;
      if (data.ok) setPreview({ title: data.title, thumbnail: data.thumbnail });
      else setPreview(null);
    }, 400);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [draft.youtubeUrl]);

  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const visible = catalog.filter((video) => {
      if (!needle) return true;
      return [video.title, video.tamilTitle, video.slug, video.youtubeUrl]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
    return clusters
      .map((cluster) => ({
        ...cluster,
        films: visible
          .filter((video) => video.cluster === cluster.id)
          .slice()
          .sort((a, b) => b.order - a.order),
      }))
      .filter(
        (group) =>
          group.films.length > 0 &&
          (clusterFilter === "all" || group.id === clusterFilter),
      );
  }, [catalog, query, clusterFilter]);

  const login = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    const pin = String(new FormData(e.currentTarget).get("pin") || "");
    const res = await fetch("/api/studio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });
    const data = await res.json();
    setAuthed(Boolean(data.ok));
    setStatus(data.ok ? "Welcome in." : data.error || "Wrong PIN");
    setBusy(false);
  };

  const logout = async () => {
    await fetch("/api/studio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setAuthed(false);
  };

  const scrollToForm = () => {
    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const pullUploads = async () => {
    setBusy(true);
    setStatus("Checking YouTube…");
    const res = await fetch("/api/studio/sync", { method: "POST" });
    const data = await res.json();
    if (!data.ok) {
      setStatus(data.error || "Couldn't pull uploads.");
      setBusy(false);
      return;
    }
    const added = (data.added || []) as Video[];
    if (added.length) {
      setCatalog(data.videos as Video[]);
      setStatus(
        `Added ${added.length} from YouTube: ${added.map((video) => video.title).join(" · ")}`,
      );
    } else {
      setStatus("YouTube is already up to date.");
    }
    setBusy(false);
  };

  const startAdd = () => {
    setPanel("films");
    setPicked("");
    setDraft(emptyDraft);
    setPreview(null);
    setStatus("Paste a YouTube link — title and thumbnail come from YouTube.");
    scrollToForm();
  };

  const startEdit = (video: Video) => {
    setPicked(video.slug);
    setDraft(draftFrom(video));
    setPreview({
      title: video.title,
      thumbnail: youtubeThumb(video.youtubeUrl) || `/thumbs/${video.slug}.webp`,
    });
    setStatus(`Editing “${video.title}”.`);
    scrollToForm();
  };

  const savedNote = (mode?: string) =>
    mode === "github"
      ? "Vercel will redeploy in a minute."
      : "Written locally — refresh Watch to see it.";

  const submit = async (form: HTMLFormElement) => {
    setBusy(true);
    setStatus(editing ? "Saving changes…" : "Adding film…");
    const body = new FormData(form);
    body.set("kind", "video");
    body.set("originalSlug", picked);
    const res = await fetch("/api/studio/content", { method: "POST", body });
    const data = await res.json();
    setBusy(false);
    if (!data.ok) {
      setStatus(data.error || "Failed");
      return;
    }
    await loadCatalog(data.videos as Video[]);
    const saved = data.video as Video;
    setPicked(saved.slug);
    setDraft(draftFrom(saved));
    setPreview({
      title: saved.title,
      thumbnail: youtubeThumb(saved.youtubeUrl),
    });
    setStatus(
      `${editing ? "Updated" : "Added"} “${saved.title}”. ${savedNote(data.mode)}`,
    );
  };

  const removeFilm = async (video: Video) => {
    setBusy(true);
    setStatus(`Deleting “${video.title}”…`);
    const res = await fetch(
      `/api/studio/content?kind=video&id=${encodeURIComponent(video.slug)}`,
      { method: "DELETE" },
    );
    const data = await res.json();
    setBusy(false);
    setPendingDelete(null);
    if (!data.ok) {
      setStatus(data.error || "Delete failed");
      return;
    }
    await loadCatalog(data.videos as Video[]);
    if (picked === video.slug) {
      setPicked("");
      setDraft(emptyDraft);
    }
    setStatus(`Deleted “${video.title}”. ${savedNote(data.mode)}`);
  };

  if (!authed) {
    return (
      <div className="page-enter mx-auto grid min-h-screen max-w-md place-items-center px-6">
        <form onSubmit={login} className="rise-in card-gold w-full rounded-[28px] p-8">
          <p className="font-display text-2xl text-gold-light">Creator Studio</p>
          <p className="mt-2 text-sm text-muted">PIN locked. Add films and Vault files anytime.</p>
          <div className="relative mt-6">
            <input
              className="pr-12"
              type={showPin ? "text" : "password"}
              name="pin"
              placeholder="Studio PIN"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-gold-light/80 transition hover:text-gold-light"
              onClick={() => setShowPin((open) => !open)}
              aria-label={showPin ? "Hide PIN" : "Show PIN"}
            >
              {showPin ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <button className="btn-gold mt-4 w-full" disabled={busy}>
            Enter
          </button>
          {status ? <p className="mt-3 text-sm text-gold">{status}</p> : null}
        </form>
      </div>
    );
  }

  return (
    <div className="page-enter mx-auto flex max-w-[1440px] flex-col px-4 py-5 sm:px-6">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.22em] text-gold uppercase">GLRC</p>
          <h1 className="font-display text-3xl text-gold-light">Creator Studio</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={pullUploads}
            className="btn-gold !py-2 text-[10px]"
            type="button"
            disabled={busy}
          >
            Pull uploads
          </button>
          <button onClick={logout} className="btn-ghost !py-2 text-[10px]" type="button">
            Lock
          </button>
        </div>
      </div>
      <div className="mt-4 flex shrink-0 gap-2">
        <button
          type="button"
          className={panel === "films" ? "btn-gold !py-2 text-[10px]" : "btn-ghost !py-2 text-[10px]"}
          onClick={() => setPanel("films")}
        >
          Films {catalog.length}
        </button>
        <button
          type="button"
          className={panel === "files" ? "btn-gold !py-2 text-[10px]" : "btn-ghost !py-2 text-[10px]"}
          onClick={() => setPanel("files")}
        >
          Vault {files.length}
        </button>
      </div>
      {status ? (
        <p className="mt-3 shrink-0 text-sm text-gold-light">{status}</p>
      ) : null}

      <div
        className={`${panel === "films" ? "grid" : "hidden"} mt-4 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(360px,420px)]`}
      >
      <section
        ref={formCardRef}
        className="card-gold studio-scroll relative z-30 order-2 max-h-[calc(100dvh-12.5rem)] rounded-[28px] p-5 sm:p-6 lg:sticky lg:top-5"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl text-gold-light">
              {editing ? "Edit film" : "Add a film"}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {editing
                ? `Updating ${preview?.title || picked}. Title and thumbnail refresh from YouTube.`
                : "Paste a YouTube link. The title and thumbnail come from YouTube."}
            </p>
          </div>
          {editing ? (
            <button
              type="button"
              className="btn-ghost !py-2 text-[10px]"
              onClick={startAdd}
            >
              New instead
            </button>
          ) : null}
        </div>
        <form
          className="mt-5 grid gap-3 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            submit(e.currentTarget);
          }}
        >
          <input
            name="youtubeUrl"
            className="sm:col-span-2"
            placeholder="YouTube URL"
            required
            value={draft.youtubeUrl}
            onChange={(e) => setDraft((d) => ({ ...d, youtubeUrl: e.target.value }))}
          />
          <GoldSelect
            name="cluster"
            className="sm:col-span-2"
            value={draft.cluster}
            onChange={(value) => setDraft((d) => ({ ...d, cluster: value as ClusterId }))}
            options={clusters.map((cluster) => ({
              value: cluster.id,
              label: cluster.label,
            }))}
          />
          <GoldSelect
            name="format"
            value={draft.format}
            onChange={(value) => setDraft((d) => ({ ...d, format: value as VideoFormat }))}
            options={[
              { value: "short", label: "Short" },
              { value: "story", label: "Story" },
            ]}
          />
          <GoldSelect
            name="orientation"
            value={draft.orientation}
            onChange={(value) =>
              setDraft((d) => ({ ...d, orientation: value as Orientation }))
            }
            options={[
              { value: "portrait", label: "Portrait" },
              { value: "landscape", label: "Landscape" },
            ]}
          />
          {preview ? (
            <div className="sm:col-span-2 flex gap-4 rounded-2xl border border-gold/20 bg-[rgba(2,6,23,0.45)] p-3">
              <div
                className={`relative shrink-0 overflow-hidden rounded-xl bg-navy ${
                  draft.orientation === "portrait" ? "h-32 w-[72px]" : "h-[72px] w-32"
                }`}
              >
                <YtThumb
                  url={draft.youtubeUrl}
                  alt={preview.title}
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] tracking-[0.16em] text-gold uppercase">
                  From YouTube
                </p>
                <p className="mt-1 font-display text-lg leading-snug text-gold-light">
                  {preview.title}
                </p>
              </div>
            </div>
          ) : null}
          <div className="sm:col-span-2 flex flex-wrap gap-2">
            <button className="btn-gold min-w-40" disabled={busy}>
              {editing ? "Save changes" : "Add film"}
            </button>
            {editing ? (
              <button
                type="button"
                disabled={busy}
                className="btn-ghost !border-rose-400/40 !text-rose-200"
                onClick={() => {
                  const current = catalog.find((item) => item.slug === picked);
                  if (current) setPendingDelete(current);
                }}
              >
                Delete film
              </button>
            ) : null}
          </div>
        </form>
      </section>

      <section className="card-gold relative z-10 order-1 flex max-h-[calc(100dvh-12.5rem)] min-h-80 flex-col overflow-hidden rounded-[28px] p-5 sm:p-6">
        <div className="shrink-0">
          <h2 className="font-display text-xl text-gold-light">Films</h2>
          <p className="mt-1 text-sm text-muted">
            Click a film to edit it. Scroll this card for the rest.
          </p>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title, slug, or URL"
            className="mt-3 w-full"
          />
        </div>
        <div className="mt-3 flex shrink-0 gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            className={`cluster-chip shrink-0 ${clusterFilter === "all" ? "!border-gold !bg-gold/15" : ""}`}
            onClick={() => setClusterFilter("all")}
          >
            All {catalog.length}
          </button>
          {clusters.map((cluster) => {
            const count = catalog.filter((video) => video.cluster === cluster.id).length;
            if (!count) return null;
            return (
              <button
                key={cluster.id}
                type="button"
                className={`cluster-chip shrink-0 ${
                  clusterFilter === cluster.id ? "!border-gold !bg-gold/15" : ""
                }`}
                onClick={() => setClusterFilter(cluster.id)}
              >
                {cluster.label} {count}
              </button>
            );
          })}
        </div>

        <div className="studio-scroll mt-3 min-h-0 flex-1 space-y-5 pr-1">
          {groups.length === 0 ? (
            <p className="text-sm text-muted">No films match that search.</p>
          ) : (
            groups.map((group) => (
              <div key={group.id}>
                <p className="sticky top-0 z-10 bg-[#07111f]/95 py-2 text-[10px] tracking-[0.18em] text-gold uppercase backdrop-blur">
                  {group.label}
                  <span className="ml-2 text-muted">{group.films.length}</span>
                </p>
                <ul className="space-y-2">
                  {group.films.map((video) => {
                    const active = picked === video.slug;
                    return (
                      <li
                        key={video.slug}
                        onClick={() => startEdit(video)}
                        className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-3 py-2.5 ${
                          active
                            ? "border-gold bg-gold/10"
                            : "border-gold/15 bg-[rgba(2,6,23,0.45)] hover:border-gold/40"
                        }`}
                      >
                        <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-lg bg-navy">
                          <YtThumb
                            video={video}
                            alt=""
                            sizes="112px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-[15px] leading-snug text-ink">
                            {video.title}
                          </p>
                          <p className="mt-1 text-xs text-muted">
                            <span className="text-gold">{kindLabel(video)}</span>
                            <span className="mx-1.5">·</span>
                            {video.slug}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="btn-ghost shrink-0 !border-rose-400/40 !px-3 !py-1.5 text-[10px] !text-rose-200"
                          onClick={(event) => {
                            event.stopPropagation();
                            setPendingDelete(video);
                          }}
                        >
                          Delete
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </div>
      </section>

      </div>

      <StudioFiles
        active={panel === "files"}
        files={files}
        busy={busy}
        onBusy={setBusy}
        onStatus={setStatus}
        onFiles={setFiles}
      />

      {pendingDelete ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-navy/70 px-6"
          onClick={() => setPendingDelete(null)}
        >
          <div
            className="card-gold w-full max-w-md rounded-[28px] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-display text-xl text-gold-light">Delete this film?</p>
            <p className="mt-2 text-sm text-muted">
              “{pendingDelete.title}” will leave the Watch catalog. You can add it again later
              if you need it.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <button
                type="button"
                className="btn-ghost !border-rose-400/40 !text-rose-200"
                disabled={busy}
                onClick={() => removeFilm(pendingDelete)}
              >
                Delete
              </button>
              <button
                type="button"
                className="btn-ghost"
                disabled={busy}
                onClick={() => setPendingDelete(null)}
              >
                Keep it
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
