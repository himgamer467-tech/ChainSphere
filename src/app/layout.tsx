import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "ChainSphere", description: "One Chain. Endless Possibilities." };
export const viewport: Viewport = { themeColor: "#7c3aed", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
