import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { policies, UPDATED } from "@/config/policies";
import { SITE } from "@/config/site";
import { getStore } from "@/lib/api/server";
import { pageMeta } from "@/lib/seo/metadata";

export const revalidate = 60;
export const dynamicParams = false;
export const generateStaticParams = () => policies().map(({ id }) => ({ id }));
type Props = { params: Promise<{ id: string }> };

async function load(params: Props["params"]) {
  const { id } = await params;
  const all = policies((await getStore())?.phone);
  return { all, policy: all.find((p) => p.id === id) ?? notFound() };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { policy: p } = await load(params);
  return pageMeta({
    title: `Chính sách ${p.name.charAt(0).toLowerCase()}${p.name.slice(1)}`,
    description: `${p.about}. Chính sách của ${SITE.name}, cập nhật ngày ${UPDATED}.`,
    path: `/chinh-sach/${p.id}`,
  });
}

export default async function PolicyPage({ params }: Props) {
  const { all, policy } = await load(params);
  return (
    <main className="wrap flex flex-col gap-4 pt-4 pb-8 lg:gap-[22px] lg:pt-7 lg:pb-16">
      <Breadcrumbs crumbs={[{ name: policy.name, path: `/chinh-sach/${policy.id}` }]} />
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-7">
        <nav
          aria-label="Chính sách"
          className="lg:rounded-card flex gap-2 overflow-x-auto lg:w-[270px] lg:flex-none lg:flex-col lg:gap-1 lg:bg-white lg:p-3"
        >
          {all.map((p) => (
            <Link
              key={p.id}
              href={`/chinh-sach/${p.id}`}
              aria-current={p === policy ? "page" : undefined}
              className={`chip lg:min-h-[50px] lg:bg-transparent lg:px-3.5 ${p === policy ? "chip-on lg:bg-green-soft lg:text-green-ink lg:font-semibold" : ""}`}
            >
              {p.short}
            </Link>
          ))}
        </nav>
        <article className="card flex min-w-0 flex-1 flex-col gap-5">
          <h1 className="text-[28px] leading-[1.2] font-bold lg:text-[34px]">{policy.name}</h1>
          <p className="text-muted text-sm">Cập nhật ngày {UPDATED}</p>
          {policy.sections.map((s) => (
            <section key={s.title} className="flex max-w-[75ch] flex-col gap-2">
              <h2 className="card-title">{s.title}</h2>
              <ul className="marker:text-green flex list-disc flex-col gap-2 pl-5">
                {s.items.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </section>
          ))}
        </article>
      </div>
    </main>
  );
}
