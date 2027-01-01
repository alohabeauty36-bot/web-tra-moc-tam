// Dùng cho hosting cần "file khởi động" (cPanel, Passenger). VPS và hosting có lệnh npm start thì không cần file này.
process.env.NODE_ENV ??= "production";
const { createServer } = require("node:http");
const next = require("next");

const port = Number(process.env.PORT) || 3000;
const app = next({ dev: false, dir: __dirname, hostname: "0.0.0.0", port });

app.prepare().then(() => {
  const handle = app.getRequestHandler();
  const server = createServer((req, res) => handle(req, res)).listen(process.env.PORT || port);
  for (const signal of ["SIGTERM", "SIGINT"]) {
    process.on(signal, () => {
      server.close(() => process.exit(0));
      setTimeout(() => process.exit(0), 10_000).unref(); // khách còn mở trang thì chờ tối đa 10 giây
    });
  }
});
