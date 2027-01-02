import { Coupons } from "@/components/account/Coupons";
import { pageMeta } from "@/lib/seo/metadata";
import { PAGES } from "@/lib/utils/urls";

export const generateMetadata = () =>
  pageMeta({
    title: "Mã giảm giá",
    description: "Mã giảm giá bạn dùng được.",
    path: PAGES.coupons,
    index: false,
  });

const Page = () => <Coupons />;
export default Page;
