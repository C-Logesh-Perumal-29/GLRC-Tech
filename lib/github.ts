import { readFile, writeFile, mkdir, unlink } from "fs/promises";
import path from "path";

function resolveRel(rel: string) {
  const posix = rel.replaceAll("\\", "/").replace(/^\/+/, "");
  if (posix.startsWith("content/")) {
    return path.join(process.cwd(), "content", posix.slice("content/".length));
  }
  if (posix.startsWith("vault-files/")) {
    return path.join(process.cwd(), "vault-files", posix.slice("vault-files/".length));
  }
  if (posix.startsWith("public/thumbs/")) {
    return path.join(process.cwd(), "public", "thumbs", posix.slice("public/thumbs/".length));
  }
  throw new Error(`Unsupported studio path: ${rel}`);
}

type CommitFile = {
  path: string;
  content: Buffer | string;
  encoding?: "utf-8" | "base64";
};

function githubConfigured() {
  return Boolean(
    process.env.GITHUB_TOKEN && process.env.GITHUB_OWNER && process.env.GITHUB_REPO,
  );
}

async function githubRequest(url: string, init?: RequestInit) {
  const token = process.env.GITHUB_TOKEN!;
  const response = await fetch(url, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...init?.headers,
    },
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GitHub ${response.status}: ${text}`);
  }
  return response.json();
}

export async function removeFiles(rels: string[], message: string) {
  for (const rel of rels) {
    try {
      await unlink(resolveRel(rel));
    } catch {
      // Missing files are fine — thumbs may never have been uploaded.
    }
  }

  if (!githubConfigured()) {
    return { mode: "local" as const };
  }

  const owner = process.env.GITHUB_OWNER!;
  const repo = process.env.GITHUB_REPO!;
  const branch = process.env.GITHUB_BRANCH || "main";
  const base = `https://api.github.com/repos/${owner}/${repo}/contents`;

  for (const rel of rels) {
    const posix = rel.replaceAll("\\", "/");
    try {
      const existing = await githubRequest(`${base}/${posix}?ref=${branch}`);
      await githubRequest(`${base}/${posix}`, {
        method: "DELETE",
        body: JSON.stringify({
          message,
          branch,
          sha: existing.sha,
        }),
      });
    } catch {
      // File may not exist on GitHub.
    }
  }

  return { mode: "github" as const };
}

export async function persistFiles(files: CommitFile[], message: string) {
  for (const file of files) {
    const abs = resolveRel(file.path);
    await mkdir(path.dirname(abs), { recursive: true });
    const buf =
      typeof file.content === "string"
        ? Buffer.from(file.content, file.encoding === "base64" ? "base64" : "utf8")
        : file.content;
    await writeFile(abs, buf);
  }

  if (!githubConfigured()) {
    return { mode: "local" as const };
  }

  const owner = process.env.GITHUB_OWNER!;
  const repo = process.env.GITHUB_REPO!;
  const branch = process.env.GITHUB_BRANCH || "main";
  const base = `https://api.github.com/repos/${owner}/${repo}/contents`;

  for (const file of files) {
    const posix = file.path.replaceAll("\\", "/");
    const buf =
      typeof file.content === "string"
        ? Buffer.from(file.content, file.encoding === "base64" ? "base64" : "utf8")
        : file.content;
    let sha: string | undefined;
    try {
      const existing = await githubRequest(`${base}/${posix}?ref=${branch}`);
      sha = existing.sha;
    } catch {
      sha = undefined;
    }
    await githubRequest(`${base}/${posix}`, {
      method: "PUT",
      body: JSON.stringify({
        message,
        content: buf.toString("base64"),
        branch,
        sha,
      }),
    });
  }

  return { mode: "github" as const };
}

export async function readJsonFile<T>(rel: string): Promise<T> {
  const abs = resolveRel(rel);
  const raw = await readFile(abs, "utf8");
  return JSON.parse(raw) as T;
}
