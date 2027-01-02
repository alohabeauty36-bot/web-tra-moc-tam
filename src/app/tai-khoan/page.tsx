import { MyOrders } from "@/components/account/MyOrders";
import { pageMeta } from "@/lib/seo/metadata";

export const generateMetadata = () =>
  pageMeta({
    title: "Tài khoản",
    description: "Đơn mua và điểm của bạn.",
    path: "/tai-khoan",
    index: false,
  });

const Page = () => <MyOrders />;
export default Page;
