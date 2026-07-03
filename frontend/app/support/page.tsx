import StaticInfoPage from '@/components/content/StaticInfoPage';

export default function SupportPage() {
  return (
    <StaticInfoPage
      title="Support"
      subtitle="Support routes for account, wallet, security, and gameplay issues."
      actionHref="/contact"
      actionLabel="Contact us"
      sections={[
        {
          title: 'Account help',
          body: 'Users can reset passwords, manage 2FA, upload KYC documents, and review account settings.',
        },
        {
          title: 'Wallet help',
          body: 'The dashboard shows deposits, withdrawals, bonus claims, bets, and wins in one transaction history.',
        },
        {
          title: 'Gameplay help',
          body: 'Game detail pages show RTP, volatility, bet limits, and launch controls for demo and real modes.',
        },
        {
          title: 'Operational logs',
          body: 'Local developers can inspect logs/frontend.out.log and logs/frontend.err.log for troubleshooting.',
        },
      ]}
    />
  );
}
