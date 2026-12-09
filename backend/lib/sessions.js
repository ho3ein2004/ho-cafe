"use strict";
const crypto = require("crypto");
const config = require("../config");
const { sha256, parseCookies, setCookie, clearCookie } = require("./security");

function createSessionStore(db) {
  const cookieFor = (kind) => (kind === "admin" ? config.COOKIE_ADMIN : config.COOKIE_USER);
  const ttlFor = (kind) => (kind === "admin" ? config.ADMIN_SESSION_MS : config.USER_SESSION_MS);

  return {
    create(res, kind, subjectId) {
      const token = crypto.randomBytes(32).toString("base64url");
      const now = Date.now();
      db.run(
        "INSERT INTO sessions (token_hash, kind, subject_id, created_at, expires_at) VALUES (?, ?, ?, ?, ?)",
        sha256(token),
        kind,
        String(subjectId),
        new Date(now).toISOString(),
        now + ttlFor(kind)
      );
      setCookie(res, cookieFor(kind), token, ttlFor(kind));
    },
    // شناسه‌ی صاحب نشست معتبر را برمی‌گرداند یا null.
    lookup(req, kind) {
      const token = parseCookies(req.headers.cookie)[cookieFor(kind)];
      if (!token) return null;
      const row = db.get("SELECT subject_id, expires_at FROM sessions WHERE token_hash = ? AND kind = ?", sha256(token), kind);
      if (!row) return null;
      if (row.expires_at <= Date.now()) {
        db.run("DELETE FROM sessions WHERE token_hash = ?", sha256(token));
        return null;
      }
      return row.subject_id;
    },
    destroy(req, res, kind) {
      const token = parseCookies(req.headers.cookie)[cookieFor(kind)];
      if (token) db.run("DELETE FROM sessions WHERE token_hash = ?", sha256(token));
      clearCookie(res, cookieFor(kind));
    },
    destroyAllFor(kind, subjectId) {
      db.run("DELETE FROM sessions WHERE kind = ? AND subject_id = ?", kind, String(subjectId));
    },
    purgeExpired() {
      db.run("DELETE FROM sessions WHERE expires_at <= ?", Date.now());
    },
  };
}

module.exports = { createSessionStore };
