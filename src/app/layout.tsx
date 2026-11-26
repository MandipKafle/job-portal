import type { Metadata } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "HireWave — Technical roles at teams that care",
  description:
    "A focused job board for engineers, designers, and data people. Browse approved roles, track applications, and talk directly with hiring teams.",
};

const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem("hw_theme");
    var root = document.documentElement;
    if (stored === "dark") {
      root.classList.add("theme-dark");
      root.setAttribute("data-theme", "dark");
    } else {
      root.classList.add("theme-light");
      root.setAttribute("data-theme", "light");
    }
  } catch (error) {
    document.documentElement.classList.add("theme-light");
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${newsreader.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        <meta name="theme-color" content="#f7f3ec" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full bg-background font-sans text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
