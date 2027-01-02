import { Settings } from "@/components/account/Settings";
import { pageMeta } from "@/lib/seo/metadata";
import { PAGES } from "@/lib/utils/urls";

export const generateMetadata = () =>
  pageMeta({
    title: "Địa chỉ nhận hàng",
    description: "Địa chỉ nhận hàng và cài đặt tài khoản.",
    path: PAGES.addresses,
    index: false,
  });

const Page = () => <Settings />;
export default Page;
