import { LuckyWheel } from "@/components/account/LuckyWheel";
import { pageMeta } from "@/lib/seo/metadata";
import { PAGES } from "@/lib/utils/urls";

export const generateMetadata = () =>
  pageMeta({
    title: "Vòng quay",
    description: "Mỗi đơn đã nhận được quay một lượt trúng mã giảm giá.",
    path: PAGES.wheel,
    index: false,
  });

const Page = () => <LuckyWheel />;
export default Page;
