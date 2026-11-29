import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

type License = { plan: string; type: string; status: string; expires: string }
type Account = { name: string; username: string; email: string; organizations: (License & { id: number; name: string })[]; personalLicense: License | null; isPlatformAdmin: boolean }
const endpoint = '/api/portal-session'
const labels: Record<string, string> = { basic: 'Basic', pro: 'Pro', business: 'Business', free: 'Kostenlos', active: 'Aktiv', inactive: 'Inaktiv', expired: 'Abgelaufen', blocked: 'Gesperrt', trial: 'Testphase', paid: 'Bezahlt', manual: 'Manuell', gift: 'Geschenk', open: 'Offen', canceled: 'Gekündigt' }
const label = (value: string) => value ? labels[value.toLowerCase()] || value : 'Nicht angegeben'
const dateLabel = (value: string) => {
  if (!value) return 'Nicht angegeben'
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  return match ? match[3] + '.' + match[2] + '.' + match[1] : value
}
const LicenseDetails = ({ item }: { item: License }) => (
  <dl className="grid grid-cols-[1fr_1fr] gap-x-3 gap-y-2 text-sm">
    <dt>Tarif</dt><dd className="font-bold text-right">{label(item.plan || item.type)}</dd>
    <dt>Lizenzstatus</dt><dd className="font-bold text-right">{label(item.status)}</dd>
    <dt>Gültig bis</dt><dd className="font-bold text-right">{dateLabel(item.expires)}</dd>
  </dl>
)

export default function PortalAccount({ mobile = false, open, onOpen, onClose, account, onAccount, onAdmin }: {
  mobile?: boolean; open: boolean; onOpen: () => void; onClose: () => void; account: Account | null; onAccount: (value: Account | null) => void; onAdmin: () => void
}) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    if (!open || mobile) return
    const listener = (event: KeyboardEvent) => { if (event.key === 'Escape' && !busy) onClose() }
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [open, busy, mobile, onClose])
  useEffect(() => {
    if (mobile) return
    const controller = new AbortController()
    fetch(endpoint, { credentials: 'same-origin', cache: 'no-store', signal: controller.signal })
      .then(async response => { if (response.ok) onAccount((await response.json()).account); else if (response.status === 401) onAccount(null) })
      .catch(() => {}).finally(() => { if (!controller.signal.aborted) setLoaded(true) })
    return () => controller.abort()
  }, [mobile, onAccount])
  async function request(method: 'POST' | 'DELETE' | 'GET') {
    setBusy(true); setError('')
    try {
      const response = await fetch(endpoint, {
        method, credentials: 'same-origin', cache: 'no-store',
        ...(method === 'POST' ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) } : {}),
      })
      const data = await response.json()
      if (!response.ok) {
        if (response.status === 401) onAccount(null)
        setError(data.error || 'Anfrage fehlgeschlagen.')
        return
      }
      if (method === 'DELETE') { onAccount(null); setUsername(''); onClose() }
      else onAccount(data.account)
    } catch { setError('Verbindung fehlgeschlagen. Bitte erneut versuchen.') }
    finally { setPassword(''); setBusy(false) }
  }
  const button = <button type="button" onClick={onOpen} className={mobile ? 'block text-sm font-black text-[#77663C]' : 'px-3 py-2 rounded-xl bg-[#1A1A1A] text-white text-sm font-black whitespace-nowrap'}>{account ? 'Mein Konto' : 'Anmelden'}</button>
  if (mobile) return button
  return <>
    <div className="hidden xl:block">{button}</div>
    {open && createPortal(<div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => { if (!busy) { setPassword(''); setError(''); onClose() } }} />
      <section role="dialog" aria-modal="true" aria-labelledby="portal-title" className="relative z-10 bg-white rounded-[1.75rem] w-full max-w-lg max-h-[85vh] overflow-y-auto p-6 shadow-2xl">
        <div className="flex justify-between items-center gap-3 mb-5">
          <h2 id="portal-title" className="text-xl font-black">{account ? 'Mein Konto' : 'Bei Core4X anmelden'}</h2>
          <button type="button" aria-label="Schließen" disabled={busy} onClick={() => { setPassword(''); setError(''); onClose() }} className="text-2xl font-black px-2">×</button>
        </div>
        {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        {!loaded ? <p role="status">Anmeldung wird geprüft …</p> : !account ? <form onSubmit={event => { event.preventDefault(); void request('POST') }} className="space-y-4">
          <p className="text-sm text-black/65">Melde dich mit deinem bestehenden Core4X-Konto an. Die Landingpage bleibt auch ohne Anmeldung vollständig nutzbar.</p>
          <label className="block text-sm font-bold">E-Mail oder Benutzername
            <input autoFocus required maxLength={254} autoComplete="username" value={username} onChange={event => setUsername(event.target.value)} className="mt-2 w-full border border-black/15 rounded-xl px-4 py-3" />
          </label>
          <label className="block text-sm font-bold">Passwort
            <input required type="password" maxLength={1024} autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} className="mt-2 w-full border border-black/15 rounded-xl px-4 py-3" />
          </label>
          <button disabled={busy} className="w-full rounded-xl bg-[#1A1A1A] text-white py-3 font-black disabled:opacity-50">{busy ? 'Anmeldung läuft …' : 'Anmelden'}</button>
          <p className="text-sm text-black/60">Noch kein Konto oder Passwort vergessen? <a href="https://app.core4xapp.com" className="underline font-bold">Core4X App öffnen</a></p>
        </form> : <div className="space-y-4">
          <div className="bg-[#F7F3E8] rounded-xl p-4 break-words">
            <h3 className="font-black">{account.name || account.username}</h3>
            <p className="text-sm mt-1">{account.email}</p>
            <p className="text-sm text-black/60">{account.username}</p>
          </div>
          {account.isPlatformAdmin && <button type="button" disabled={busy} onClick={onAdmin} className="w-full rounded-xl bg-[#1A1A1A] text-white py-3 font-black">Administration öffnen</button>}
          <h3 className="font-black">Meine Lizenzen</h3>
          {account.organizations.map(item => <div key={item.id} className="rounded-xl border border-black/10 p-4 space-y-3"><h4 className="font-bold break-words">{item.name}</h4><LicenseDetails item={item} /></div>)}
          {account.personalLicense && <div className="rounded-xl border border-black/10 p-4 space-y-3"><h4 className="font-bold">Persönliche Lizenz</h4><LicenseDetails item={account.personalLicense} /></div>}
          {!account.organizations.length && !account.personalLicense && <p className="text-sm text-black/60">Keine eigene Lizenz zugeordnet.</p>}
          <p className="text-xs text-black/55">Organisationslizenzen gelten für die zugehörige Organisation. Änderungen erfolgen weiterhin in Core4X.</p>
          <button type="button" disabled={busy} onClick={() => void request('GET')} className="w-full rounded-xl border border-black/15 py-3 font-bold disabled:opacity-50">Daten aktualisieren</button>
          <button type="button" disabled={busy} onClick={() => void request('DELETE')} className="w-full rounded-xl bg-[#1A1A1A] text-white py-3 font-black disabled:opacity-50">Abmelden</button>
        </div>}
      </section>
    </div>, document.body)}
  </>
}
export type { Account }
