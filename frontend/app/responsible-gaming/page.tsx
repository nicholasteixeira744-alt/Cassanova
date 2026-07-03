import StaticInfoPage from '@/components/content/StaticInfoPage';

export default function ResponsibleGamingPage() {
  return (
    <StaticInfoPage
      title="Responsible Gaming"
      subtitle="Tools and policies for safer play."
      actionHref="/dashboard"
      actionLabel="Open dashboard"
      sections={[
        {
          title: 'Age restrictions',
          body: 'Gambling products must be restricted to users who meet legal age requirements in their jurisdiction.',
        },
        {
          title: 'Limits',
          body: 'The user model supports deposit, loss, and session limits for responsible-gaming settings.',
        },
        {
          title: 'Self exclusion',
          body: 'The backend model includes self-exclusion fields that should be enforced before production launch.',
        },
        {
          title: 'Support',
          body: 'Production deployments should provide clear access to local support and responsible-gaming resources.',
        },
      ]}
    />
  );
}
