import { ListingPage } from "@/components/sections/ListingPage";
import { getCatalog } from "@/lib/api/server";
import { pageMeta } from "@/lib/seo/metadata";
import { PAGES } from "@/lib/utils/urls";

export const revalidate = 60;
/** Không có món nào giảm thì trang trống, không cho Google lưu. */
export const generateMetadata = async () =>
  pageMeta({
    title: "Đang giảm giá",
    description: ({ name: shop }) =>
      `Các món đang giảm giá ở ${shop}, xếp món giảm nhiều lên trước. Giá giảm tính sẵn trong giỏ, không cần nhập mã.`,
    path: PAGES.sale,
    index: (await getCatalog()).some((p) => p.old_price),
  });

const Sale = () => <ListingPage title="Đang giảm giá" path={PAGES.sale} start={{ sale: true, sort: "giam-gia" }} />;
export default Sale;
