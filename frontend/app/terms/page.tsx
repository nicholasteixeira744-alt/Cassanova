import StaticInfoPage from '@/components/content/StaticInfoPage';

export default function TermsPage() {
  return (
    <StaticInfoPage
      title="Terms and Conditions"
      subtitle="Draft terms for local testing. Replace with counsel-approved legal terms before launch."
      actionHref="/register"
      actionLabel="Create account"
      sections={[
        {
          title: 'Eligibility',
          body: 'Users must be legally permitted to access gambling products in their jurisdiction and must pass required checks.',
        },
        {
          title: 'Demo environment',
          body: 'Local development balances, promotions, and game outcomes are for testing and do not represent real funds.',
        },
        {
          title: 'Account security',
          body: 'Users are responsible for account credentials, and production use should enforce 2FA and device monitoring.',
        },
        {
          title: 'Final review',
          body: 'Production terms require jurisdiction-specific legal review, licensing details, payment terms, and dispute rules.',
        },
      ]}
    />
  );
}
