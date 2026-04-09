import type { Metadata, Viewport } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from '@/components/theme-provider'
import './globals.css'

const inter = Inter({ 
  subsets: ["latin"],
  variable: '--font-inter'
});

const playfair = Playfair_Display({ 
  subsets: ["latin"],
  variable: '--font-playfair'
});

export const metadata: Metadata = {
  title: 'Unique Point | প্রিমিয়াম ডেনিম জিন্স বাংলাদেশ',
  description: 'আধুনিক পুরুষদের জন্য প্রিমিয়াম স্ট্রেচ ডেনিম জিন্স। রপ্তানি মান, আরামদায়ক, স্টাইলিশ এবং দীর্ঘস্থায়ী। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।',
  keywords: ['denim jeans', 'mens jeans', 'bangladesh', 'premium jeans', 'stretch denim', 'unique point', 'জিন্স', 'ডেনিম'],
  openGraph: {
    title: 'Unique Point | প্রিমিয়াম ডেনিম জিন্স',
    description: 'বাংলাদেশে আধুনিক পুরুষদের জন্য প্রিমিয়াম স্ট্রেচ ডেনিম জিন্স',
    type: 'website',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0a0a14' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a14' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <body className={`${inter.variable} ${playfair.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
