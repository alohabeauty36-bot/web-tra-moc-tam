import { NewsList } from "@/components/sections/NewsList";
import { pageMeta } from "@/lib/seo/metadata";
import { PAGES } from "@/lib/utils/urls";

export const revalidate = 60;
export const generateMetadata = () =>
  pageMeta({
    title: "Tin tức",
    description: ({ name: shop }) =>
      `Bài viết của ${shop} về cỏ cây, bài thuốc trong sách dân gian và thói quen sống khỏe. Để tham khảo, không thay lời khuyên của bác sĩ.`,
    path: PAGES.news,
  });
const News = () => <NewsList />;
export default News;
