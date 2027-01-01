import Link from "next/link";
import { breadcrumbs, type Crumb } from "@/lib/seo/jsonld";
import { JsonLd } from "./JsonLd";

/** Đường dẫn từ trang chủ tới trang đang xem. crumbs không gồm trang chủ, phần tử cuối là trang đang xem. */
export function Breadcrumbs({ crumbs, hideOnPhone }: { crumbs: Crumb[]; hideOnPhone?: boolean }) {
  const all = [{ name: "Trang chủ", path: "/" }, ...crumbs];
  return (
    <nav aria-label="Đường dẫn" className={`text-muted text-sm ${hideOnPhone ? "max-lg:sr-only" : ""}`}>
      <ol className="flex flex-wrap">
        {all.map((c, i) => (
          <li key={c.path}>
            {i < all.length - 1 ? (
              <>
                <Link href={c.path} className="hover:text-ink underline underline-offset-2">
                  {c.name}
                </Link>
                <span aria-hidden className="mx-1.5">
                  /
                </span>
              </>
            ) : (
              <span aria-current="page">{c.name}</span>
            )}
          </li>
        ))}
      </ol>
      <JsonLd data={breadcrumbs(all)} />
    </nav>
  );
}
