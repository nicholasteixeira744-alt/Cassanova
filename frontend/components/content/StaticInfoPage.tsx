import Link from 'next/link';

interface InfoSection {
  title: string;
  body: string;
}

interface StaticInfoPageProps {
  title: string;
  subtitle: string;
  sections: InfoSection[];
  actionHref?: string;
  actionLabel?: string;
}

export default function StaticInfoPage({
  title,
  subtitle,
  sections,
  actionHref = '/games',
  actionLabel = 'Browse games',
}: StaticInfoPageProps) {
  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 px-4 py-12">
      <div className="container mx-auto max-w-5xl">
        <Link href="/" className="mb-6 inline-block text-yellow-400 hover:text-yellow-300">
          Home
        </Link>

        <header className="mb-10">
          <h1 className="text-4xl font-bold text-white md:text-5xl">{title}</h1>
          <p className="mt-4 max-w-3xl text-lg text-gray-300">{subtitle}</p>
        </header>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {sections.map((section) => (
            <section
              key={section.title}
              className="rounded-xl border border-purple-500/20 bg-gray-800/60 p-6"
            >
              <h2 className="mb-3 text-xl font-bold text-white">{section.title}</h2>
              <p className="leading-relaxed text-gray-300">{section.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-10">
          <Link
            href={actionHref}
            className="inline-block rounded-lg bg-yellow-400 px-6 py-3 font-bold text-gray-900 hover:bg-yellow-300"
          >
            {actionLabel}
          </Link>
        </div>
      </div>
    </main>
  );
}
