import { ListingPage } from "@/components/sections/ListingPage";
import { SITE } from "@/config/site";
import { pageMeta } from "@/lib/seo/metadata";

export const revalidate = 60;
export const metadata = pageMeta({
  title: "Tất cả sản phẩm",
  description: `Mọi món đang bán ở ${SITE.name}: trà, cà phê, bánh mứt, ngũ cốc, ấm bình và quà tặng. Lọc theo giá, theo danh mục, đặt hàng không cần tài khoản.`,
  path: "/san-pham",
});

const AllProducts = () => <ListingPage title="Tất cả sản phẩm" path="/san-pham" />;
export default AllProducts;
