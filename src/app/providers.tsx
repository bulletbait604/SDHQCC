'use client'

import { useEffect } from 'react'
import { useCookieConsent } from '@/hooks/useCookieConsent'
import CookieConsentBanner from './components/CookieConsentBanner'

interface Props {
  children: React.ReactNode
}

export default function Providers({ children }: Props) {
  const { hasConsent, showBanner, acceptCookies, declineCookies } = useCookieConsent()

  useEffect(() => {
    document.documentElement.classList.toggle('cookie-banner-open', showBanner)
    return () => document.documentElement.classList.remove('cookie-banner-open')
  }, [showBanner])

  return (
    <>
      {children}

      {/* Cookie Consent Banner */}
      {showBanner && (
        <CookieConsentBanner
          onAccept={acceptCookies}
          onDecline={declineCookies}
          darkMode={true}
        />
      )}
    </>
  )
}
