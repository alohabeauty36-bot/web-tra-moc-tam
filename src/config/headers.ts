/** Dòng bảo mật gửi kèm mỗi trang. Dùng chung cho next.config.ts (web chạy bằng Node.js) và deploy/xuat-html.mjs (web tĩnh, ghi vào .htaccess). */
export function securityHeaders(siteUrl: string, apiUrl: string, dev = false) {
  const api = URL.canParse(apiUrl) ? new URL(apiUrl).origin : "";
  const scheme = URL.canParse(siteUrl) ? new URL(siteUrl).protocol : "";
  /** Chỉ cho trang tải mã và gọi dữ liệu từ web, máy chủ App Shoppe và nút đăng nhập Google. */
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/client${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style",
    `img-src 'self' data: blob: https:${dev || scheme === "http:" ? " http:" : ""}`,
    "font-src 'self'",
    `connect-src 'self' ${api} https://accounts.google.com/gsi/${dev ? " ws:" : ""}`,
    "frame-src https://accounts.google.com/gsi/",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
  return [
    { key: "Content-Security-Policy", value: csp },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    // Cửa sổ đăng nhập Google cần gửi kết quả về trang này
    { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
    ...(scheme === "https:" ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }] : []),
  ];
}

/** Tên miền có www và không có www phải về cùng một địa chỉ, để Google không coi là hai web. */
export function otherHost(siteUrl: string) {
  const host = URL.canParse(siteUrl) ? new URL(siteUrl).hostname : "";
  if (!host || /^(localhost|[\d.]+)$/.test(host)) return null;
  return host.startsWith("www.") ? host.slice(4) : `www.${host}`;
}
