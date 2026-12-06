import { SiteChrome } from "@/components/layout/site-chrome";

/** Every shop page: header, announcement and footer around the page. */
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SiteChrome>{children}</SiteChrome>;
}
