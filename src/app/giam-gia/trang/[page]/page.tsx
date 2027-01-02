import type { Metadata } from "next";
import { ListingPage, pageOf } from "@/components/sections/ListingPage";
import { SITE } from "@/config/site";
import { pageMeta } from "@/lib/seo/metadata";
import { pagePath } from "@/lib/utils/urls";
import { salePageParams } from "@/lib/store/params";

export const revalidate = 60;
export const generateStaticParams = salePageParams;
type Props = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = pageOf((await params).page);
  return pageMeta({
    title: `Đang giảm giá, trang ${page}`,
    description: `Các món đang giảm giá ở ${SITE.name}, trang ${page}.`,
    path: pagePath("/giam-gia", page),
  });
}
export default async function SalePage({ params }: Props) {
  return (
    <ListingPage
      title="Đang giảm giá"
      path="/giam-gia"
      start={{ sale: true, sort: "giam-gia" }}
      page={pageOf((await params).page)}
    />
  );
}
