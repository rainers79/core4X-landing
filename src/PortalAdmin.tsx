import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

type AdminData = {
  counts: Record<string, number> | null
  links: { scc: string; operator: string; orders: string; tickets: string }
}
const metrics = [
  ['organizations_total', 'Organisationen gesamt'],
  ['organizations_active', 'Aktive Organisationen'],
  ['organizations_basic', 'Basic'],
  ['organizations_pro', 'Pro'],
  ['organizations_business', 'Business'],
  ['licenses_expired', 'Abgelaufene Lizenzen'],
  ['licenses_expiring', 'Bald ablaufende Lizenzen'],
  ['prereg_pending', 'Offene Vorregistrierungen'],
]
export default function PortalAdmin({ onClose, onUnauthorized }: { onClose: () => void; onUnauthorized: (signedOut: boolean) => void }) {
  const [data, setData] = useState<AdminData | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setData(null); setError('')
    fetch('/api/portal-session?view=admin', { credentials: 'same-origin', cache: 'no-store', signal: controller.signal })
      .then(async response => {
        if (response.status === 401 || response.status === 403) {
          if (!controller.signal.aborted) onUnauthorized(response.status === 401)
          return
        }
        if (!response.ok) throw new Error('Administration derzeit nicht verfügbar.')
        const body = await response.json()
        if (!controller.signal.aborted) setData(body.admin)
      })
      .catch(() => { if (!controller.signal.aborted) setError('Administration konnte nicht geladen werden.') })
    return () => controller.abort()
  }, [attempt, onUnauthorized])
  useEffect(() => {
    const handler = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])
  const cards = data ? [
    { title: 'SCC', description: 'Server, Infrastruktur und Monitoring', url: data.links.scc },
    { title: 'Core4X Operator', description: 'Organisationen, Lizenzen und Module', url: data.links.operator },
    { title: 'Kundenverwaltung', description: 'Organisationen und Ansprechpartner', url: data.links.operator },
    { title: 'Lizenzverwaltung', description: 'Tarife und bestehende Freischaltungen', url: data.links.operator },
    { title: 'Produktverwaltung', description: 'Core4X Pakete und Module im Operator', url: data.links.operator },
    { title: 'Finanzen', description: 'Bestellungen und Zahlungsstatus im Operator', url: data.links.orders },
    { title: 'Statistik', description: 'Nutzungsanalyse im Operator', url: data.links.operator },
    { title: 'Support', description: 'Support-Tickets im Operator', url: data.links.tickets },
  ] : []
  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-start sm:items-center justify-center p-3 sm:p-6">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <section role="dialog" aria-modal="true" aria-labelledby="admin-title" className="relative z-10 w-full max-w-5xl max-h-[95dvh] overflow-y-auto rounded-2xl bg-[#F7F3E8] shadow-2xl p-4 sm:p-7">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div><p className="text-xs uppercase tracking-widest font-bold text-[#77663C]">Core4X · Betreiberportal</p><h2 id="admin-title" className="text-2xl sm:text-3xl font-black">Administration</h2></div>
          <button type="button" onClick={onClose} className="rounded-xl bg-white border border-black/10 px-4 py-2 font-bold" autoFocus>Schließen</button>
        </div>
        {error ? <div role="alert" className="bg-white rounded-xl p-4"><p>{error}</p><button type="button" className="mt-3 underline font-bold" onClick={() => setAttempt(n => n+1)}>Erneut versuchen</button></div> : !data ? <p role="status">Berechtigung wird geprüft …</p> : <>
          <div className="flex justify-between items-center mb-3"><h3 className="font-black">Core4X Übersicht</h3><button type="button" className="text-sm font-bold underline" onClick={() => setAttempt(n => n+1)}>Aktualisieren</button></div>
          {data.counts ? <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">{metrics.map(([key, title]) => <div key={key} className="rounded-xl bg-white border border-black/5 p-3"><p className="text-xs text-black/60">{title}</p><p className="text-xl font-black mt-1">{data.counts?.[key] ?? '–'}</p></div>)}</div> : <p className="mb-6 text-sm">Aktuelle Kennzahlen sind derzeit nicht verfügbar.</p>}
          <h3 className="font-black mb-3">Verwaltung öffnen</h3>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">{cards.map(card => <a key={card.title} href={card.url} target="_blank" rel="noopener noreferrer" className="flex flex-col gap-2 rounded-2xl bg-white border border-black/10 p-4 hover:border-[#B5A47A]"><h4 className="font-black">{card.title}</h4><p className="text-sm text-black/60">{card.description}</p><span className="mt-auto text-xs font-bold text-[#77663C]">Öffnen ↗</span></a>)}</div>
          <p className="mt-4 text-xs text-black/60">SCC und Operator bleiben eigenständige, geschützte Anwendungen. Dort kann eine erneute Anmeldung erforderlich sein.</p>
          <h3 className="font-black mt-6 mb-3">Geplante Erweiterungen</h3>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">{['Zentrale Preisverwaltung', 'Produktübergreifende Lizenzverwaltung', 'Versionsverwaltung', 'Marketing (CMC)', 'Globale Einstellungen'].map(title => <div key={title} className="rounded-xl border border-black/10 p-4"><p className="font-bold text-sm">{title}</p><p className="text-xs text-black/50 mt-2">In Vorbereitung</p></div>)}</div>
        </>}
      </section>
    </div>, document.body
  )
}
