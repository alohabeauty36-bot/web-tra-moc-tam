import { MyReviews } from "@/components/account/MyReviews";
import { pageMeta } from "@/lib/seo/metadata";

export const generateMetadata = () =>
  pageMeta({
    title: "Đánh giá của bạn",
    description: "Đánh giá các món bạn đã mua.",
    path: "/tai-khoan/danh-gia",
    index: false,
  });

const Page = () => <MyReviews />;
export default Page;
