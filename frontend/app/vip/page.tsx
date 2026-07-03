import StaticInfoPage from '@/components/content/StaticInfoPage';

export default function VipPage() {
  return (
    <StaticInfoPage
      title="VIP Program"
      subtitle="A clear overview of VIP tiers, promotion eligibility, and account benefits."
      actionHref="/promotions"
      actionLabel="View eligible promotions"
      sections={[
        {
          title: 'Tier levels',
          body: 'Accounts support bronze, silver, gold, and platinum VIP levels for promotion targeting.',
        },
        {
          title: 'Bonus eligibility',
          body: 'Promotions can be limited to specific VIP levels and are validated when claimed.',
        },
        {
          title: 'Account dashboard',
          body: 'The dashboard displays current VIP level alongside balance, bonus balance, and KYC status.',
        },
        {
          title: 'Next production step',
          body: 'A full production VIP system should add tier progression rules, audit logs, and support workflows.',
        },
      ]}
    />
  );
}
