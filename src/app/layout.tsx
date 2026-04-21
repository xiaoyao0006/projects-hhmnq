import type { Metadata } from 'next';
import { Inspector } from 'react-dev-inspector';
import './globals.css';
import { GameProvider } from '@/hooks/use-game';
import { GameRouter } from '@/components/game-router';

export const metadata: Metadata = {
  title: {
    default: '哄哄模拟器',
    template: '%s | 哄哄模拟器',
  },
  description:
    '情侣吵架后不知道怎么哄？来试试哄哄模拟器！通过10轮对话，把TA的好感度哄到80以上吧！',
  keywords: [
    '哄哄模拟器',
    '情侣吵架',
    '和好',
    '好感度',
    '恋爱游戏',
    '模拟器',
  ],
  authors: [{ name: 'Coze Code Team', url: 'https://code.coze.cn' }],
  generator: 'Coze Code',
  openGraph: {
    title: '哄哄模拟器',
    description:
      '情侣吵架后不知道怎么哄？来试试哄哄模拟器！通过10轮对话，把TA的好感度哄到80以上吧！',
    url: process.env.COZE_PROJECT_DOMAIN_DEFAULT,
    siteName: '哄哄模拟器',
    locale: 'zh_CN',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.COZE_PROJECT_ENV === 'DEV';

  return (
    <html lang="zh-CN">
      <body className={`antialiased`}>
        <GameProvider>
          {isDev && <Inspector />}
          <GameRouter>{children}</GameRouter>
        </GameProvider>
      </body>
    </html>
  );
}
