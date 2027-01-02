import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { NoticeBar } from "@/components/layout/NoticeBar";
import { SiteProvider } from "@/components/layout/SiteProvider";
import { InviteCatcher } from "@/components/layout/InviteCatcher";
import { CategoryNav } from "@/components/navigation/CategoryNav";
import { JsonLd } from "@/components/seo/JsonLd";
import { Notice } from "@/components/ui/Notice";
import { Toast } from "@/components/ui/Toast";
import { policies } from "@/config/policies";
import { SITE, STATIC } from "@/config/site";
import { getSite, getStore } from "@/lib/api/server";
import { organization, website } from "@/lib/seo/jsonld";
import { homeTitle } from "@/lib/store/site";
import imageLoader from "@/lib/utils/image-loader";
import { loadMenu } from "@/lib/store/menu";
import "./globals.css";

const lexend = localFont({
  src: "../fonts/lexend.woff2",
  weight: "100 900",
  variable: "--font-lexend",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  const icon = site.icon && (STATIC ? imageLoader({ src: site.icon, width: 192 }) : site.icon);
  return {
    metadataBase: new URL(SITE.url),
    title: { default: homeTitle(site), template: `%s | ${site.name.replaceAll("%s", "")}` },
    applicationName: site.name,
    formatDetection: { telephone: false },
    robots: SITE.indexable ? undefined : { index: false, follow: false },
    icons: icon
      ? { icon, apple: icon }
      : {
          icon: [
            { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
            { url: "/hinh/bieu-tuong.png", sizes: "192x192", type: "image/png" },
          ],
          apple: { url: "/hinh/bieu-tuong-apple.png", sizes: "180x180" },
        },
  };
}
export const generateViewport = async (): Promise<Viewport> => ({ themeColor: (await getSite()).color });

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [store, site, menu] = await Promise.all([getStore(), getSite(), loadMenu()]);
  return (
    <html lang="vi" className={lexend.variable}>
      <body className="flex flex-col">
        <a
          href="#noi-dung"
          className="btn btn-line sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-2 focus-visible:left-2 focus-visible:z-50"
        >
          Tới nội dung chính
        </a>
        <SiteProvider site={site}>
          <NoticeBar />
          <Header menu={menu} />
          <CategoryNav menu={menu} />
          <div id="noi-dung" className="flex-1">
            {store ? (
              children
            ) : (
              <main className="wrap py-10">
                <h1 className="sr-only">{site.name}</h1>
                <Notice title="Cửa hàng đang tạm nghỉ">
                  Bạn quay lại sau nhé. Đơn đã đặt vẫn được cửa hàng xử lý.
                </Notice>
              </main>
            )}
          </div>
          <Footer policies={policies().map(({ id, short }) => ({ id, short }))} />
        </SiteProvider>
        <Toast />
        <InviteCatcher />
        <JsonLd data={organization(site)} />
        <JsonLd data={website(site)} />
      </body>
    </html>
  );
}
