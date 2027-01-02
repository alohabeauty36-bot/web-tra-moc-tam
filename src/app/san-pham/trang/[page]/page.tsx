import type { Metadata } from "next";
import { ListingPage, pageOf } from "@/components/sections/ListingPage";
import { pageMeta } from "@/lib/seo/metadata";
import { pagePath } from "@/lib/utils/urls";
import { allPageParams } from "@/lib/store/params";

export const revalidate = 60;
export const generateStaticParams = allPageParams;
type Props = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = pageOf((await params).page);
  return pageMeta({
    title: `Tất cả sản phẩm, trang ${page}`,
    description: ({ name: shop }) => `Các món đang bán ở ${shop}, trang ${page}.`,
    path: pagePath("/san-pham", page),
  });
}
export default async function AllProductsPage({ params }: Props) {
  return <ListingPage title="Tất cả sản phẩm" path="/san-pham" page={pageOf((await params).page)} />;
}
