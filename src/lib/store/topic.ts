import "server-only";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE } from "@/config/site";
import { getNews } from "@/lib/api/server";
import { pageMeta } from "@/lib/seo/metadata";
import { pagePath, slugify, topicPath } from "@/lib/utils/urls";

export async function findTopic(slug: string) {
  const topic = (await getNews()).topics.find((t) => slugify(t.name) === slug);
  return topic?.name ?? notFound();
}
export async function topicMeta(slug: string, page = 1): Promise<Metadata> {
  const name = await findTopic(slug);
  const more = page > 1 ? `, trang ${page}` : "";
  return pageMeta({
    title: `${name}${more}`,
    description: `Các bài viết mục ${name} của ${SITE.name}${more}. Để tham khảo, không thay lời khuyên của bác sĩ.`,
    path: pagePath(topicPath(name), page),
  });
}
