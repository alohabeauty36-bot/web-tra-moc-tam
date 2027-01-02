import { Rewards } from "@/components/account/Rewards";
import { pageMeta } from "@/lib/seo/metadata";
import { PAGES } from "@/lib/utils/urls";

export const generateMetadata = () =>
  pageMeta({
    title: "Điểm và quà tặng",
    description: "Điểm tích được và quà có thể đổi.",
    path: PAGES.points,
    index: false,
  });

const Page = () => <Rewards />;
export default Page;
