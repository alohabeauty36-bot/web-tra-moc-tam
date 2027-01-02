import { ListingPage } from "@/components/sections/ListingPage";
import { pageMeta } from "@/lib/seo/metadata";
import { PAGES } from "@/lib/utils/urls";

export const revalidate = 60;
export const generateMetadata = () =>
  pageMeta({
    title: "Tất cả sản phẩm",
    description: ({ name: shop }) =>
      `Mọi món đang bán ở ${shop}. Lọc theo giá, theo danh mục, đặt hàng không cần tài khoản.`,
    path: PAGES.products,
  });

const AllProducts = () => <ListingPage title="Tất cả sản phẩm" path={PAGES.products} />;
export default AllProducts;
