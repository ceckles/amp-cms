export type SiteSummary = {
  name: string
  pages: number
  handedOff: boolean
  authMode: string | null
  client: string | null
  requireApproval: boolean
  versions: number
  vercelProject: string | null
  vercelUrl: string | null
}

export type SitesResponse = {
  plannerMode: string
  sites: SiteSummary[]
}

export function ownerKey(): string {
  if (typeof window === 'undefined') return ''
  const fromUrl = new URLSearchParams(window.location.search).get('key')
  if (fromUrl) {
    localStorage.setItem('ownerKey', fromUrl)
    return fromUrl
  }
  return localStorage.getItem('ownerKey') || 'owner-dev'
}

export async function fetchSites(): Promise<SitesResponse> {
  const res = await fetch('/api/sites', {
    headers: { 'x-edit-key': ownerKey() },
  })
  if (!res.ok) throw new Error(`Failed to load sites (${res.status})`)
  return res.json()
}

export async function fetchDbStatus() {
  const res = await fetch('/api/admin/config', {
    headers: { 'x-edit-key': ownerKey() },
  })
  if (!res.ok) throw new Error(`Failed to load config (${res.status})`)
  return res.json()
}
