import { Rewards } from "@/components/account/Rewards";
import { pageMeta } from "@/lib/seo/metadata";

export const generateMetadata = () =>
  pageMeta({
    title: "Điểm và quà tặng",
    description: "Điểm tích được và quà có thể đổi.",
    path: "/tai-khoan/diem",
    index: false,
  });

const Page = () => <Rewards />;
export default Page;
