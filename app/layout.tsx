import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CheckIt — 스니커즈 정가품 참고 분석',
  description: 'AI가 스니커즈 사진을 분석해 가품 의심 정황을 찾아드립니다. 법적 효력이 있는 감정이 아닌 참고용 서비스입니다.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className="h-full">
      <body className="min-h-full flex flex-col bg-gray-50">{children}</body>
    </html>
  );
}
