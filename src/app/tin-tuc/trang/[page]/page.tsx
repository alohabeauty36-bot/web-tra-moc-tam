import type { Metadata } from "next";
import { pageOf } from "@/components/sections/ListingPage";
import { NewsList } from "@/components/sections/NewsList";
import { SITE } from "@/config/site";
import { pageMeta } from "@/lib/seo/metadata";
import { pagePath } from "@/lib/utils/urls";
import { newsPageParams } from "@/lib/store/params";

export const revalidate = 60;
export const generateStaticParams = newsPageParams;
type Props = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = pageOf((await params).page);
  return pageMeta({
    title: `Tin tức, trang ${page}`,
    description: `Các bài viết của ${SITE.name}, trang ${page}.`,
    path: pagePath("/tin-tuc", page),
  });
}
export default async function NewsNextPage({ params }: Props) {
  return <NewsList page={pageOf((await params).page)} />;
}
