import {
  BookOpen,
  Compass,
  Home,
  Library,
  ListChecks,
  Settings,
  Star,
  Target,
  UserRound,
  type LucideIcon,
} from 'lucide-react';

export type NavGroup = 'main' | 'journey' | 'account';

export type NavItem = {
  href: string;
  labelKey: string;
  icon: LucideIcon;
  group: NavGroup;
  /** Included in the compact bottom bar on phones. */
  mobile?: boolean;
};

export const navGroups: NavGroup[] = ['main', 'journey', 'account'];

export const navItems: NavItem[] = [
  { href: '/', labelKey: 'dashboard', icon: Home, group: 'main', mobile: true },
  { href: '/discover', labelKey: 'discover', icon: Compass, group: 'main', mobile: true },
  { href: '/library', labelKey: 'library', icon: Library, group: 'main', mobile: true },
  {
    href: '/reading',
    labelKey: 'readingTracker',
    icon: BookOpen,
    group: 'journey',
    mobile: true,
  },
  { href: '/goals', labelKey: 'goals', icon: Target, group: 'journey' },
  { href: '/reviews', labelKey: 'reviews', icon: Star, group: 'journey' },
  { href: '/lists', labelKey: 'lists', icon: ListChecks, group: 'journey' },
  { href: '/profile', labelKey: 'profile', icon: UserRound, group: 'account' },
  { href: '/settings', labelKey: 'settings', icon: Settings, group: 'account' },
];

export const mobileNavItems = navItems.filter((item) => item.mobile);
export const moreNavItems = navItems.filter((item) => !item.mobile);

export function isActivePath(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}
