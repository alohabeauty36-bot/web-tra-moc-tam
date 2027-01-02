import { LuckyWheel } from "@/components/account/LuckyWheel";
import { pageMeta } from "@/lib/seo/metadata";

export const generateMetadata = () =>
  pageMeta({
    title: "Vòng quay",
    description: "Mỗi đơn đã nhận được quay một lượt trúng mã giảm giá.",
    path: "/tai-khoan/vong-quay",
    index: false,
  });

const Page = () => <LuckyWheel />;
export default Page;
