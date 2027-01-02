import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";

export const dynamic = "force-static";

/**
 * Trang giỏ hàng, đơn hàng, tài khoản không chặn ở đây mà gắn thẻ noindex: chặn thì Google không đọc được thẻ đó.
 * Bản chạy thử thì chặn hết.
 */
export default function robots(): MetadataRoute.Robots {
  return SITE.indexable
    ? { rules: { userAgent: "*", allow: "/" }, sitemap: `${SITE.url}/sitemap.xml` }
    : { rules: { userAgent: "*", disallow: "/" } };
}
