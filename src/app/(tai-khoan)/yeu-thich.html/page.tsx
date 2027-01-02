import { Favorites } from "@/components/account/Favorites";
import { pageMeta } from "@/lib/seo/metadata";
import { PAGES } from "@/lib/utils/urls";

export const generateMetadata = () =>
  pageMeta({
    title: "Yêu thích",
    description: "Các món bạn đã lưu.",
    path: PAGES.favorites,
    index: false,
  });

const Page = () => <Favorites />;
export default Page;
