import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { fetchDbStatus, fetchSites, ownerKey } from '#/lib/cms-api'

export const Route = createFileRoute('/admin/')({
  component: AdminPage,
})

function AdminPage() {
  const key = ownerKey()
  const sites = useQuery({ queryKey: ['sites'], queryFn: fetchSites })
  const config = useQuery({ queryKey: ['admin-config'], queryFn: fetchDbStatus })

  return (
    <div className="min-h-screen">
      <header className="border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Amplify CMS</h1>
          <p className="text-sm text-white/50 mt-0.5">TanStack branch — agency console</p>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <DbBadge db={config.data?.db} />
          <AiBadge hasKey={config.data?.hasKey} provider={config.data?.provider} />
          <a
            href={`/legacy/admin/?key=${encodeURIComponent(key)}`}
            className="rounded-lg border border-white/15 px-3 py-1.5 hover:bg-white/5"
          >
            Legacy admin ↗
          </a>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <section className="mb-8 rounded-xl border border-white/10 bg-white/[0.03] p-5">
          <h2 className="text-sm font-medium text-white/70 mb-2">Migration status</h2>
          <p className="text-sm text-white/55 leading-relaxed">
            This is the new TanStack Start shell. Site data and APIs still run on the legacy Express
            engine (proxied on port 4321 during <code className="text-orange-300">npm run dev</code>).
            Use <strong>Legacy admin</strong> for full settings until each screen is ported.
          </p>
        </section>

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium">Your websites</h2>
          <a
            href={`/legacy/admin/?key=${encodeURIComponent(key)}`}
            className="text-sm text-sky-400 hover:underline"
          >
            + Ingest site (legacy)
          </a>
        </div>

        {sites.isLoading && <p className="text-white/50">Loading sites…</p>}
        {sites.isError && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm">
            Could not reach the CMS API. Run <code className="text-orange-300">npm run dev</code>{' '}
            (starts both the legacy API and this app).
            <pre className="mt-2 text-xs text-red-200/80 whitespace-pre-wrap">
              {(sites.error as Error).message}
            </pre>
          </div>
        )}

        {sites.data && !sites.data.sites.length && (
          <p className="text-white/50">No sites yet. Ingest one from legacy admin.</p>
        )}

        <ul className="grid gap-4">
          {sites.data?.sites.map((site) => (
            <li
              key={site.name}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              <div>
                <h3 className="font-medium text-lg">{site.name}</h3>
                <p className="text-sm text-white/45 mt-1">
                  {site.pages} page{site.pages !== 1 ? 's' : ''} · {site.versions} version
                  {site.versions !== 1 ? 's' : ''}
                  {site.vercelProject ? ` · ▲ ${site.vercelProject}` : ''}
                </p>
                {site.handedOff && (
                  <span className="inline-block mt-2 text-xs rounded-full bg-emerald-500/15 text-emerald-300 px-2 py-0.5">
                    live with client{site.client ? ` · ${site.client}` : ''}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`/live/${encodeURIComponent(site.name)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-white/15 px-3 py-1.5 text-sm hover:bg-white/5"
                >
                  View live
                </a>
                <a
                  href={`/legacy/editor/?site=${encodeURIComponent(site.name)}&key=${encodeURIComponent(key)}`}
                  className="rounded-lg bg-white text-black px-3 py-1.5 text-sm font-medium hover:bg-white/90"
                >
                  Open editor
                </a>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}

function DbBadge({ db }: { db?: { ok?: boolean; mode?: string; db?: string | null } }) {
  if (!db) return <span className="text-white/40">DB …</span>
  const ok = db.ok
  return (
    <span className={ok ? 'text-emerald-400' : 'text-amber-400'}>
      ● {db.mode}{db.db ? ` · ${db.db}` : ''}
    </span>
  )
}

function AiBadge({ hasKey, provider }: { hasKey?: boolean; provider?: string }) {
  if (!hasKey) return <span className="text-white/40">AI off</span>
  return <span className="text-emerald-400">● AI · {provider}</span>
}
