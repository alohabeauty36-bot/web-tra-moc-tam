import { MyOrders } from "@/components/account/MyOrders";
import { pageMeta } from "@/lib/seo/metadata";
import { PAGES } from "@/lib/utils/urls";

export const generateMetadata = () =>
  pageMeta({
    title: "Tài khoản",
    description: "Đơn mua và điểm của bạn.",
    path: PAGES.account,
    index: false,
  });

const Page = () => <MyOrders />;
export default Page;
