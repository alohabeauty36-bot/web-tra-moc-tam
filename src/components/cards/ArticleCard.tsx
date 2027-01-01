import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
import { date } from "@/lib/utils/format";
import { articlePath } from "@/lib/utils/urls";
import type { ArticleCard as Article } from "@/types/store";

/** Thẻ bài viết nhỏ ở trang chủ. */
export const ArticleCard = ({ article: a }: { article: Article }) => (
  <Link href={articlePath(a)} className="group rounded-card flex min-w-0 items-center gap-3.5 bg-white p-3">
    <span className="bg-photo relative h-[84px] w-28 flex-none overflow-hidden rounded-lg">
      <Photo src={a.image} alt="" sizes="112px" />
    </span>
    <span className="min-w-0">
      <h3 className="group-hover:text-green-ink text-base leading-[23px] font-semibold">{a.title}</h3>
      <time dateTime={a.published_at} className="text-muted text-sm">
        {date(a.published_at)}
      </time>
    </span>
  </Link>
);

/** Một dòng trong trang Tin tức. */
export const ArticleRow = ({ article: a }: { article: Article }) => (
  <Link href={articlePath(a)} className="group border-line flex items-center gap-[18px] border-t py-4">
    <span className="flex min-w-0 flex-1 flex-col gap-1">
      <span className="text-green-ink text-sm font-semibold">{a.topic_name}</span>
      <h2 className="group-hover:text-green-ink text-base leading-6 font-semibold md:text-lg md:leading-[26px]">
        {a.title}
      </h2>
      <time dateTime={a.published_at} className="text-muted text-sm">
        {date(a.published_at)}
      </time>
    </span>
    <span className="bg-photo rounded-card relative h-[78px] w-[104px] flex-none overflow-hidden md:h-24 md:w-[132px]">
      <Photo src={a.image} alt="" sizes="132px" />
    </span>
  </Link>
);
