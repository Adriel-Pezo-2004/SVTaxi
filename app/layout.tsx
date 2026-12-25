import type { Metadata, Viewport } from "next"
import { Overpass, Overpass_Mono } from "next/font/google"

import { BRAND } from "@/lib/brand"
import { Providers } from "@/components/providers"
import "./globals.css"

const overpass = Overpass({
  subsets: ["latin"],
  variable: "--font-overpass",
  display: "swap",
})

const overpassMono = Overpass_Mono({
  subsets: ["latin"],
  variable: "--font-overpass-mono",
  display: "swap",
})

// El título lo pone cada pantalla con <title>, porque son componentes de cliente.
export const metadata: Metadata = {
  applicationName: BRAND.name,
  description: BRAND.description,
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#13201B",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${overpass.variable} ${overpassMono.variable}`}
    >
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
