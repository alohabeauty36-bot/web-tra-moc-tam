import { MyReviews } from "@/components/account/MyReviews";
import { pageMeta } from "@/lib/seo/metadata";
import { PAGES } from "@/lib/utils/urls";

export const generateMetadata = () =>
  pageMeta({
    title: "Đánh giá của bạn",
    description: "Đánh giá các món bạn đã mua.",
    path: PAGES.reviews,
    index: false,
  });

const Page = () => <MyReviews />;
export default Page;
