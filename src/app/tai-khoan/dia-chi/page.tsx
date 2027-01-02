import { Settings } from "@/components/account/Settings";
import { pageMeta } from "@/lib/seo/metadata";

export const generateMetadata = () =>
  pageMeta({
    title: "Địa chỉ nhận hàng",
    description: "Địa chỉ nhận hàng và cài đặt tài khoản.",
    path: "/tai-khoan/dia-chi",
    index: false,
  });

const Page = () => <Settings />;
export default Page;
