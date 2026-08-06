import { cookies } from "next/headers";

const COOKIE_NAME = "nirali_session";
const MAX_AGE_SECONDS = 60 * 60 * 12; // 12 hours

function expectedToken() {
  return process.env.SESSION_SECRET || "nirali-purchase-change-me-in-production";
}

export function createSessionToken() {
  return expectedToken();
}

export function isValidSessionToken(token: string | undefined) {
  if (!token) return false;
  return token === expectedToken();
}

export function checkPassword(password: string) {
  const expected = process.env.APP_PASSWORD || "nirali123";
  return password === expected;
}

export function isAuthenticated() {
  const token = cookies().get(COOKIE_NAME)?.value;
  return isValidSessionToken(token);
}

export function sessionCookieOptions(token: string) {
  return {
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  };
}

export { COOKIE_NAME };
