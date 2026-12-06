'use client'

import Image from 'next/image'
import { Button } from '@/components/ui/button'
import {
  User,
  LogOut,
  Settings,
  Shield,
  Coins,
  Crown,
  Moon,
  Sun,
  Heart,
  Plus,
} from 'lucide-react'
import type { HomeLanguage, KickUser } from '@/lib/home/types'
import { ROLE_CONFIG, type Role } from '@/lib/home/roles'
import { OWNER_VIEW_AS_OPTIONS, type OwnerViewAs } from '@/lib/home/ownerViewAs'

export interface HomeHeaderProps {
  headerClasses: string
  darkMode: boolean
  user: KickUser | null
  userRole: Role
  showViewAsSwitcher?: boolean
  viewAs?: OwnerViewAs
  onViewAsChange?: (viewAs: OwnerViewAs) => void
  balance: number
  language: HomeLanguage
  verifySubscriptionLabel: string
  settingsLabel: string
  logoutLabel: string
  loginLabel: string
  onLanguageChange: (lang: HomeLanguage) => void
  onToggleDarkMode: () => void
  onOpenCoinPurchase: () => void
  onVerifySubscription: () => void
  onDonate: () => void
  onOpenSettings: () => void
  onLogout: () => void
  onLogin: () => void
  twitchLoginLabel?: string
  onTwitchLogin?: () => void
}

