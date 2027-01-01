import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";
const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
const apiOrigin = URL.canParse(apiUrl) ? new URL(apiUrl).origin : "";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";
const site = URL.canParse(siteUrl) ? new URL(siteUrl) : null;
const imageHosts = (process.env.IMAGE_HOSTS ?? "")
  .split(",")
  .map((h) => h.trim())
  .filter(Boolean);

/** Chỉ cho trang tải mã và gọi dữ liệu từ web, máy chủ App Shoppe và nút đăng nhập Google. */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/client${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style",
  `img-src 'self' data: blob: https:${dev || site?.protocol === "http:" ? " http:" : ""}`,
  "font-src 'self'",
  `connect-src 'self' ${apiOrigin} https://accounts.google.com/gsi/${dev ? " ws:" : ""}`,
  "frame-src https://accounts.google.com/gsi/",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

/** Tên miền có www và không có www phải về cùng một địa chỉ, để Google không coi là hai web. */
const otherHost =
  site && !/^(localhost|[\d.]+)$/.test(site.hostname)
    ? site.hostname.startsWith("www.")
      ? site.hostname.slice(4)
      : `www.${site.hostname}`
    : null;

const config: NextConfig = {
  agentRules: false,
  poweredByHeader: false,
  trailingSlash: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75],
    minimumCacheTTL: 86400,
    dangerouslyAllowLocalIP: imageHosts.some((h) => h.startsWith("localhost")), // chỉ để chạy thử trên máy
    remotePatterns: [
      { protocol: "https", hostname: "drive.google.com", pathname: "/thumbnail" },
      ...imageHosts.map((host) => {
        const [hostname = "", port = ""] = host.split(":");
        return { protocol: hostname === "localhost" ? ("http" as const) : ("https" as const), hostname, port };
      }),
    ],
  },
  env: { NEXT_PUBLIC_IMAGE_HOSTS: ["drive.google.com", ...imageHosts].join(",") },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          // Cửa sổ đăng nhập Google cần gửi kết quả về trang này
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          ...(site?.protocol === "https:" ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }] : []),
        ],
      },
      { source: "/hinh/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
    ];
  },
  async redirects() {
    return site && otherHost
      ? [
          {
            source: "/:path*",
            has: [{ type: "host", value: otherHost }],
            destination: `${site.origin}/:path*`,
            permanent: true,
          },
        ]
      : [];
  },
};

export default config;
