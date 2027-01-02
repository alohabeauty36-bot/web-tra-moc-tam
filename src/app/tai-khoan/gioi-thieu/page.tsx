import { Invite } from "@/components/account/Invite";
import { pageMeta } from "@/lib/seo/metadata";

export const generateMetadata = () =>
  pageMeta({
    title: "Giới thiệu bạn bè",
    description: "Link giới thiệu của bạn.",
    path: "/tai-khoan/gioi-thieu",
    index: false,
  });

const Page = () => <Invite />;
export default Page;
