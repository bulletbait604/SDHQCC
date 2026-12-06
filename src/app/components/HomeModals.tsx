'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '@/components/ui/button'
import { Crown, Sun, Moon, Trash2, X } from 'lucide-react'
import type { HomeLanguage } from '@/lib/home/types'

interface ModalShellProps {
  darkMode: boolean
  title: string
  onClose: () => void
  children: React.ReactNode
  maxWidth?: string
}

function ModalShell({ darkMode, title, onClose, children, maxWidth = 'max-w-md' }: ModalShellProps) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  if (!mounted) return null
  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
      <div
        className={`${darkMode ? 'bg-sdhq-dark-800 border-white/10' : 'bg-white border-sdhq-cyan-100'} ${maxWidth} w-full rounded-2xl border p-6 shadow-2xl animate-slide-up`}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className={`p-1 rounded-full hover:bg-gray-200 ${darkMode ? 'hover:bg-sdhq-dark-700 text-white' : 'text-gray-600'}`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  )
}

export function PrivacyPolicyModal({
  darkMode,
  title,
  onClose,
}: {
  darkMode: boolean
  title: string
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
      <div
        className={`${darkMode ? 'bg-sdhq-dark-800 border-white/10' : 'bg-white border-sdhq-cyan-100'} rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto border p-6 shadow-2xl animate-slide-up`}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{title}</h3>
          <button type="button" onClick={onClose} className={`p-1 rounded-full ${darkMode ? 'text-white' : 'text-gray-600'}`}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className={`space-y-4 text-base ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          <section>
            <h4 className={`font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>1. Information We Collect</h4>
            <p>
              Kick account data, content you submit to our tools, temporary video uploads for analysis, and payment
              identifiers from PayPal. Tab navigation is stored in the page URL (not tracking cookies).
            </p>
          </section>
          <section>
            <h4 className={`font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>2. Cookies</h4>
            <p>
              Essential cookies power login and OAuth. Preference cookies store language and theme. Advertising cookies
              are optional and controlled via the consent banner. See the full{' '}
              <a href="/privacy" className="text-sdhq-cyan-500 hover:underline">
                Privacy Policy
              </a>
              .
            </p>
          </section>
          <section>
            <h4 className={`font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>3. Third-Party Services</h4>
            <p>Kick, PayPal, Monetag/AdSense, Vercel Analytics, and MongoDB Atlas.</p>
          </section>
          <section>
            <h4 className={`font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>4. Your Rights</h4>
            <p>
              You may request access, correction, or deletion of your data, opt out of targeted ads, and disconnect
              linked accounts. Contact Bulletbait604@gmail.com.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}

export function TermsOfServiceModal({
  darkMode,
  title,
  onClose,
}: {
  darkMode: boolean
  title: string
  onClose: () => void
}) {
  const sections = [
    ['1. Acceptance of Terms', 'By using SDHQ you agree to these Terms and our Privacy Policy.'],
    ['2. Service', 'AI creator tools and experimental R&D features. Features may change.'],
    ['3. Accounts', 'Sign in with Kick. You are responsible for activity under your account.'],
    ['4. Payments', 'Subscriptions, coins, and lifetime passes via PayPal. Free tier includes ads.'],
    ['5. Acceptable Use', 'No abuse, bypassing security, or violating third-party platform terms.'],
    ['6. AI Disclaimer', 'Recommendations are not guaranteed.'],
    ['7. Liability', 'Service provided as-is; liability limited to the extent permitted by law.'],
    ['8. Full Terms', 'See /terms for the complete Terms of Service.'],
  ] as const

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
      <div className={`${darkMode ? 'bg-sdhq-dark-800 border-white/10' : 'bg-white border-sdhq-cyan-100'} max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-2xl border p-6 shadow-2xl animate-slide-up`}>
        <div className="flex items-center justify-between mb-6">
          <h3 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{title}</h3>
          <button type="button" onClick={onClose} className={`p-1 rounded-full ${darkMode ? 'text-white' : 'text-gray-600'}`}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className={`space-y-4 text-base ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          {sections.map(([heading, body]) => (
            <section key={heading}>
              <h4 className={`font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{heading}</h4>
              <p>{body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

export function SettingsQuickModal({
  darkMode,
  settingsTitle,
  languageLabel,
  darkModeLabel,
  lightModeLabel,
  language,
  onLanguageChange,
  onToggleDarkMode,
  onClose,
  showLifetimePass,
  lifetimeLocalPrice,
  checkoutCurrency,
  onLifetimePassCheckout,
}: {
  darkMode: boolean
  settingsTitle: string
  languageLabel: string
  darkModeLabel: string
  lightModeLabel: string
  language: HomeLanguage
  onLanguageChange: (lang: HomeLanguage) => void
  onToggleDarkMode: () => void
  onClose: () => void
  showLifetimePass: boolean
  lifetimeLocalPrice: number
  checkoutCurrency: string
  onLifetimePassCheckout: () => void
}) {
  return (
    <ModalShell darkMode={darkMode} title={settingsTitle} onClose={onClose}>
      <div className="space-y-4">
        <div className={`p-4 rounded-lg border ${darkMode ? 'bg-sdhq-dark-700 border-sdhq-dark-600' : 'bg-white border-gray-200'}`}>
          <div className="flex items-center justify-between">
            <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>{languageLabel}</span>
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as HomeLanguage)}
              className={`px-3 py-1 rounded border ${darkMode ? 'bg-sdhq-dark-800 border-sdhq-dark-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}
            >
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
              <option value="de">Deutsch</option>
            </select>
          </div>
        </div>
        <div className={`p-4 rounded-lg border ${darkMode ? 'bg-sdhq-dark-700 border-sdhq-dark-600' : 'bg-white border-gray-200'}`}>
          <div className="flex items-center justify-between">
            <span className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>{darkMode ? darkModeLabel : lightModeLabel}</span>
            <Button variant="outline" size="sm" onClick={onToggleDarkMode} className={darkMode ? 'border-sdhq-dark-600 text-white' : ''}>
              {darkMode ? <Sun className="w-4 h-4 mr-1" /> : <Moon className="w-4 h-4 mr-1" />}
              {darkMode ? lightModeLabel : darkModeLabel}
            </Button>
          </div>
        </div>
        {showLifetimePass && (
          <div className={`p-4 rounded-lg border ${darkMode ? 'bg-sdhq-dark-700 border-sdhq-dark-600' : 'bg-white border-gray-200'}`}>
            <h4 className={`font-semibold mb-3 flex items-center ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              <Crown className="w-4 h-4 mr-2 text-sdhq-cyan-500" />
              Lifetime Pass
            </h4>
            <p className={`text-sm mb-3 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              One-time payment of {lifetimeLocalPrice.toLocaleString(undefined, { style: 'currency', currency: checkoutCurrency })}
              {checkoutCurrency !== 'CAD' ? ' (base $89.99 CAD)' : ''}.
            </p>
            <Button onClick={onLifetimePassCheckout} className="w-full bg-gradient-to-r from-sdhq-cyan-500 to-sdhq-green-500 text-black">
              <Crown className="w-4 h-4 mr-2" />
              Get Lifetime Pass
            </Button>
          </div>
        )}
      </div>
    </ModalShell>
  )
}

export function ClearActivityLogModal({
  darkMode,
  onConfirm,
  onCancel,
}: {
  darkMode: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <ModalShell darkMode={darkMode} title="Clear Activity Log?" onClose={onCancel} maxWidth="max-w-sm">
      <p className={`text-base mb-6 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
        Are you sure you want to clear all activity log entries? This action cannot be undone.
      </p>
      <div className="flex space-x-2">
        <Button variant="destructive" onClick={onConfirm} className="flex-1">
          <Trash2 className="w-4 h-4 mr-2" />
          Yes, Clear
        </Button>
        <Button variant="outline" onClick={onCancel} className={darkMode ? 'border-sdhq-dark-600 text-white' : ''}>
          Cancel
        </Button>
      </div>
    </ModalShell>
  )
}

export function VerificationWaitModal({ darkMode }: { darkMode: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className={`${darkMode ? 'bg-sdhq-dark-800 border-white/10' : 'bg-white'} w-full max-w-sm rounded-2xl border p-8 text-center shadow-2xl`}>
        <div className="sdhq-loading-ring mx-auto mb-4" />
        <h3 className={`text-xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Please Wait...</h3>
        <p className={`text-base mb-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          Verifying your payment and activating your account. This may take up to 2 minutes.
        </p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Refresh Page
        </Button>
      </div>
    </div>
  )
}
