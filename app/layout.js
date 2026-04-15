import { Inter, Sora } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
});

export const metadata = {
  title: "AI-Enabled Solar Tracking & MPPT Dashboard",
  description:
    "Modern responsive dashboard for ESP32 solar tracking, MPPT optimization, and predictive energy analytics.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${sora.variable} font-body antialiased`}>
        {children}
      </body>
    </html>
  );
}
