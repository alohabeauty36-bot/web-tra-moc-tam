import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleRow } from "@/components/cards/ArticleCard";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { Notice } from "@/components/ui/Notice";
import { Photo } from "@/components/ui/Photo";
import { getNews } from "@/lib/api/server";
import { NEWS_PER_PAGE as PER_PAGE } from "@/lib/store/params";
import { date } from "@/lib/utils/format";
import { articlePath, pagePath, PAGES, topicPath } from "@/lib/utils/urls";

export const NewsNote = () => (
  <p className="text-muted text-sm">Bài viết để tham khảo, không thay lời khuyên của bác sĩ.</p>
);

/** topic: tên mục, trống là mọi bài. Mỗi mục và mỗi trang là một địa chỉ riêng để Google đi tới được. */
export async function NewsList({ topic, page = 1 }: { topic?: string; page?: number }) {
  const { items, topics } = await getNews();
  const list = topic ? items.filter((a) => a.topic_name === topic) : items;
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  if (page > 1 && !shown.length) notFound();
  const [top, ...rest] = shown;
  const tabs = [
    { name: "Tất cả", path: PAGES.news, on: !topic },
    ...topics.map((t) => ({ name: t.name, path: topicPath(t.name), on: t.name === topic })),
  ];
  return (
    <main className="wrap flex flex-col gap-4 pt-4 pb-8 lg:gap-[26px] lg:pt-8 lg:pb-16">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3.5">
        <div>
          <Breadcrumbs
            crumbs={[
              { name: "Tin tức", path: PAGES.news },
              ...(topic ? [{ name: topic, path: topicPath(topic) }] : []),
            ]}
            hideOnPhone
          />
          <h1 className="title mt-1">{topic ? `Tin tức: ${topic}` : "Tin tức"}</h1>
        </div>
        {topics.length > 1 && (
          <nav aria-label="Mục tin tức" className="flex flex-wrap gap-2">
            {tabs.map((t) => (
              <Link
                key={t.path}
                href={t.path}
                aria-current={t.on ? "page" : undefined}
                className={`chip ${t.on ? "chip-on" : ""}`}
              >
                {t.name}
              </Link>
            ))}
          </nav>
        )}
      </div>
      {top ? (
        <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-9">
          <Link href={articlePath(top)} className="group rounded-card flex flex-col overflow-hidden bg-[#cfe3c9]">
            <span className="relative block aspect-[16/10]">
              <Photo
                src={top.image}
                alt=""
                sizes="(min-width: 1024px) 640px, 100vw"
                eager
                className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </span>
            <span className="flex flex-col gap-2.5 px-[18px] pt-4 pb-5 lg:px-7 lg:pt-[26px] lg:pb-8">
              <span className="text-green-ink font-semibold">{top.topic_name}</span>
              <h2 className="text-[23px] leading-[1.2] font-bold tracking-[-0.01em] lg:text-[36px]">{top.title}</h2>
              {top.summary && <span>{top.summary}</span>}
              <time dateTime={top.published_at} className="text-sm text-[#3c5a44]">
                {date(top.published_at)}
              </time>
            </span>
          </Link>
          <div>
            {rest.map((a) => (
              <ArticleRow key={a.id} article={a} />
            ))}
          </div>
        </div>
      ) : (
        <Notice title="Chưa có bài viết nào">Cửa hàng sẽ đăng bài ở đây. Bạn quay lại sau nhé.</Notice>
      )}
      {(page > 1 || list.length > page * PER_PAGE) && (
        <nav aria-label="Các trang" className="flex justify-center gap-3">
          {page > 1 && (
            <Link href={pagePath(topic ? topicPath(topic) : PAGES.news, page - 1)} className="btn btn-line">
              Bài mới hơn
            </Link>
          )}
          {list.length > page * PER_PAGE && (
            <Link href={pagePath(topic ? topicPath(topic) : PAGES.news, page + 1)} className="btn btn-line">
              Bài cũ hơn
            </Link>
          )}
        </nav>
      )}
      <NewsNote />
    </main>
  );
}
