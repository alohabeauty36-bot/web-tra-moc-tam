import type { Metadata } from "next";
import { ListingPage, pageOf } from "@/components/sections/ListingPage";
import { categoryMeta, findCategory } from "@/lib/store/category";
import { categoryPageParams } from "@/lib/store/params";

export const revalidate = 60;
export const generateStaticParams = categoryPageParams;
type Props = { params: Promise<{ slug: string; page: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, page } = await params;
  return categoryMeta(slug, pageOf(page));
}
export default async function CategoryNextPage({ params }: Props) {
  const { slug, page } = await params;
  const { name, path } = await findCategory(slug, pageOf(page));
  return <ListingPage title={name} path={path} start={{ lines: [name] }} page={pageOf(page)} />;
}
