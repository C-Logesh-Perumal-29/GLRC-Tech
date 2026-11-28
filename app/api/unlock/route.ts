import { NextResponse } from "next/server";
import { isUnlocked, signValue, UNLOCK_COOKIE, unlockCookieOptions } from "@/lib/unlock";

export async function GET() {
  return NextResponse.json({ unlocked: await isUnlocked() });
}

export async function POST() {
  const res = NextResponse.json({ unlocked: true });
  res.cookies.set(UNLOCK_COOKIE, signValue("unlocked"), unlockCookieOptions);
  return res;
}
