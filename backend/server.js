"use strict";
const config = require("./config");
const { createApp } = require("./app");

async function main() {
  const { app, db } = await createApp();
  const server = app.listen(config.PORT, config.HOST, () => {
    const shown = config.HOST === "0.0.0.0" ? "localhost" : config.HOST;
    console.log("");
    console.log("  ✔ H&O Server is ready");
    console.log(`  ▸ Website:       http://${shown}:${config.PORT}`);
    console.log(`  ▸ Admin Panel:   http://${shown}:${config.PORT}/#/admin`);
    console.log(`  ▸ Database:      ${config.DB_FILE}  (${db.driver})`);
    console.log(`  ▸ Uploads:       ${config.UPLOADS_DIR}`);
    console.log("  To stop the server: Ctrl + C");
    console.log("");
  });

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE")
      console.error(`\n  ✖ پورت ${config.PORT} در حال استفاده است. برنامه دیگری را ببندید یا پورت را عوض کنید:\n    PORT=3001 npm start\n`);
    else console.error(error);
    process.exit(1);
  });

  const shutdown = () => {
    server.close(() => {
      try {
        db.close();
      } catch (error) {
        /* بسته شده است */
      }
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 2000).unref();
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((error) => {
  console.error("\n  ✖ راه‌اندازی سرور ناموفق بود:\n", error.message || error, "\n");
  process.exit(1);
});
