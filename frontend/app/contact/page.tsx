import StaticInfoPage from '@/components/content/StaticInfoPage';

export default function ContactPage() {
  return (
    <StaticInfoPage
      title="Contact Us"
      subtitle="Support and operational contact information for the local test build."
      actionHref="/support"
      actionLabel="Open support"
      sections={[
        {
          title: 'Player support',
          body: 'Use the support page to review account, wallet, KYC, and gameplay support paths.',
        },
        {
          title: 'Operational support',
          body: 'Local issues can be checked through frontend and backend logs in the project logs directory.',
        },
        {
          title: 'Payments',
          body: 'Payment questions should be routed through the wallet and transaction history until Stripe is fully connected.',
        },
        {
          title: 'Security',
          body: 'Report account security concerns immediately and rotate local secrets before any hosted deployment.',
        },
      ]}
    />
  );
}
