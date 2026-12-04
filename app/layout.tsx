import "./globals.css"
import type { Metadata } from "next"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ConditionalLayout } from "@/components/conditional-layout"
import { siteCopy } from "@/lib/site"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"

export const metadata: Metadata = {
  title: siteCopy.title,
  description: siteCopy.description,
  icons: {
    icon: "/profile-nibru.jpg?v=2",
    shortcut: "/profile-nibru.jpg?v=2",
    apple: "/profile-nibru.jpg?v=2",

  },
  openGraph: {
    title: siteCopy.title,
    description: siteCopy.description,
    images: [{ url: "/profile-nibru.jpg?v=2", width: 1200, height: 630 }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteCopy.title,
    description: siteCopy.description,
    images: ["/profile-nibru.jpg?v=2"],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <body className="space-bg font-sans text-white antialiased" suppressHydrationWarning>
        <div aria-hidden="true" className="starfield pointer-events-none fixed inset-0 -z-10" />
        <ConditionalLayout>
          {children}
        </ConditionalLayout>
      </body>
    </html>
  )
}
