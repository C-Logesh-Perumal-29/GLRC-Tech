import { readFile } from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { readJsonFile } from "@/lib/github";
import type { Resource } from "@/lib/types";

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  const preview = req.nextUrl.searchParams.get("preview") === "1";
  const resources = await readJsonFile<Resource[]>("content/resources.json");
  const resource = resources.find((item) => item.id === id);
  if (!resource) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const filePath = path.join(process.cwd(), "vault-files", path.basename(resource.file));
  try {
    const data = await readFile(filePath);
    const disposition = preview ? "inline" : "attachment";
    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": resource.mime || "application/octet-stream",
        "Content-Length": String(data.byteLength),
        "Content-Disposition": `${disposition}; filename="${resource.file}"`,
        "Cache-Control": preview ? "public, max-age=3600" : "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "File missing" }, { status: 404 });
  }
}
