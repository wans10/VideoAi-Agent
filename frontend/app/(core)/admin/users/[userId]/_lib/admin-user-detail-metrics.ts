import { CUSTOMER_CURRENCY } from '@/lib/customer-currency';
import type { AdminMetricItem } from '@/components/admin-system/surfaces/AdminMetricGrid';
import type { AdminUserOverview } from './admin-user-detail-types';
import { formatWalletCurrency,formatNumber,formatShortDate } from './admin-user-detail-format';

export function buildMemberPulseItems({profile,wallet,usage}:AdminUserOverview):AdminMetricItem[] {
  return [
    {label:'Solde disponible',value:wallet?.balanceCents!=null?formatWalletCurrency(wallet.balanceCents/100):null,
      helper:wallet ? wallet.balanceCents==null?'Plusieurs devises':'Portefeuille · '+CUSTOMER_CURRENCY:'Solde indisponible'},
    {label:'Dépenses nettes',value:wallet?formatWalletCurrency(((wallet.stats.charge??0)-(wallet.stats.refund??0))/100):null,
      helper:'Portefeuille · Hors carte'},
    {label:'Générations terminées',value:usage?formatNumber(usage.totalRenders):null,
      helper:usage?formatNumber(usage.renders30d)+' sur 30 jours':'Activité indisponible'},
    {label:'Dernier accès',value:profile?.lastSignInAt?formatShortDate(profile.lastSignInAt):null,
      helper:profile?.createdAt?'Inscrit le '+formatShortDate(profile.createdAt):'Date d’inscription inconnue'},
  ];
}
