import { Coupons } from "@/components/account/Coupons";
import { pageMeta } from "@/lib/seo/metadata";

export const generateMetadata = () =>
  pageMeta({
    title: "Mã giảm giá",
    description: "Mã giảm giá bạn dùng được.",
    path: "/tai-khoan/ma-giam-gia",
    index: false,
  });

const Page = () => <Coupons />;
export default Page;
