import { pageOf } from "@/components/sections/ListingPage";
import { NewsList } from "@/components/sections/NewsList";
import { findTopic, topicMeta } from "@/lib/store/topic";
import { topicPageParams } from "@/lib/store/params";

export const revalidate = 60;
export const generateStaticParams = topicPageParams;
type Props = { params: Promise<{ topic: string; page: string }> };

export async function generateMetadata({ params }: Props) {
  const { topic, page } = await params;
  return topicMeta(topic, pageOf(page));
}
export default async function TopicNextPage({ params }: Props) {
  const { topic, page } = await params;
  return <NewsList topic={await findTopic(topic)} page={pageOf(page)} />;
}
