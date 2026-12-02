'use client'

import Link from 'next/link'

interface Props {
  onAccept: () => void
  onDecline: () => void
  darkMode?: boolean
}

export default function CookieConsentBanner({ onAccept, onDecline, darkMode = true }: Props) {
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-50 border-t p-3 shadow-2xl backdrop-blur-xl sm:inset-x-auto sm:bottom-6 sm:left-6 sm:right-6 sm:rounded-2xl sm:border sm:p-4 ${
        darkMode ? 'border-white/10 bg-sdhq-dark-900/95' : 'border-sdhq-cyan-200 bg-white/95'
      }`}
    >
      <div className="mx-auto flex max-w-7xl flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div className={`text-sm leading-snug ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          <p>
            <span className="font-semibold">We use cookies</span> for sign-in and, if you accept, personalized ads.{' '}
            <Link href="/privacy" className="inline-flex min-h-11 items-center text-sdhq-cyan-500 underline sm:min-h-0">
              Privacy Policy
            </Link>{' '}
            and{' '}
            <Link href="/terms" className="inline-flex min-h-11 items-center text-sdhq-cyan-500 underline sm:min-h-0">
              Terms of Service
            </Link>
            .
          </p>
          <p className={`mt-1 hidden text-xs sm:block ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            Essential cookies are always used for login. Advertising cookies are optional—Decline to limit ad
            personalization. Subscribers may enjoy an ad-reduced experience.
          </p>
        </div>
        <div className="flex shrink-0 gap-2 sm:gap-3">
          <button
            onClick={onDecline}
            className={`min-h-11 flex-1 rounded-lg px-4 text-sm font-medium sm:flex-none sm:py-2 ${
              darkMode ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'
            }`}
          >
            Decline
          </button>
          <button
            onClick={onAccept}
            className="min-h-11 flex-1 rounded-lg bg-gradient-to-r from-sdhq-cyan-500 to-sdhq-green-500 px-6 text-sm font-semibold text-black sm:flex-none sm:py-2"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  )
}
