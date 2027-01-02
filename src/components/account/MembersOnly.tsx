"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Loading, Notice } from "@/components/ui/Notice";
import { messageOf } from "@/lib/api/error";
import { session } from "@/lib/store/session";
import { useReady } from "@/lib/store/stored";
import { PAGES } from "@/lib/utils/urls";

/** Phần cần đăng nhập. Chưa đăng nhập thì mời đăng nhập, xong quay lại đúng trang. */
export function MembersOnly({
  title,
  why,
  children,
  extra,
}: {
  title?: string;
  why: string;
  children: ReactNode;
  extra?: ReactNode;
}) {
  const ready = useReady();
  const me = session.use();
  const path = usePathname();
  if (!ready) return <Loading />;
  if (me) return children;
  return (
    <>
      {title && <h1 className="title lg:text-[40px]">{title}</h1>}
      <Notice
        title="Bạn chưa đăng nhập"
        action={
          <>
            <Link href={`${PAGES.login}?ve=${path}`} className="btn btn-main">
              Đăng nhập
            </Link>
            {extra}
          </>
        }
      >
        {why}
      </Notice>
    </>
  );
}

export const LoadError = ({ error, reload }: { error: unknown; reload: () => void }) => (
  <Notice
    title="Chưa tải được"
    action={
      <button type="button" onClick={reload} className="btn btn-main">
        Tải lại
      </button>
    }
  >
    {messageOf(error)}
  </Notice>
);
