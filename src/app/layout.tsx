import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Speech Recognition",
  description: "Text generated from speech, using Hugging Face Transformers",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
