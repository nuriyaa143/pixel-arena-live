import type { Metadata } from "next";
import "./styles.css";

export const metadata: Metadata = {
  title: "Pixel Arena — Oyun burada başlayır",
  description: "PC, PlayStation və VR oyun zonalarını kəşf et. Yerini seç və rezervasiya et.",
  icons: { icon: "/mark.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="az"><body>{children}</body></html>;
}
