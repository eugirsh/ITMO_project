import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Горизонт",
  description: "Учебное мобильное приложение для оценки крупной покупки",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
