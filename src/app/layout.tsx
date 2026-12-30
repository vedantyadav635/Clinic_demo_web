import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./globals.css";
import "./departments.css";
import Shell from "@/components/layout";
import { site } from "@/config/site-config";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        style={{ "--t": site.primary, "--n": site.navy } as React.CSSProperties}
      >
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
