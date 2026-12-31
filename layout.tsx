import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mộng Thư Các | Thế giới truyện của bạn",
  description: "Không gian đọc truyện và lưu giữ những câu chuyện yêu thích."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi"><body>{children}</body></html>;
}
