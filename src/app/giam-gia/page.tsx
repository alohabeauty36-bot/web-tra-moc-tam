import { ListingPage } from "@/components/sections/ListingPage";
import { SITE } from "@/config/site";
import { pageMeta } from "@/lib/seo/metadata";

export const revalidate = 60;
export const metadata = pageMeta({
  title: "Đang giảm giá",
  description: `Các món đang giảm giá ở ${SITE.name}, xếp món giảm nhiều lên trước. Giá giảm tính sẵn trong giỏ, không cần nhập mã.`,
  path: "/giam-gia",
});

const Sale = () => <ListingPage title="Đang giảm giá" path="/giam-gia" start={{ sale: true, sort: "giam-gia" }} />;
export default Sale;
