import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { InviteCatcher } from "@/components/layout/InviteCatcher";
import { CategoryNav } from "@/components/navigation/CategoryNav";
import { JsonLd } from "@/components/seo/JsonLd";
import { Notice } from "@/components/ui/Notice";
import { Toast } from "@/components/ui/Toast";
import { SITE, STATIC } from "@/config/site";
import { getStore } from "@/lib/api/server";
import { organization, website } from "@/lib/seo/jsonld";
import { loadMenu } from "@/lib/store/menu";
import "./globals.css";

const lexend = localFont({
  src: "../fonts/lexend.woff2",
  weight: "100 900",
  variable: "--font-lexend",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  applicationName: SITE.name,
  formatDetection: { telephone: false },
  robots: SITE.indexable ? undefined : { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#08803f" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [store, menu] = await Promise.all([getStore(), loadMenu()]);
  return (
    <html lang="vi" className={lexend.variable}>
      <body className="flex flex-col">
        {/* Web tĩnh lấy ảnh thẳng từ Google Drive, nối trước để ảnh đầu trang hiện sớm hơn */}
        {STATIC && <link rel="preconnect" href="https://drive.google.com" />}
        {STATIC && <link rel="preconnect" href="https://lh3.googleusercontent.com" />}
        <a
          href="#noi-dung"
          className="btn btn-line sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-2 focus-visible:left-2 focus-visible:z-50"
        >
          Tới nội dung chính
        </a>
        <Header menu={menu} phone={store?.phone ?? ""} />
        <CategoryNav menu={menu} />
        <div id="noi-dung" className="flex-1">
          {store ? (
            children
          ) : (
            <main className="wrap py-10">
              <h1 className="sr-only">{SITE.name}</h1>
              <Notice title="Cửa hàng đang tạm nghỉ">Bạn quay lại sau nhé. Đơn đã đặt vẫn được cửa hàng xử lý.</Notice>
            </main>
          )}
        </div>
        <Footer phone={store?.phone ?? ""} />
        <Toast />
        <InviteCatcher />
        <JsonLd data={organization(store)} />
        <JsonLd data={website()} />
      </body>
    </html>
  );
}
