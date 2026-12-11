import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

const sessions = new Map();
const attempts = new Map();
const SESSION_TTL = 8 * 60 * 60 * 1000;
const ATTEMPT_WINDOW = 15 * 60 * 1000;
const hash = (value) => createHash("sha256").update(value).digest();

export const credentialsMatch = (actual, expected) =>
  typeof actual === "string" && typeof expected === "string" &&
  timingSafeEqual(hash(actual), hash(expected));

export const allowAdminLogin = (ip) => {
  const now = Date.now();
  for (const [key, value] of attempts) {
    if (value.expiresAt <= now) attempts.delete(key);
  }
  const entry = attempts.get(ip) || { count: 0, expiresAt: now + ATTEMPT_WINDOW };
  entry.count += 1;
  attempts.set(ip, entry);
  return entry.count <= 10;
};

export const createAdminSession = (username) => {
  const now = Date.now();
  for (const [key, session] of sessions) {
    if (session.expiresAt <= now) sessions.delete(key);
  }
  const token = randomBytes(32).toString("base64url");
  const session = { username, expiresAt: now + SESSION_TTL };
  sessions.set(hash(token).toString("hex"), session);
  return { token, expiresAt: session.expiresAt };
};

export const getAdminSession = (token) => {
  if (typeof token !== "string") return null;
  const key = hash(token).toString("hex");
  const session = sessions.get(key);
  if (!session || session.expiresAt <= Date.now()) {
    sessions.delete(key);
    return null;
  }
  return session;
};

export const revokeAdminSession = (token) => {
  if (typeof token === "string") sessions.delete(hash(token).toString("hex"));
};
