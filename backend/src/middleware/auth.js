import admin from "../config/firebase.js";
import { getAdminSession } from "../services/adminSessions.js";

export const bearerToken = (req) => {
  const match = /^Bearer ([^\s]+)$/i.exec(req.headers.authorization || "");
  return match?.[1];
};

export const requireUser = async (req, res, next) => {
  const token = bearerToken(req);
  if (!token) return res.status(401).json({ error: "Please sign in again." });
  try {
    const user = await admin.auth().verifyIdToken(token, true);
    if (!user.uid || !user.email || !user.email_verified) {
      return res.status(403).json({ error: "A verified email is required." });
    }
    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ error: "Session expired. Please sign in again." });
  }
};

export const requireAdmin = (req, res, next) => {
  const session = getAdminSession(bearerToken(req));
  if (!session) return res.status(401).json({ error: "Please sign in as admin." });
  req.admin = session;
  return next();
};
