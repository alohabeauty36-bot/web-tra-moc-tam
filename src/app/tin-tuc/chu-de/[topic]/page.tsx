import { NewsList } from "@/components/sections/NewsList";
import { findTopic, topicMeta } from "@/lib/store/topic";

export const revalidate = 60;
export const generateStaticParams = () => [];
type Props = { params: Promise<{ topic: string }> };

export const generateMetadata = async ({ params }: Props) => topicMeta((await params).topic);
export default async function TopicPage({ params }: Props) {
  return <NewsList topic={await findTopic((await params).topic)} />;
}
