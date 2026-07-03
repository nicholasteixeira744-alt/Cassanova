import StaticInfoPage from '@/components/content/StaticInfoPage';

export default function AboutPage() {
  return (
    <StaticInfoPage
      title="About Cassanova"
      subtitle="Cassanova is a full-stack casino platform demo with authentication, wallet, games, promotions, KYC, and 2FA flows."
      actionHref="/games"
      actionLabel="Explore the platform"
      sections={[
        {
          title: 'Frontend',
          body: 'The web app uses Next.js App Router with responsive pages for account, wallet, games, and promotions.',
        },
        {
          title: 'Backend',
          body: 'The API uses Express, TypeScript, MongoDB models, JWT authentication, and transaction history.',
        },
        {
          title: 'Local mode',
          body: 'Development can run without administrator access through portable Node.js and an in-memory MongoDB server.',
        },
        {
          title: 'Production scope',
          body: 'The project still requires real database hosting, Stripe credentials, licensing checks, and deployment hardening.',
        },
      ]}
    />
  );
}
