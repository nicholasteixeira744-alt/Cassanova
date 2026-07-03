import StaticInfoPage from '@/components/content/StaticInfoPage';

export default function FaqPage() {
  return (
    <StaticInfoPage
      title="FAQ"
      subtitle="Answers for the local Cassanova test environment."
      actionHref="/demo"
      actionLabel="Open demo checklist"
      sections={[
        {
          title: 'How do I test login?',
          body: 'Use demo@cassanova.local with password Demo1234! after the backend seed data has loaded.',
        },
        {
          title: 'How do deposits work locally?',
          body: 'The local flow records completed demo transactions and updates account balance through the API.',
        },
        {
          title: 'Can I play games?',
          body: 'Open any game and choose demo or real mode. Real mode records bet and win transactions for signed-in users.',
        },
        {
          title: 'Is this production gambling?',
          body: 'No. Real-money production launch requires legal review, licensing, live payment credentials, and provider agreements.',
        },
      ]}
    />
  );
}
