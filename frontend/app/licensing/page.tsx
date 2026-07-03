import StaticInfoPage from '@/components/content/StaticInfoPage';

export default function LicensingPage() {
  return (
    <StaticInfoPage
      title="Licensing"
      subtitle="Licensing and compliance status for the application."
      actionHref="/responsible-gaming"
      actionLabel="Review responsible gaming"
      sections={[
        {
          title: 'Current status',
          body: 'This local build is a development environment and must not be represented as a licensed real-money casino.',
        },
        {
          title: 'Before launch',
          body: 'Obtain gambling licenses, payment approvals, provider contracts, KYC/AML coverage, and jurisdiction controls.',
        },
        {
          title: 'Platform controls',
          body: 'Production should enforce age checks, region blocking, responsible-gaming limits, audit logs, and reporting.',
        },
        {
          title: 'Documentation',
          body: 'All public legal pages should be reviewed and approved before publishing to real users.',
        },
      ]}
    />
  );
}
