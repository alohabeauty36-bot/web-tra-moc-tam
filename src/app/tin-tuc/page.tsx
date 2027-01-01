import { NewsList } from "@/components/sections/NewsList";
import { SITE } from "@/config/site";
import { pageMeta } from "@/lib/seo/metadata";

export const revalidate = 60;
export const metadata = pageMeta({
  title: "Tin tức",
  description: `Bài viết của ${SITE.name} về cỏ cây, bài thuốc trong sách dân gian và thói quen sống khỏe. Để tham khảo, không thay lời khuyên của bác sĩ.`,
  path: "/tin-tuc",
});
const News = () => <NewsList />;
export default News;
