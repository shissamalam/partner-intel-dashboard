import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Enterprise Strategic Partner Intelligence",
  description:
    "Tracking how NVIDIA, Google, and Anthropic shape AI transformation in critical industries.",
  openGraph: {
    title: "Enterprise Strategic Partner Intelligence",
    description:
      "Real-time partner ecosystem intelligence for critical industry AI transformation.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-navy-900 text-[#F0EDE8] antialiased">
        {children}
      </body>
    </html>
  );
}
