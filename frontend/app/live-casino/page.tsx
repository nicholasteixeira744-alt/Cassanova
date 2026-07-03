import StaticInfoPage from '@/components/content/StaticInfoPage';

export default function LiveCasinoPage() {
  return (
    <StaticInfoPage
      title="Live Casino"
      subtitle="Explore the live-casino catalog and launch supported live titles from the games lobby."
      actionHref="/games?category=live-casino"
      actionLabel="View live casino games"
      sections={[
        {
          title: 'Available titles',
          body: 'Live Roulette and other live-casino entries are loaded from the same game catalog used by the lobby.',
        },
        {
          title: 'Account mode',
          body: 'Real play requires login and balance. Demo-capable titles can be tested without changing account funds.',
        },
        {
          title: 'Game history',
          body: 'Authenticated rounds are written to the transaction history, including bets, wins, and balance changes.',
        },
        {
          title: 'Compliance note',
          body: 'Production live gaming requires licensed providers, jurisdiction checks, and responsible-gaming controls.',
        },
      ]}
    />
  );
}
