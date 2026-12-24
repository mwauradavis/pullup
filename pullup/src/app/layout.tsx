import type { Metadata, Viewport } from 'next'
import { Inter, Space_Grotesk } from 'next/font/google'
import ServiceWorker from '@/components/ui/ServiceWorker'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const space = Space_Grotesk({ subsets: ['latin'], variable: '--font-space' })

export const metadata: Metadata = {
  title: 'Pull Up',
  description: 'See what is happening near you',
  manifest: '/manifest.json',
}
export const viewport: Viewport = { themeColor: '#0B0B0F', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${space.variable}`}>
      <body className="font-sans antialiased">
        <div className="mx-auto min-h-dvh max-w-md px-4">{children}</div>
        <ServiceWorker />
      </body>
    </html>
  )
}
