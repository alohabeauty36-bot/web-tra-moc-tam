import type { NextConfig } from "next";
import { otherHost, securityHeaders } from "./src/config/headers";
import { REDIRECTS } from "./src/config/redirects";

/** WEB_TINH=1: xuất ra file HTML cho hosting không có Node.js (npm run build:html). */
const html = process.env.WEB_TINH === "1";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";
const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
const www = otherHost(siteUrl);
const imageHosts = (process.env.IMAGE_HOSTS ?? "")
  .split(",")
  .map((h) => h.trim())
  .filter(Boolean);

const config: NextConfig = {
  agentRules: false,
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_IMAGE_HOSTS: ["drive.google.com", ...imageHosts].join(","),
    NEXT_PUBLIC_WEB_TINH: html ? "1" : "",
  },
  ...(html
    ? {
        output: "export",
        distDir: "web-html",
        // Tên bản cố định: dữ liệu không đổi thì file không đổi, khỏi đẩy lại lên hosting
        generateBuildId: () => "web",
        images: {
          loader: "custom",
          loaderFile: "./src/lib/utils/image-loader.ts",
          // Ít cỡ hơn mặc định, vì mỗi cỡ là một file phải đẩy lên hosting
          deviceSizes: [640, 828, 1280],
          imageSizes: [96, 192, 384],
        },
      }
    : {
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
        headers: async () => [
          {
            source: "/:path*",
            headers: securityHeaders(siteUrl, apiUrl, process.env.NODE_ENV === "development"),
          },
          { source: "/hinh/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
        ],
        redirects: async () => [
          ...(www
            ? [
                {
                  source: "/:path*",
                  has: [{ type: "host" as const, value: www }],
                  destination: `${new URL(siteUrl).origin}/:path*`,
                  permanent: true,
                },
              ]
            : []),
          ...REDIRECTS.map(({ from, to }) => ({ source: from, destination: to, permanent: true })),
        ],
      }),
};

export default config;
