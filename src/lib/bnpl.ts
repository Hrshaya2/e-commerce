export type BnplProviderId = 'KOKO' | 'MINTPAY' | 'PAYZY';

export interface BnplProviderInfo {
  id: BnplProviderId;
  name: string;
  tagline: string;
  installments: number;
  minAmount: number;
  maxAmount: number;
  accentColor: string;
  badgeBg: string;
  badgeText: string;
}

export const BNPL_PROVIDERS: Record<BnplProviderId, BnplProviderInfo> = {
  KOKO: {
    id: 'KOKO',
    name: 'Koko',
    tagline: 'Pay in 3 interest-free installments with Debit or Credit Card',
    installments: 3,
    minAmount: 1500,
    maxAmount: 150000,
    accentColor: '#ec4899',
    badgeBg: 'bg-pink-500/10 border-pink-500/30',
    badgeText: 'text-pink-600',
  },
  MINTPAY: {
    id: 'MINTPAY',
    name: 'Mintpay',
    tagline: 'Split your purchase into 3x 0% monthly payments',
    installments: 3,
    minAmount: 1500,
    maxAmount: 150000,
    accentColor: '#10b981',
    badgeBg: 'bg-emerald-500/10 border-emerald-500/30',
    badgeText: 'text-emerald-600',
  },
  PAYZY: {
    id: 'PAYZY',
    name: 'Payzy',
    tagline: 'Shop now & split into 3 or 4 flexible installments',
    installments: 3,
    minAmount: 2000,
    maxAmount: 200000,
    accentColor: '#6366f1',
    badgeBg: 'bg-indigo-500/10 border-indigo-500/30',
    badgeText: 'text-indigo-600',
  },
};

export interface InstallmentSlice {
  step: number;
  label: string;
  dueLabel: string;
  amount: number;
}

export function calculateInstallments(totalAmount: number, count = 3): InstallmentSlice[] {
  const base = Math.floor(totalAmount / count);
  const remainder = totalAmount - base * count;

  return [
    {
      step: 1,
      label: '1st Installment',
      dueLabel: 'Due Today at Checkout',
      amount: base + remainder,
    },
    {
      step: 2,
      label: '2nd Installment',
      dueLabel: 'In 30 Days (0% Interest)',
      amount: base,
    },
    {
      step: 3,
      label: '3rd Installment',
      dueLabel: 'In 60 Days (0% Interest)',
      amount: base,
    },
  ];
}
