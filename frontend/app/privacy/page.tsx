import StaticInfoPage from '@/components/content/StaticInfoPage';

export default function PrivacyPage() {
  return (
    <StaticInfoPage
      title="Privacy Policy"
      subtitle="Privacy overview for the local build. Production policy must match real data processing."
      actionHref="/settings"
      actionLabel="Open settings"
      sections={[
        {
          title: 'Account data',
          body: 'The app stores profile, wallet, KYC status, favorites, 2FA settings, and transaction records.',
        },
        {
          title: 'KYC documents',
          body: 'The local demo stores uploaded KYC content as encoded data. Production should use encrypted object storage.',
        },
        {
          title: 'Security',
          body: 'JWT authentication and password hashing are implemented, with stronger secret management required for hosting.',
        },
        {
          title: 'Retention',
          body: 'A production policy must define retention, export, deletion, and compliance obligations by jurisdiction.',
        },
      ]}
    />
  );
}
