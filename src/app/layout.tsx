import "@fontsource/cinzel/400.css";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Weiscoast | Tabletop Gaming",
  description: "A private tabletop gaming community.",
  robots: {
    index: false,
    follow: false,
  },
  icons: {
    icon: "/branding/guild-mark.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
