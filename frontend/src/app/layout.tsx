import type { Metadata } from 'next'
import './globals.css'
import { Toaster } from 'react-hot-toast'

export const metadata: Metadata = {
  title: 'VINCheck.az — Avtomobil VIN Yoxlama',
  description: 'Avtomobilinizin VIN kodunu yoxlayın, detallı PDF hesabat əldə edin. Sürətli, etibarlı, peşəkar.',
  keywords: 'VIN yoxlama, avtomobil tarixi, VIN kod, avtomobil yoxlama Azərbaycan',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="az">
      <body className="noise">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a1a1f',
              color: '#e2e8f0',
              border: '1px solid #2e2e37',
              fontFamily: 'DM Sans, sans-serif',
              fontSize: '14px',
            },
            success: {
              iconTheme: { primary: '#fbbf24', secondary: '#0a0a0b' },
            },
            error: {
              iconTheme: { primary: '#ef4444', secondary: '#0a0a0b' },
            },
          }}
        />
      </body>
    </html>
  )
}
