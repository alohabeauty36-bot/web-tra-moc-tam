import { Invite } from "@/components/account/Invite";
import { pageMeta } from "@/lib/seo/metadata";
import { PAGES } from "@/lib/utils/urls";

export const generateMetadata = () =>
  pageMeta({
    title: "Giới thiệu bạn bè",
    description: "Link giới thiệu của bạn.",
    path: PAGES.invite,
    index: false,
  });

const Page = () => <Invite />;
export default Page;
