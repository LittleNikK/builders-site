import type { Metadata, Viewport } from "next";
import { Archivo, Source_Code_Pro, Syne } from "next/font/google";
import "./globals.css";
import "./site.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const sourceCodePro = Source_Code_Pro({
  variable: "--font-source-code",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "MST Startup Builder — from idea to Pioneer",
  description:
    "A seven-checkpoint program that takes you from your first wallet to a scaled, certified Pioneer startup.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#03060a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${syne.variable} ${sourceCodePro.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
