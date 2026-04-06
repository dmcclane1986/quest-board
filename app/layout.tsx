import type { Metadata } from 'next'
import { MedievalSharp, Crimson_Text } from 'next/font/google'
import './globals.css'

const medievalSharp = MedievalSharp({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-medieval-sharp',
  display: 'swap',
})

const crimsonText = Crimson_Text({
  weight: ['400', '600'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-crimson',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'House of Lore & Bounties',
  description: 'A Cozy RPG Family Dashboard',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${medievalSharp.variable} ${crimsonText.variable} h-full`}>
      <body className="min-h-full antialiased">{children}</body>
    </html>
  )
}
