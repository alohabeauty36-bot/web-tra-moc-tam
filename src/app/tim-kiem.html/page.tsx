import { Suspense } from "react";
import { SearchResults } from "@/components/sections/SearchResults";
import { Loading } from "@/components/ui/Notice";
import { getCatalog } from "@/lib/api/server";
import { pageMeta } from "@/lib/seo/metadata";
import { PAGES } from "@/lib/utils/urls";

export const revalidate = 60;
export const generateMetadata = () =>
  pageMeta({
    title: "Tìm sản phẩm",
    description: "Kết quả tìm sản phẩm.",
    path: PAGES.search,
    index: false,
  });

export default async function SearchPage() {
  const catalog = await getCatalog();
  return (
    <main className="wrap flex flex-col gap-3.5 pt-4 pb-8 lg:gap-[22px] lg:pt-7 lg:pb-16">
      <Suspense fallback={<Loading />}>
        <SearchResults products={catalog} />
      </Suspense>
    </main>
  );
}
