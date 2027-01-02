import type { Metadata } from "next";
import { ListingPage } from "@/components/sections/ListingPage";
import { categoryMeta, findCategory } from "@/lib/store/category";
import { categoryParams } from "@/lib/store/params";

export const revalidate = 60;
export const generateStaticParams = categoryParams;
type Props = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => categoryMeta((await params).slug);
export default async function CategoryPage({ params }: Props) {
  const { name, path } = await findCategory((await params).slug);
  return <ListingPage title={name} path={path} start={{ lines: [name] }} />;
}
