"use client";

import { useMemo, useRef, useState } from "react";
import { GoldSelect } from "@/components/gold-select";
import { clusters } from "@/lib/content";
import type { ClusterId, Resource } from "@/lib/types";

const emptyDraft = {
  title: "",
  description: "",
  cluster: "stories" as ClusterId,
};

const accept =
  ".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp,.gif,.txt,.xlsx,.pptx,application/pdf,image/*";

function typeLabel(resource: Resource) {
  if (resource.type === "pdf") return "PDF";
  if (resource.type === "docx") return "Word";
  if (resource.type === "image") return "Image";
  return "File";
}

export function StudioFiles({
  active,
  files,
  busy,
  onBusy,
  onStatus,
  onFiles,
}: {
  active: boolean;
  files: Resource[];
  busy: boolean;
  onBusy: (value: boolean) => void;
  onStatus: (value: string) => void;
  onFiles: (next: Resource[]) => void;
}) {
  const formCardRef = useRef<HTMLElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState(emptyDraft);
  const [picked, setPicked] = useState("");
  const [query, setQuery] = useState("");
  const [clusterFilter, setClusterFilter] = useState<"all" | ClusterId>("all");
  const [fileLabel, setFileLabel] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Resource | null>(null);

  const editing = Boolean(picked);

  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const visible = files.filter((item) => {
      if (!needle) return true;
      return [item.title, item.file, item.description, item.type]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
    return clusters
      .map((cluster) => ({
        ...cluster,
        items: visible.filter((item) => item.cluster === cluster.id),
      }))
      .filter(
        (group) =>
          group.items.length > 0 &&
          (clusterFilter === "all" || group.id === clusterFilter),
      );
  }, [files, query, clusterFilter]);

  const scrollToForm = () => {
    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const startAdd = () => {
    setPicked("");
    setDraft(emptyDraft);
    setFileLabel("");
    if (fileRef.current) fileRef.current.value = "";
    onStatus("Drop a PDF, Word file, or image — viewers get it on Vault.");
    scrollToForm();
  };

  const startEdit = (item: Resource) => {
    setPicked(item.id);
    setDraft({
      title: item.title,
      description: item.description,
      cluster: item.cluster,
    });
    setFileLabel(item.file);
    if (fileRef.current) fileRef.current.value = "";
    onStatus(`Editing “${item.title}”. Leave the file blank to keep the current one.`);
    scrollToForm();
  };

  const savedNote = (mode?: string) =>
    mode === "github"
      ? "Vercel will redeploy in a minute."
      : "Written locally — refresh Vault to see it.";

  const submit = async (form: HTMLFormElement) => {
    onBusy(true);
    onStatus(editing ? "Saving file…" : "Adding file…");
    const body = new FormData(form);
    body.set("kind", "resource");
    body.set("originalId", picked);
    const res = await fetch("/api/studio/content", { method: "POST", body });
    const data = await res.json();
    onBusy(false);
    if (!data.ok) {
      onStatus(data.error || "Failed");
      return;
    }
    const saved = data.resource as Resource;
    onFiles(data.resources as Resource[]);
    setPicked(saved.id);
    setDraft({
      title: saved.title,
      description: saved.description,
      cluster: saved.cluster,
    });
    setFileLabel(saved.file);
    if (fileRef.current) fileRef.current.value = "";
    onStatus(`${editing ? "Updated" : "Added"} “${saved.title}”. ${savedNote(data.mode)}`);
  };

  const removeFile = async (item: Resource) => {
    onBusy(true);
    onStatus(`Deleting “${item.title}”…`);
    const res = await fetch(
      `/api/studio/content?kind=resource&id=${encodeURIComponent(item.id)}`,
      { method: "DELETE" },
    );
    const data = await res.json();
    onBusy(false);
    setPendingDelete(null);
    if (!data.ok) {
      onStatus(data.error || "Delete failed");
      return;
    }
    onFiles(data.resources as Resource[]);
    if (picked === item.id) {
      setPicked("");
      setDraft(emptyDraft);
      setFileLabel("");
    }
    onStatus(`Deleted “${item.title}”. ${savedNote(data.mode)}`);
  };

  return (
    <div
      className={`${active ? "grid" : "hidden"} mt-4 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(360px,420px)]`}
    >
      <section
        id="studio-files"
        ref={formCardRef}
        className="card-gold studio-scroll relative z-30 order-2 max-h-[calc(100dvh-12.5rem)] rounded-[28px] p-5 sm:p-6 lg:sticky lg:top-5"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl text-gold-light">
              {editing ? "Edit file" : "Add a file"}
            </h2>
            <p className="mt-1 text-sm text-muted">
              PDF, Word, PowerPoint, Excel, text, or image. It shows on the Vault tab for
              every viewer.
            </p>
          </div>
          {editing ? (
            <button type="button" className="btn-ghost !py-2 text-[10px]" onClick={startAdd}>
              New instead
            </button>
          ) : null}
        </div>
        <form
          className="mt-5 grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            submit(e.currentTarget);
          }}
        >
          <input
            name="title"
            placeholder="Title"
            required
            value={draft.title}
            onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
          />
          <GoldSelect
            name="cluster"
            value={draft.cluster}
            onChange={(value) => setDraft((d) => ({ ...d, cluster: value as ClusterId }))}
            options={clusters.map((cluster) => ({
              value: cluster.id,
              label: cluster.label,
            }))}
          />
          <input
            name="description"
            placeholder="Short note (optional)"
            value={draft.description}
            onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
          />
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-[0.9rem] border border-gold/25 bg-[rgba(2,6,23,0.7)] px-4 py-3">
            <span className={fileLabel ? "truncate text-ink" : "text-muted"}>
              {fileLabel || (editing ? "Keep current file, or choose a replacement" : "Choose a file")}
            </span>
            <span className="shrink-0 text-[10px] tracking-[0.18em] text-gold uppercase">
              Browse
            </span>
            <input
              ref={fileRef}
              type="file"
              name="file"
              accept={accept}
              required={!editing}
              className="hidden"
              onChange={(e) => setFileLabel(e.target.files?.[0]?.name || "")}
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button className="btn-gold min-w-40" disabled={busy}>
              {editing ? "Save changes" : "Add file"}
            </button>
            {editing ? (
              <button
                type="button"
                disabled={busy}
                className="btn-ghost !border-rose-400/40 !text-rose-200"
                onClick={() => {
                  const current = files.find((item) => item.id === picked);
                  if (current) setPendingDelete(current);
                }}
              >
                Delete file
              </button>
            ) : null}
          </div>
        </form>
      </section>

      <section className="card-gold relative z-10 order-1 flex max-h-[calc(100dvh-12.5rem)] min-h-80 flex-col overflow-hidden rounded-[28px] p-5 sm:p-6">
        <div className="shrink-0">
          <h2 className="font-display text-xl text-gold-light">Vault files</h2>
          <p className="mt-1 text-sm text-muted">
            Click a file to edit it. Add a new one with the form.
          </p>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search files"
            className="mt-3 w-full"
          />
        </div>
        <div className="mt-3 flex shrink-0 gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            className={`cluster-chip shrink-0 ${clusterFilter === "all" ? "!border-gold !bg-gold/15" : ""}`}
            onClick={() => setClusterFilter("all")}
          >
            All {files.length}
          </button>
          {clusters.map((cluster) => {
            const count = files.filter((item) => item.cluster === cluster.id).length;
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
            <p className="text-sm text-muted">
              {files.length === 0
                ? "No files yet. Add a PDF, Word doc, or image with the form."
                : "No files match that search."}
            </p>
          ) : (
            groups.map((group) => (
              <div key={group.id}>
                <p className="sticky top-0 z-10 bg-[#07111f]/95 py-2 text-[10px] tracking-[0.18em] text-gold uppercase backdrop-blur">
                  {group.label}
                  <span className="ml-2 text-muted">{group.items.length}</span>
                </p>
                <ul className="space-y-2">
                  {group.items.map((item) => {
                    return (
                      <li
                        key={item.id}
                        onClick={() => startEdit(item)}
                        className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-3 py-2.5 ${
                          picked === item.id
                            ? "border-gold bg-gold/10"
                            : "border-gold/15 bg-[rgba(2,6,23,0.45)] hover:border-gold/40"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-[15px] leading-snug text-ink">{item.title}</p>
                          <p className="mt-1 text-xs text-muted">
                            <span className="text-gold">{typeLabel(item)}</span>
                            <span className="mx-1.5">·</span>
                            {item.file}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="btn-ghost shrink-0 !border-rose-400/40 !px-3 !py-1.5 text-[10px] !text-rose-200"
                          onClick={(event) => {
                            event.stopPropagation();
                            setPendingDelete(item);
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

      {pendingDelete ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-navy/70 px-6"
          onClick={() => setPendingDelete(null)}
        >
          <div
            className="card-gold w-full max-w-md rounded-[28px] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-display text-xl text-gold-light">Delete this file?</p>
            <p className="mt-2 text-sm text-muted">
              “{pendingDelete.title}” will leave the Vault. Viewers will not be able to
              download it.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <button
                type="button"
                className="btn-ghost !border-rose-400/40 !text-rose-200"
                disabled={busy}
                onClick={() => removeFile(pendingDelete)}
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
