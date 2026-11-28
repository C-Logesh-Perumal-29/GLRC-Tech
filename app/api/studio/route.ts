import { NextRequest, NextResponse } from "next/server";
import {
  isStudioAuthed,
  signValue,
  STUDIO_COOKIE,
  studioPinMatches,
  unlockCookieOptions,
} from "@/lib/unlock";

export async function GET() {
  return NextResponse.json({ ok: await isStudioAuthed() });
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as { pin?: string; action?: string };
  if (body.action === "logout") {
    const res = NextResponse.json({ ok: false });
    res.cookies.set(STUDIO_COOKIE, "", { ...unlockCookieOptions, maxAge: 0 });
    return res;
  }
  if (!body.pin || !studioPinMatches(body.pin)) {
    return NextResponse.json({ ok: false, error: "Wrong PIN" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(STUDIO_COOKIE, signValue("studio"), unlockCookieOptions);
  return res;
}
