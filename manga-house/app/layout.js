import './globals.css';

export const metadata = {
  title: 'Manga House — อ่านมังงะออนไลน์ฟรี',
  description: 'อ่านมังงะออนไลน์ฟรี อัปเดตตอนใหม่จาก Manga House',
};

export default function RootLayout({ children }) {
  return <html lang="th"><body>{children}</body></html>;
}
