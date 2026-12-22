/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import { Home, BookOpen, Wrench, ClipboardList, User, Trophy, Sun, Moon, Crown, Wallet, LogOut, Clock } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type { TabType } from '../../types';
import { TRANSLATIONS } from '../../data/translations';
import { Logo } from '../common/Logo';

interface DesktopNavProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  onSignOut?: () => void;
}

export function DesktopNav({ activeTab, onTabChange, onSignOut }: DesktopNavProps) {
  const { 
    language, setLanguage, darkMode, toggleDarkMode, authStatus,
    isProActive, isOnTrial, getRemainingTrialDays
  } = useAppStore();
  const t = TRANSLATIONS[language as 'de' | 'en'];

  const proActive = isProActive();
  const onTrial = isOnTrial();
  const trialDaysLeft = getRemainingTrialDays();

  const navItems = [
    { id: 'home', label: t.common.nav.home, icon: Home },
    { id: 'curriculum', label: t.common.nav.curriculum, icon: BookOpen },
    { id: 'maneuvers', label: t.common.nav.maneuvers, icon: Wrench },
    { id: 'achievements', label: t.common.nav.achievements, icon: Trophy },
    { id: 'tracker', label: t.common.nav.tracker, icon: ClipboardList },
    { id: 'finance', label: t.common.nav.finance, icon: Wallet },
    { id: 'account', label: t.common.nav.account, icon: User },
  ] as const;

  return (
    <aside 
      role="navigation"
      aria-label={t.common.nav.mainNav}
      className="hidden lg:flex flex-col h-screen w-64 shrink-0 border-r border-line bg-surface sticky top-0"
    >
      <div className="p-6">
        <button 
          onClick={() => onTabChange('home')}
          className="group flex items-center gap-2"
          aria-label="Go to Home"
        >
          <Logo className="h-10 w-10 transition-all" />
          {/* Badge under the name, as in the phone header: logo + name + badge do not
              fit the 256 px sidebar in one row, so the badge wrapped (26 Sep). */}
          <div className="min-w-0 text-left">
            <h2 className="text-xl font-bold leading-none tracking-tight text-slate-900 dark:text-white notranslate" translate="no">DriveDE</h2>
            <div className="mt-1.5 flex items-center gap-2">
              {onTrial ? (
                <span className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-blue-600 px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">
                  <Clock className="h-2.5 w-2.5" />
                  <span className="notranslate" translate="no">{language === 'de' ? `TEST · ${trialDaysLeft}T` : `TRIAL · ${trialDaysLeft}d`}</span>
                </span>
              ) : proActive ? (
                <span className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-blue-600 px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">
                  <Crown className="h-2.5 w-2.5" />
                  <span className="notranslate" translate="no">PRO</span>
                </span>
              ) : null}
            </div>
          </div>
        </button>
      </div>
      
      <nav className="flex-1 px-4 py-2">
        <ul className="space-y-1.5">
          {navItems.map((item, index) => (
            <li key={item.id} className="animate-fade-in-up" style={{ animationDelay: `${index * 50}ms` }}>
              <button
                aria-current={(activeTab === item.id || (item.id === 'tracker' && activeTab === 'history')) ? 'page' : undefined}
                aria-label={item.label}
                data-testid={`nav-${item.id}`}
                onClick={() => onTabChange(item.id)}
                className={`flex items-center w-full gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-semibold transition-all duration-300 group
                  ${(activeTab === item.id || (item.id === 'tracker' && activeTab === 'history'))
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-surface-raised dark:text-slate-400'
                  }`}
              >
                <div className="relative">
                  <item.icon className={`h-5 w-5 transition-colors duration-300 ${(activeTab === item.id || (item.id === 'tracker' && activeTab === 'history')) ? 'text-white' : 'text-slate-400 group-hover:text-blue-500'}`} />
                </div>
                <span className="flex-1">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto border-t border-slate-100 p-4 dark:border-slate-800">
        <div className="flex flex-col gap-3">
          {onTrial ? (
            <div className="flex items-center gap-2 rounded-xl bg-blue-600 px-3 py-2.5 text-xs font-bold text-white">
              <Clock className="h-4 w-4" />
              {language === 'de'
                ? `Noch ${trialDaysLeft} ${trialDaysLeft === 1 ? 'Tag' : 'Tage'} Pro-Test`
                : `${trialDaysLeft} ${trialDaysLeft === 1 ? 'day' : 'days'} left of Pro trial`}
            </div>
          ) : proActive ? (
            <div className="flex items-center gap-2 rounded-xl bg-blue-600 px-3 py-2.5 text-xs font-bold text-white">
              <Crown className="h-4 w-4" />
              <span className="notranslate" translate="no">DriveDE Pro</span> Member
            </div>
          ) : null}

          <div 
            className="flex p-1 bg-surface-raised border border-line rounded-xl"
            role="group"
            aria-label={t.common.nav.languageSelect}
          >
            <button
              onClick={() => setLanguage('de')}
              aria-label="Auf Deutsch wechseln"
              aria-pressed={language === 'de'}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                language === 'de'
                  ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-700 dark:text-blue-400'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
              }`}
            >
              DE
            </button>
            <button
              onClick={() => setLanguage('en')}
              aria-label="Switch to English"
              aria-pressed={language === 'en'}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                language === 'en'
                  ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-700 dark:text-blue-400'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
              }`}
            >
              EN
            </button>
          </div>

          <button
            onClick={toggleDarkMode}
            aria-label={darkMode ? t.common.nav.lightMode : t.common.nav.darkMode}
            className="flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition-all hover:bg-white/50 dark:text-slate-400 dark:hover:bg-slate-800/50"
          >
            <div className="flex items-center gap-3">
              {darkMode ? (
                <Sun className="h-5 w-5 text-amber-500" />
              ) : (
                <Moon className="h-5 w-5 text-blue-600" />
              )}
              {darkMode ? t.common.nav.lightMode : t.common.nav.darkMode}
            </div>
          </button>
          
          {authStatus === 'signed_in' && (
            <button
              onClick={onSignOut}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-red-600 transition-all hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
            >
              <LogOut className="h-5 w-5" />
              <span>{t.common.nav.signOut}</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
