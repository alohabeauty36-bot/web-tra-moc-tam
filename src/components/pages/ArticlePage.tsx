import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleRow } from "@/components/cards/ArticleCard";
import { NewsNote } from "@/components/sections/NewsList";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Blocks } from "@/components/ui/Blocks";
import { Photo } from "@/components/ui/Photo";
import { getArticle, getNews, getSite } from "@/lib/api/server";
import { article as articleLd } from "@/lib/seo/jsonld";
import { pageMeta } from "@/lib/seo/metadata";
import { date } from "@/lib/utils/format";
import { articlePath, PAGES, topicPath } from "@/lib/utils/urls";

const load = async (id: number) => (await getArticle(id)) ?? notFound();

export async function articleMeta(id: number): Promise<Metadata> {
  const a = await load(id);
  const text = a.summary || a.blocks.flatMap((b) => (b.type === "text" ? b.text : []))[0] || a.title;
  return pageMeta({
    title: a.title,
    description: text,
    path: articlePath(a),
    image: a.image,
    article: { published: a.published_at, modified: a.updated_at },
  });
}

export async function ArticlePage({ id }: { id: number }) {
  const a = await load(id);
  const news = await getNews().catch(() => ({ items: [] }));
  const others = news.items.filter((o) => o.id !== a.id);
  const related = [...others.filter((o) => o.topic === a.topic), ...others.filter((o) => o.topic !== a.topic)].slice(
    0,
    3,
  );
  return (
    <main className="wrap flex flex-col gap-4 pt-4 pb-8 lg:gap-[26px] lg:pt-8 lg:pb-16">
      <Breadcrumbs
        crumbs={[
          { name: "Tin tức", path: PAGES.news },
          { name: a.topic_name, path: topicPath(a.topic_name) },
          { name: a.title, path: articlePath(a) },
        ]}
      />
      <div className="mx-auto flex w-full max-w-[808px] flex-col gap-5">
        <article className="card flex flex-col gap-4 md:text-[17px] md:leading-[29px]">
          <p className="text-green-ink font-semibold">{a.topic_name}</p>
          <h1 className="text-[28px] leading-[1.2] font-bold tracking-[-0.01em] md:text-[40px]">{a.title}</h1>
          <time dateTime={a.published_at} className="text-muted text-sm">
            Đăng ngày {date(a.published_at)}
          </time>
          {a.image && (
            <div className="bg-photo rounded-card relative aspect-[16/10] overflow-hidden">
              <Photo src={a.image} alt={a.title} sizes="(min-width: 800px) 760px, 100vw" eager />
            </div>
          )}
          {a.summary && <p className="font-medium">{a.summary}</p>}
          <Blocks blocks={a.blocks} title={a.title} />
          {a.source && (
            <p className="text-muted border-line border-t pt-4 text-sm whitespace-pre-line">
              Nguồn tham khảo: {a.source}
            </p>
          )}
          <NewsNote />
        </article>
        {related.length > 0 && (
          <section aria-labelledby="bai-khac">
            <h2 id="bai-khac" className="heading mb-3">
              Bài khác
            </h2>
            {related.map((o) => (
              <ArticleRow key={o.id} article={o} />
            ))}
          </section>
        )}
      </div>
      <JsonLd data={articleLd(a, await getSite())} />
    </main>
  );
}
