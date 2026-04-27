import "./globals.css";

export const metadata = {
  title: "AI-Enabled Solar Tracking & MPPT Dashboard",
  description:
    "Modern responsive dashboard for ESP32 solar tracking, MPPT optimization, and predictive energy analytics.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-body antialiased">
        {children}
      </body>
    </html>
  );
}
