import { ListingPage } from "@/components/sections/ListingPage";
import { pageMeta } from "@/lib/seo/metadata";
import { PAGES } from "@/lib/utils/urls";

export const revalidate = 60;
export const generateMetadata = () =>
  pageMeta({
    title: "Đang giảm giá",
    description: ({ name: shop }) =>
      `Các món đang giảm giá ở ${shop}, xếp món giảm nhiều lên trước. Giá giảm tính sẵn trong giỏ, không cần nhập mã.`,
    path: PAGES.sale,
  });

const Sale = () => <ListingPage title="Đang giảm giá" path={PAGES.sale} start={{ sale: true, sort: "giam-gia" }} />;
export default Sale;
