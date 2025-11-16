export const metadata = {
  title: 'تبدیل عکس به ویدیو',
  description: 'عکس خود را به ویدیو تبدیل کنید',
}

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl">
      <body style={{ margin: 0, fontFamily: 'Tahoma, Arial, sans-serif' }}>{children}</body>
    </html>
  )
}
