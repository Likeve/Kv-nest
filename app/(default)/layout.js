import { SiteShell, siteMetadata, viewport } from "../site-shell";

export const metadata = siteMetadata;
export { viewport };

export default function DefaultLayout({ children }) {
  return <SiteShell lang="en">{children}</SiteShell>;
}
