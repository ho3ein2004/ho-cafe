"use strict";
// استفاده:  npm run set-admin-password -- <نام‌کاربری> <رمز‌جدید>
const config = require("../config");
const { openDatabase } = require("../db");
const { hashPassword } = require("../lib/security");

(async () => {
  const [username, password] = process.argv.slice(2);
  if (!username || !password || password.length < 6) {
    console.error("استفاده: npm run set-admin-password -- <نام‌کاربری> <رمز‌جدید (حداقل ۶ نویسه)>");
    process.exit(1);
  }
  const db = openDatabase(config.DB_FILE);
  const hash = await hashPassword(password);
  const existing = db.get("SELECT id FROM admins WHERE username = ?", username);
  if (existing) {
    db.run("UPDATE admins SET password_hash = ? WHERE id = ?", hash, existing.id);
    db.run("DELETE FROM sessions WHERE kind = 'admin' AND subject_id = ?", String(existing.id));
  } else {
    db.run("INSERT INTO admins (username, password_hash, created_at) VALUES (?, ?, ?)", username, hash, new Date().toISOString());
  }
  db.close();
  console.log(`✔ رمز مدیر «${username}» به‌روزرسانی شد.`);
})();
