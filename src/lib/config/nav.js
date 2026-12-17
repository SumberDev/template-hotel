/**
 * Menu sidebar dashboard. `label` = KUNCI i18n. `href` tanpa base path.
 */
import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
import CalendarDays from '@lucide/svelte/icons/calendar-days';
import BedDouble from '@lucide/svelte/icons/bed-double';
import ConciergeBell from '@lucide/svelte/icons/concierge-bell';
import Tags from '@lucide/svelte/icons/tags';
import ChartColumn from '@lucide/svelte/icons/chart-column';

/** @typedef {{ href: string, label: string, icon: any, badge?: string }} NavItem */

/** @type {NavItem[]} */
export const NAV = [
	{ href: '/dashboard', label: 'nav.dashboard', icon: LayoutDashboard },
	{ href: '/dashboard/reservasi', label: 'nav.reservasi', icon: CalendarDays },
	{ href: '/dashboard/kamar', label: 'nav.kamar', icon: BedDouble },
	{ href: '/dashboard/tamu', label: 'nav.tamu', icon: ConciergeBell },
	{ href: '/dashboard/tarif', label: 'nav.tarif', icon: Tags },
	{ href: '/dashboard/laporan', label: 'nav.laporan', icon: ChartColumn }
];

/** Peta href -> kunci label, dipakai breadcrumb. */
export const NAV_LABELS = Object.fromEntries(NAV.map((i) => [i.href, i.label]));
