import { Favorites } from "@/components/account/Favorites";
import { pageMeta } from "@/lib/seo/metadata";

export const generateMetadata = () =>
  pageMeta({
    title: "Yêu thích",
    description: "Các món bạn đã lưu.",
    path: "/tai-khoan/yeu-thich",
    index: false,
  });

const Page = () => <Favorites />;
export default Page;
