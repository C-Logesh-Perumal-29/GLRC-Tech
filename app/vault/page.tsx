import Link from "next/link";
import { ResourceCard } from "@/components/resource-card";
import { clusters } from "@/lib/content";
import { readJsonFile } from "@/lib/github";
import type { Resource, ResourceType } from "@/lib/types";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ cluster?: string; type?: string }>;
};

export const metadata = { title: "Vault" };

const typeChips: { id?: ResourceType; label: string }[] = [
  { id: undefined, label: "All" },
  { id: "pdf", label: "PDF" },
  { id: "docx", label: "Word" },
  { id: "image", label: "Images" },
  { id: "other", label: "Other" },
];

function vaultHref(params: { cluster?: string; type?: string }) {
  const search = new URLSearchParams();
  if (params.cluster) search.set("cluster", params.cluster);
  if (params.type) search.set("type", params.type);
  const query = search.toString();
  return query ? `/vault?${query}` : "/vault";
}

export default async function VaultPage({ searchParams }: Props) {
  const params = await searchParams;
  const resources = await readJsonFile<Resource[]>("content/resources.json");
  const cluster = clusters.find((item) => item.id === params.cluster);
  const type = typeChips.some((chip) => chip.id && chip.id === params.type)
    ? (params.type as ResourceType)
    : undefined;

  const list = resources.filter((resource) => {
    if (cluster && resource.cluster !== cluster.id) return false;
    if (type && resource.type !== type) return false;
    return true;
  });

  return (
    <div className="page-enter mx-auto max-w-7xl px-6 pt-28 pb-16">
      <p className="text-[11px] tracking-[0.28em] text-gold uppercase">Reference</p>
      <h1 className="font-display gold-text mt-3 text-4xl sm:text-6xl">Vault</h1>
      <p className="mt-4 max-w-2xl text-muted">
        Cheatsheets, notes, PDFs, Word files, and images you can keep. Add more
        anytime from Studio — they land here for every viewer.
      </p>

      <div className="sticky top-16 z-30 -mx-6 mt-8 space-y-3 border-y border-gold/10 bg-[#020617]/75 px-6 py-3 backdrop-blur-xl">
        <div className="flex flex-wrap gap-2">
          {typeChips.map((chip) => (
            <Link
              key={chip.label}
              href={vaultHref({ cluster: cluster?.id, type: chip.id })}
              className={`cluster-chip ${
                type === chip.id || (!type && !chip.id) ? "!border-gold !bg-gold/15" : ""
              }`}
            >
              {chip.label}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={vaultHref({ type })}
            className={`cluster-chip ${!cluster ? "!border-gold !bg-gold/15" : ""}`}
          >
            All
          </Link>
          {clusters.map((item) => (
            <Link
              key={item.id}
              href={vaultHref({ cluster: item.id, type })}
              className={`cluster-chip ${
                cluster?.id === item.id ? "!border-gold !bg-gold/15" : ""
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      {list.length > 0 ? (
        <section className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((resource, index) => (
            <ResourceCard key={resource.id} resource={resource} index={index} />
          ))}
        </section>
      ) : (
        <p className="rise-in mt-16 text-center text-muted">
          {resources.length === 0
            ? "The vault is empty for now. Files added in Studio appear here."
            : "Nothing in this filter yet."}
        </p>
      )}
    </div>
  );
}
