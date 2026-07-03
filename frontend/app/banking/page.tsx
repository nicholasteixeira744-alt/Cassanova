import StaticInfoPage from '@/components/content/StaticInfoPage';

export default function BankingPage() {
  return (
    <StaticInfoPage
      title="Banking"
      subtitle="Deposit, withdrawal, wallet, and history flows available in the local build."
      actionHref="/deposit"
      actionLabel="Make a deposit"
      sections={[
        {
          title: 'Deposits',
          body: 'Authenticated users can create demo deposits and see completed transactions in the dashboard.',
        },
        {
          title: 'Withdrawals',
          body: 'Withdrawals validate balance, method limits, and KYC status before creating pending requests.',
        },
        {
          title: 'Wallet history',
          body: 'Deposits, withdrawals, bonus claims, bets, wins, and bonuses are stored as transactions for each account.',
        },
        {
          title: 'Stripe readiness',
          body: 'The next production step is replacing demo settlement with Stripe Checkout, webhooks, and reconciliation.',
        },
      ]}
    />
  );
}
