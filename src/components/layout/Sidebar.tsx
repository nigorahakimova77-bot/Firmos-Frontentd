import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { t } from '../../lib/translations';
import {
  ShoppingCart,
  Wallet,
  Receipt,
  Megaphone,
  Scale,
  Shield,
  Settings,
  LogOut,
  CreditCard,
  Brain,
} from 'lucide-react';
import { cn } from '../../lib/utils';

const navItems = [
  { path: '/', icon: Brain, labelKey: 'nav.dashboard' },
  { path: '/sales', icon: ShoppingCart, labelKey: 'nav.sales' },
  { path: '/cashflow', icon: Wallet, labelKey: 'nav.cashflow' },
  { path: '/tax', icon: Receipt, labelKey: 'nav.tax' },
  { path: '/marketing', icon: Megaphone, labelKey: 'nav.marketing' },
  { path: '/compliance', icon: Scale, labelKey: 'nav.compliance' },
  { path: '/cybersecurity', icon: Shield, labelKey: 'nav.cybersecurity' },
];

const bottomItems = [
  { path: '/pricing', icon: CreditCard, labelKey: 'nav.pricing' },
  { path: '/settings', icon: Settings, labelKey: 'nav.settings' },
];

export function Sidebar() {
  const location = useLocation();
  const { user, language, logout } = useAuth();

  return (
    <div className="flex flex-col h-full w-64 bg-slate-900 text-white">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-blue-400">Firmos</h1>
        <p className="text-sm text-slate-400 mt-1">AI Business Intelligence</p>
      </div>

      <nav className="flex-1 px-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{t(language, item.labelKey)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-4 pb-4">
        <ul className="space-y-1 border-t border-slate-700 pt-4">
          {bottomItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{t(language, item.labelKey)}</span>
                </Link>
              </li>
            );
          })}
          <li>
            <button
              onClick={logout}
              className="flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-slate-300 hover:bg-slate-800 hover:text-white w-full"
            >
              <LogOut className="w-5 h-5" />
              <span>{t(language, 'auth.logout')}</span>
            </button>
          </li>
        </ul>
      </div>

      {user && (
        <div className="p-4 border-t border-slate-700">
          <div className="text-sm">
            <p className="font-medium text-white">{user.full_name}</p>
            <p className="text-slate-400">{user.company_name}</p>
            {user.subscription_plan === 'free_trial' && user.trial_days_left > 0 && (
              <p className="text-yellow-400 mt-1">
                {t(language, 'pricing.trialDaysLeft')}: {user.trial_days_left}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