export default function HomeHeader({
  headerClasses,
  darkMode,
  user,
  userRole,
  showViewAsSwitcher = false,
  viewAs = 'owner',
  onViewAsChange,
  balance,
  language,
  verifySubscriptionLabel,
  settingsLabel,
  logoutLabel,
  loginLabel,
  onLanguageChange,
  onToggleDarkMode,
  onOpenCoinPurchase,
  onVerifySubscription,
  onDonate,
  onOpenSettings,
  onLogout,
  onLogin,
  twitchLoginLabel,
  onTwitchLogin,
}: HomeHeaderProps) {
  return (
    <header className={`${headerClasses} max-sm:z-20`}>
      <div className="container mx-auto px-3 py-2.5 sm:px-4 sm:py-3">
        <div className="flex flex-col gap-3 sm:grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center sm:gap-x-3 sm:gap-y-2">
          <div className="order-2 flex min-w-0 items-center sm:order-none sm:justify-self-start">
            {user ? (
              <div className="flex items-start gap-3">
                {user.profile_image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.profile_image_url}
                    alt=""
                    width={48}
                    height={48}
                    referrerPolicy="no-referrer"
                  className={`w-12 h-12 shrink-0 rounded-full border-2 object-cover transition-transform duration-300 hover:scale-105 ${darkMode ? 'border-sdhq-cyan-400' : 'border-sdhq-cyan-300'}`}
                  />
                ) : (
                  <div className="w-12 h-12 shrink-0 rounded-full bg-gradient-to-r from-sdhq-cyan-400 to-sdhq-green-400 flex items-center justify-center">
                    <User className="w-6 h-6 text-black" />
                  </div>
                )}
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <p
                      className={`font-semibold text-[110%] leading-snug ${darkMode ? 'text-white' : 'text-gray-800'}`}
                    >
                      {user.display_name}
                    </p>
                    {userRole === 'free' ? (
                      <div className="flex flex-col items-start gap-0.5">
                        <span
                          className={`text-[10px] leading-none opacity-60 ${
                            darkMode ? 'text-gray-400' : 'text-gray-500'
                          }`}
                        >
                          10 coins free/24hr
                        </span>
                        <button
                          type="button"
                          onClick={onOpenCoinPurchase}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium border transition-all ${
                            darkMode
                              ? 'bg-yellow-500/15 border-yellow-500/40 text-yellow-300 hover:bg-yellow-500/25'
                              : 'bg-yellow-50 border-yellow-300 text-yellow-700 hover:bg-yellow-100'
                          }`}
                          title="Role and coin balance"
                        >
                          <span className="text-lg leading-none">
                            {ROLE_CONFIG[userRole]?.badge ?? '❓'}
                          </span>
                          <span className="leading-none">{ROLE_CONFIG[userRole]?.label ?? userRole}</span>
                          <span className="opacity-70">•</span>
                          <Coins className="w-4 h-4 shrink-0" />
                          <span>{balance} coins</span>
                          <Plus className="w-3.5 h-3.5 shrink-0" />
                        </button>
                      </div>
                    ) : (
                      <span
                        className={`inline-flex max-w-full items-center gap-1.5 whitespace-normal rounded-full border px-3 py-1 text-sm font-medium ${
                          darkMode
                            ? 'bg-sdhq-dark-700/60 border-sdhq-cyan-500/30 text-sdhq-cyan-300'
                            : 'bg-cyan-50 border-sdhq-cyan-200 text-sdhq-cyan-700'
                        }`}
                        title={`Role: ${ROLE_CONFIG[userRole]?.label ?? userRole}`}
                      >
                        <span className="text-lg leading-none">{ROLE_CONFIG[userRole]?.badge ?? '❓'}</span>
                        <span className="leading-none">{ROLE_CONFIG[userRole]?.label ?? userRole}</span>
                      </span>
                    )}
                  </div>
                  {userRole === 'free' ? (
                    <div className="flex flex-wrap items-center gap-2 sm:origin-left sm:scale-[0.95]">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={onVerifySubscription}
                        className={`max-w-[min(100vw-8rem,18rem)] whitespace-normal text-center leading-snug sm:max-w-none sm:whitespace-nowrap ${darkMode ? 'border-white/15 text-white hover:bg-white/10' : ''}`}
                      >
                        <Shield className="w-4 h-4 mr-1 shrink-0" />
                        {verifySubscriptionLabel}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onDonate}
                        className={darkMode ? 'border-white/15 text-white hover:bg-white/10' : ''}
                      >
                        <Heart className="w-4 h-4 mr-1 shrink-0" />
                        Donate
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2 sm:origin-left sm:scale-[0.95]">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onDonate}
                        className={`max-sm:min-h-11 ${darkMode ? 'border-white/15 text-white hover:bg-white/10' : ''}`}
                      >
                        <Heart className="w-4 h-4 mr-1 shrink-0" />
                        Donate
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div />
            )}
          </div>

          <div className="order-1 flex min-w-0 flex-col items-center justify-center px-1 text-center sm:order-none sm:justify-self-center">
            {user && (
              <div className="group flex max-w-full flex-col items-center gap-1 sm:max-w-[min(100vw-2rem,28rem)] sm:gap-1.5">
                <div
                  className={`relative overflow-hidden rounded-2xl bg-black shadow-lg transition-all duration-300 group-hover:scale-105 ${
                    darkMode ? 'shadow-sdhq-cyan-500/25' : 'shadow-cyan-500/25 ring-1 ring-black/10'
                  }`}
                >
                  <Image
                    src="/sdhq-header-logo.png"
                    alt="Stream Dreams logo"
                    width={240}
                    height={161}
                    priority
                    className="h-12 w-16 object-contain p-1 sm:h-[5.5rem] sm:w-[8.2rem]"
                  />
                </div>
                <span className="bg-gradient-to-r from-sdhq-cyan-500 to-sdhq-green-500 bg-clip-text text-base font-bold leading-tight text-transparent transition-all duration-300 sm:text-2xl">
                  Stream Dreams Creator Corner
                </span>
              </div>
            )}
          </div>

          <div className="order-3 flex w-full min-w-0 flex-wrap items-center justify-start gap-2 sm:order-none sm:w-auto sm:justify-end sm:justify-self-end sm:gap-x-3">
            <Button
              variant="outline"
              size="sm"
              onClick={onToggleDarkMode}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className={`max-sm:min-h-11 max-sm:min-w-11 ${darkMode ? 'border-white/15 text-white hover:bg-white/10' : ''}`}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as HomeLanguage)}
              className={`min-h-11 rounded-xl border px-3 py-1.5 text-base transition-all sm:min-h-0 ${
                darkMode
                  ? 'bg-sdhq-dark-800/80 border-white/15 text-white hover:border-sdhq-cyan-400'
                  : 'bg-white border-sdhq-cyan-200 text-gray-900 hover:border-sdhq-cyan-400'
              }`}
            >
              <option value="en">EN</option>
              <option value="es">ES</option>
              <option value="fr">FR</option>
              <option value="de">DE</option>
            </select>
            {showViewAsSwitcher && onViewAsChange ? (
              <label className="flex min-w-0 max-sm:w-full items-center gap-1.5">
                <span
                  className={`hidden text-xs font-semibold uppercase tracking-wide sm:inline ${
                    darkMode ? 'text-sdhq-cyan-300' : 'text-sdhq-cyan-700'
                  }`}
                >
                  View as
                </span>
                <select
                  value={viewAs}
                  onChange={(e) => onViewAsChange(e.target.value as OwnerViewAs)}
                  title="Preview the site as a regular user or subscriber. Tools still run as owner."
                  className={`w-full max-w-full rounded-xl border px-3 py-1.5 text-base transition-all sm:w-auto sm:max-w-[9.5rem] ${
                    darkMode
                      ? 'bg-sdhq-dark-800/80 border-white/15 text-white hover:border-sdhq-cyan-400'
                      : 'bg-white border-sdhq-cyan-200 text-gray-900 hover:border-sdhq-cyan-400'
                  }`}
                >
                  {OWNER_VIEW_AS_OPTIONS.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            {user ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onOpenSettings}
                  className={`max-sm:min-h-11 ${darkMode ? 'border-white/15 text-white hover:bg-white/10' : ''}`}
                >
                  <Settings className="w-4 h-4 mr-1" />
                  {settingsLabel}
                </Button>
                <Button variant="destructive" size="sm" onClick={onLogout} title={logoutLabel} className="max-sm:min-h-11">
                  <LogOut className="w-4 h-4 mr-1" />
                  {logoutLabel}
                </Button>
              </>
            ) : (
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                <Button onClick={onLogin} className="sdhq-button w-full justify-center sm:w-auto">
                  {loginLabel}
                </Button>
                {twitchLoginLabel && onTwitchLogin ? (
                  <Button type="button" variant="outline" size="sm" onClick={onTwitchLogin}>
                    {twitchLoginLabel}
                  </Button>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
