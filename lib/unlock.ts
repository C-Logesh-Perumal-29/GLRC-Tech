import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const UNLOCK_COOKIE = "glrc_unlock";
export const STUDIO_COOKIE = "glrc_studio";

function secret() {
  return process.env.UNLOCK_SECRET || "glrc-local-unlock-secret";
}

function studioSecret() {
  return process.env.STUDIO_PIN || "GLRC-STUDIO";
}

export function signValue(value: string) {
  const hmac = createHmac("sha256", secret()).update(value).digest("hex");
  return `${value}.${hmac}`;
}

export function verifyValue(token: string | undefined, expected: string) {
  if (!token) return false;
  const expectedToken = signValue(expected);
  const left = Buffer.from(token);
  const right = Buffer.from(expectedToken);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export async function isUnlocked() {
  const jar = await cookies();
  return verifyValue(jar.get(UNLOCK_COOKIE)?.value, "unlocked");
}

export async function isStudioAuthed() {
  const jar = await cookies();
  return verifyValue(jar.get(STUDIO_COOKIE)?.value, "studio");
}

export function studioPinMatches(pin: string) {
  return pin.trim() === studioSecret();
}

export const unlockCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 365,
};
