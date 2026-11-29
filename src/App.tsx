import React, { useCallback, useState } from 'react'
import PortalAdmin from './PortalAdmin'
import PortalAccount, { type Account } from './PortalAccount'

const BANK_TRANSFER_TEST_MODE = new URLSearchParams(window.location.search).get('test') === 'bank-transfer'

const APP_BASE = 'https://app.core4xapp.com'
const APP_LEGAL_BASE = 'https://app.core4xapp.com'
const API_BASE = 'https://api.core4xapp.com/wp-json/core4x/v1'
const LATEST_DOWNLOAD_URL = import.meta.env.VITE_LATEST_DOWNLOAD_URL || 'https://play.google.com/store/apps/details?id=at.core4x.app'
const BRAND_ICON = `${APP_BASE}/icon-512.png`
const LATEST_VERSION = import.meta.env.VITE_LATEST_VERSION || 'Neueste Version'
const PWA_UPDATE_URL = `${APP_BASE}/update.html`
const PWA_UPDATE_DATE = '2026-11-29'

const STRIPE_LINKS = {
  pro: import.meta.env.VITE_STRIPE_PRO_URL || '',
  business: import.meta.env.VITE_STRIPE_BUSINESS_URL || '',
  event48: import.meta.env.VITE_STRIPE_EVENT48_URL || '',
}

type StripePlan = keyof typeof STRIPE_LINKS

const scrollToSection = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0">
    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
    <div className="relative bg-white rounded-[1.75rem] w-full max-w-lg max-h-[82vh] overflow-y-auto p-6 md:p-8 z-10 shadow-2xl">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-xl font-black">{title}</h3>
        <button onClick={onClose} className="text-black/40 hover:text-black text-2xl font-black leading-none">×</button>
      </div>
      <div className="text-sm text-black/70 leading-relaxed space-y-3">{children}</div>
    </div>
  </div>
)

const Nav: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [account, setAccount] = useState<Account | null>(null)
  const [adminOpen, setAdminOpen] = useState(false)
  const closeAdmin = useCallback(() => setAdminOpen(false), [])
  const adminDenied = useCallback((signedOut: boolean) => {
    setAdminOpen(false)
    setAccount(current => signedOut || !current ? null : { ...current, isPlatformAdmin: false })
    setAccountOpen(true)
  }, [])
  const openAdmin = () => { setMenuOpen(false); setAccountOpen(false); setAdminOpen(true) }
  const adminButton = account?.isPlatformAdmin ? <button type="button" onClick={openAdmin} className="text-sm font-black text-[#77663C] whitespace-nowrap">Administration</button> : null
  const accountProps = { open: accountOpen, onOpen: () => { setMenuOpen(false); setAccountOpen(true) }, onClose: () => setAccountOpen(false), account, onAccount: setAccount, onAdmin: openAdmin }

  const go = (id: string) => {
    scrollToSection(id)
    setMenuOpen(false)
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#F7F3E8]/90 backdrop-blur-xl border-b border-black/5">
      <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between">
        <button onClick={() => go('top')} className="flex items-center gap-3">
          <img src={BRAND_ICON} alt="Core4X" className="h-10 w-10 rounded-xl object-contain shadow-sm" width={40} height={40} />
          <span className="text-xl font-black tracking-tight">Core<span className="text-[#B5A47A]">4X</span></span>
        </button>

        <div className="hidden xl:flex items-center gap-4">
          <button onClick={() => go('preise')} className="text-sm font-bold text-black/55 hover:text-black">Tarife</button>
          <button onClick={() => go('features')} className="text-sm font-bold text-black/55 hover:text-black">Funktionen</button>
          <button onClick={() => go('download')} className="text-sm font-bold text-black/55 hover:text-black">Download</button>
          <button onClick={() => go('products')} className="text-sm font-bold text-black/55 hover:text-black">Weitere Produkte</button>
          <button onClick={() => go('vergleich')} className="text-sm font-bold text-black/55 hover:text-black">Vergleich</button>
          <button onClick={() => go('faq')} className="text-sm font-bold text-black/55 hover:text-black">FAQ</button>
        </div>

        <div className="hidden xl:flex items-center gap-2">
          {adminButton}
          <PortalAccount {...accountProps} />
          <a href={APP_BASE} className="px-4 py-2.5 rounded-xl text-sm font-black text-black/65 hover:text-black">App öffnen</a>
          <button onClick={() => go('preise')} className="px-4 py-2.5 rounded-xl bg-[#1A1A1A] text-white text-sm font-black">Tarif wählen</button>
        </div>

        <div className="xl:hidden flex items-center gap-3">
          <PortalAccount mobile {...accountProps} />
        <button className="p-2" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menü öffnen" aria-expanded={menuOpen}>
          <div className="w-5 h-0.5 bg-black mb-1" />
          <div className="w-5 h-0.5 bg-black mb-1" />
          <div className="w-5 h-0.5 bg-black" />
        </button>
        </div>
      </div>

      {menuOpen && (
        <div className="xl:hidden bg-[#F7F3E8] border-t border-black/5 px-5 py-5 space-y-4 shadow-lg">
          <button onClick={() => go('preise')} className="block text-sm font-bold">Tarife</button>
          <button onClick={() => go('features')} className="block text-sm font-bold">Funktionen</button>
          <button onClick={() => go('download')} className="block text-sm font-bold">Download</button>
          <button onClick={() => go('products')} className="block text-sm font-bold">Weitere Produkte</button>
          <button onClick={() => go('vergleich')} className="block text-sm font-bold">Vergleich</button>
          <button onClick={() => go('faq')} className="block text-sm font-bold">FAQ</button>
          <a href={APP_BASE} className="block text-sm font-bold">App öffnen</a>
          {adminButton}
        </div>
      )}
      {adminOpen && account?.isPlatformAdmin && <PortalAdmin onClose={closeAdmin} onUnauthorized={adminDenied} />}
    </nav>
  )
}

const Hero: React.FC = () => (
  <section id="top" className="relative min-h-[92vh] flex items-center px-5 pt-24 pb-16 overflow-hidden">
    <div className="absolute -top-24 -right-20 w-80 h-80 rounded-full bg-[#B5A47A]/20 blur-3xl" />
    <div className="absolute bottom-0 -left-32 w-96 h-96 rounded-full bg-white blur-3xl" />

    <div className="relative max-w-7xl mx-auto w-full grid lg:grid-cols-[1.08fr_.92fr] gap-12 items-center">
      <div>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-black/5 shadow-sm text-[11px] font-black uppercase tracking-[0.18em] text-[#8E7C50] mb-6">
          Vereinsmanagement · Projekte · POS · Community
        </div>
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-[-0.055em] leading-[0.95] max-w-4xl">
          Ein System für den ganzen <span className="text-[#A9986D]">Vereinsalltag.</span>
        </h1>
        <p className="mt-7 text-base md:text-xl text-black/60 font-medium leading-relaxed max-w-2xl">
          Core4X verbindet Organisation, Kommunikation, Projekte, Veranstaltungen und Boniersystem in einer mobilen Plattform. Weniger Insellösungen, weniger Abstimmungschaos, mehr Überblick.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <button onClick={() => scrollToSection('preise')} className="px-7 py-4 rounded-2xl bg-[#1A1A1A] text-white text-sm font-black uppercase tracking-wide shadow-xl">Tarife ansehen</button>
          <button onClick={() => scrollToSection('features')} className="px-7 py-4 rounded-2xl bg-white border border-black/5 text-black text-sm font-black uppercase tracking-wide">Funktionen entdecken</button>
          <button onClick={() => scrollToSection('download')} className="px-7 py-4 rounded-2xl bg-[#B5A47A] text-black text-sm font-black uppercase tracking-wide">Update laden</button>
        </div>
        <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-xs font-bold text-black/45">
          <span>✓ Basic kostenlos</span>
          <span>✓ Pro für aktive Vereine</span>
          <span>✓ Business in Vorbereitung</span>
          <span>✓ 48h Event Pass</span>
        </div>
      </div>

      <div className="relative">
        <div className="absolute -inset-8 bg-[#B5A47A]/15 blur-3xl rounded-full" />
        <div className="relative bg-[#111318] rounded-[2rem] p-5 md:p-7 shadow-2xl border border-white/10 overflow-hidden">
          <div className="flex items-center justify-between mb-5">
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-white/35 font-black">Core4X Plattform</div>
              <div className="text-white text-xl font-black mt-1">Alles dort, wo es gebraucht wird.</div>
            </div>
            <img src={BRAND_ICON} alt="Core4X App Icon" className="w-16 h-16 rounded-2xl object-contain" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {['Projekte', 'Kalender', 'Aufgaben', 'Mitglieder', 'Rechnungen', 'Boniersystem'].map((item, index) => (
              <div key={item} className="rounded-2xl bg-white/[0.06] border border-white/10 p-4 min-h-24 flex flex-col justify-between">
                <span className="text-[#D6C28B] font-black text-lg">0{index + 1}</span>
                <span className="text-white/80 text-sm font-bold">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
)


const DownloadUpdate: React.FC = () => (
  <section id="download" className="py-16 px-5 bg-[#111318] text-white">
    <div className="max-w-7xl mx-auto">
      <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 md:p-9 grid lg:grid-cols-[1fr_auto] gap-8 items-center shadow-2xl">
        <div className="flex items-start gap-5">
          <img src={BRAND_ICON} alt="Core4X" className="w-16 h-16 md:w-20 md:h-20 rounded-2xl object-contain shrink-0" />
          <div>
            <div className="text-[11px] font-black uppercase tracking-[0.18em] text-[#D6C28B] mb-2">Download & Update</div>
            <h2 className="text-2xl md:text-4xl font-black tracking-[-0.035em]">Immer die aktuelle Core4X-Version.</h2>
            <p className="mt-3 max-w-2xl text-sm md:text-base text-white/55 leading-relaxed">
              Hier kannst du die neueste verfügbare Version von Core4X herunterladen bzw. deine bestehende Installation aktualisieren. Für eine installierte Web-App (PWA) nutze den separaten Aktualisierungslink. Die Android-App aus dem Play Store wird weiterhin über Google Play aktualisiert.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/[0.06] border border-white/10 px-3 py-2 text-xs font-bold text-white/65">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              {LATEST_VERSION}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col gap-3 min-w-[240px]">
          <a
            href={LATEST_DOWNLOAD_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#D6C28B] px-6 py-4 text-sm font-black uppercase tracking-wide text-black hover:-translate-y-0.5 transition-transform"
          >
            <span aria-hidden="true">↓</span>
            Neueste Version herunterladen
          </a>
          <a
            href={PWA_UPDATE_URL}
            className="inline-flex flex-col items-center justify-center gap-1 rounded-2xl bg-[#D6C28B] px-6 py-4 text-sm font-black text-black hover:-translate-y-0.5 transition-transform"
          >
            <span className="uppercase tracking-wide">Installierte Web-App aktualisieren</span>
            <span className="text-xs font-semibold"><time dateTime={PWA_UPDATE_DATE}>Update vom 29.11.2026</time></span>
          </a>
          <a
            href={APP_BASE}
            className="inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] px-6 py-4 text-sm font-black uppercase tracking-wide text-white/80 hover:bg-white/[0.1]"
          >
            App im Browser öffnen
          </a>
        </div>
      </div>
    </div>
  </section>
)


type ProductKey = 'partyplaner'

const productData: Record<ProductKey, {
  name: string
  subtitle: string
  description: string
  status: string
}> = {
  partyplaner: {
    name: 'Partyplaner by Core4X',
    subtitle: 'Mengenplanung für Feiern & Veranstaltungen',
    description: 'Plane Getränke, Speisen und Portionen anhand von Gästezahl, Dauer und Veranstaltungsart. Die Berechnung läuft ohne Benutzerkonto und ist als einfache Planungshilfe gedacht.',
    status: 'Android-App · Testphase',
  },
}

const Products: React.FC<{ onPrivacy: (product: ProductKey) => void }> = ({ onPrivacy }) => (
  <section id="products" className="py-24 px-5 bg-[#F7F3E8]">
    <div className="max-w-7xl mx-auto">
      <div className="max-w-3xl mb-12">
        <div className="text-xs font-black uppercase tracking-[0.18em] text-[#9A8A60] mb-3">Weitere Produkte</div>
        <h2 className="text-3xl md:text-5xl font-black tracking-[-0.04em]">Praktische Tools aus dem Core4X-Umfeld.</h2>
        <p className="mt-5 text-black/50 font-medium leading-relaxed">
          Hier findest du eigenständige Apps und Werkzeuge von Core4X. Für jedes Produkt stellen wir die jeweils passende Datenschutzerklärung separat bereit.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        <article className="rounded-[1.75rem] bg-white border border-black/5 p-6 md:p-7 shadow-sm">
          <div className="inline-flex rounded-full bg-[#F0ECE1] px-3 py-1 text-[10px] font-black uppercase tracking-wide text-black/55">
            {productData.partyplaner.status}
          </div>
          <h3 className="mt-5 text-2xl font-black tracking-tight">{productData.partyplaner.name}</h3>
          <p className="mt-2 text-sm font-bold text-[#9A8A60]">{productData.partyplaner.subtitle}</p>
          <p className="mt-4 text-sm text-black/55 leading-relaxed">{productData.partyplaner.description}</p>
          <a
            href="/privacy/partyplaner/"
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#111318] px-5 py-3 text-xs font-black uppercase tracking-wide text-white"
          >
            Datenschutzerklärung
          </a>
        </article>

        <article className="rounded-[1.75rem] border border-dashed border-black/15 p-6 md:p-7 flex flex-col justify-center min-h-64">
          <div className="text-[11px] font-black uppercase tracking-[0.18em] text-black/35">In Vorbereitung</div>
          <h3 className="mt-3 text-xl font-black">Weitere Core4X Tools folgen.</h3>
          <p className="mt-3 text-sm text-black/45 leading-relaxed">Neue eigenständige Apps werden hier ergänzt – jeweils mit Produktinformation und eigener Datenschutzerklärung.</p>
        </article>
      </div>
    </div>
  </section>
)

const features = [
  ['Projekte & Projektrad', 'Vorhaben, Veranstaltungen und Teams zentral strukturieren.'],
  ['Kalender & Termine', 'Termine von Minuten bis zu mehrtägigen Veranstaltungen organisieren.'],
  ['Aufgaben & Einkauf', 'Verantwortlichkeiten, Erledigungen und Einkaufslisten direkt im Projekt.'],
  ['Mitglieder & Rollen', 'Mitglieder verwalten und Funktionen gezielt nach Rollen freigeben.'],
  ['Umfragen', 'Öffentliche oder anonyme Abstimmungen projektbezogen oder global durchführen.'],
  ['Projektchat', 'Kommunikation bleibt dort, wo das jeweilige Projekt stattfindet.'],
  ['Rechnungen & Belege', 'Belege erfassen, PDFs erzeugen, versenden und archivieren.'],
  ['Boniersystem / POS', 'Artikel, Tische, Zahlungen, Tagesumsatz und Veranstaltungsbetrieb abwickeln.'],
  ['Archiv & Auswertungen', 'Abgeschlossene Vorgänge nachvollziehbar aufbewahren und auswerten.'],
]

const Features: React.FC = () => (
  <section id="features" className="py-24 px-5 bg-white">
    <div className="max-w-7xl mx-auto">
      <div className="max-w-3xl mb-14">
        <div className="text-xs font-black uppercase tracking-[0.18em] text-[#9A8A60] mb-3">Funktionen</div>
        <h2 className="text-3xl md:text-5xl font-black tracking-[-0.04em]">Nicht noch eine App. Eine gemeinsame Arbeitsplattform.</h2>
        <p className="mt-5 text-black/50 font-medium leading-relaxed">Core4X bildet die Abläufe ab, die im Vereinsbetrieb tatsächlich zusammengehören – von der Planung bis zum Verkauf bei der Veranstaltung.</p>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {features.map(([title, description], index) => (
          <div key={title} className="group rounded-[1.5rem] border border-black/5 bg-[#FAF8F2] p-6 hover:-translate-y-1 transition-transform">
            <div className="text-xs font-black text-[#A9986D] mb-8">0{index + 1}</div>
            <h3 className="text-lg font-black mb-2">{title}</h3>
            <p className="text-sm text-black/55 leading-relaxed">{description}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
)

type BillingCountry = 'AT' | 'DE'
type CustomerType = 'association' | 'business' | 'private'

const CheckoutButton: React.FC<{ plan: StripePlan; children: React.ReactNode; light?: boolean; onCheckout: (plan: StripePlan) => void }> = ({ plan, children, light, onCheckout }) => {
  const disabled = plan != 'pro'

  return (
    <button
      onClick={() => onCheckout(plan)}
      disabled={disabled}
      className={`w-full py-4 rounded-xl text-sm font-black uppercase tracking-wide transition-transform ${disabled ? 'cursor-not-allowed opacity-45' : 'hover:-translate-y-0.5'} ${light ? 'bg-white text-black' : 'bg-[#1A1A1A] text-white'}`}
    >
      {children}
    </button>
  )
}

const PurchaseModal: React.FC<{ plan: StripePlan; onClose: () => void }> = ({ plan, onClose }) => {
  const [form, setForm] = useState({
    customer_type: 'association' as CustomerType,
    organization_name: BANK_TRANSFER_TEST_MODE ? 'Core4X Testorganisation' : '',
    contact_first_name: BANK_TRANSFER_TEST_MODE ? 'Test' : '',
    contact_last_name: BANK_TRANSFER_TEST_MODE ? 'Kunde' : '',
    email: BANK_TRANSFER_TEST_MODE ? 'office@core4xapp.com' : '',
    phone: '',
    address_line1: BANK_TRANSFER_TEST_MODE ? 'Teststraße 1' : '',
    postal_code: BANK_TRANSFER_TEST_MODE ? '2542' : '',
    city: BANK_TRANSFER_TEST_MODE ? 'Kottingbrunn' : '',
    country_code: 'AT' as BillingCountry,
    vat_id: '',
    billing_data_confirmed: false,
    privacy_notice_acknowledged: false,
    terms_accepted: false,
    account_password: '',
    organization_id: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [existingAccount, setExistingAccount] = useState(false)
  const [order, setOrder] = useState<{
    order_key: string
    test?: boolean
    test_token?: string
    payment_status: string
    paid_until: string
    provisional_until: string
    registration_url: string
    payment_details: { account_holder: string; iban: string; bic: string }
    delivery: { customer_email_sent: boolean; operator_email_sent: boolean }
  } | null>(null)

  const [testMessage, setTestMessage] = useState('')
  const [testPdf, setTestPdf] = useState('')

  const setField = (field: keyof typeof form, value: string | boolean) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')

    if (!form.billing_data_confirmed) {
      setError('Bitte bestätige die Rechnungsdaten.')
      return
    }

    if (!form.privacy_notice_acknowledged) {
      setError('Bitte bestätige, dass du die Datenschutzhinweise gelesen hast.')
      return
    }

    if (loading || order) return
    if (!form.terms_accepted) {
      setError('Bitte bestätige die Bestellbedingungen.')
      return
    }
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE}/billing/bank-transfer/${BANK_TRANSFER_TEST_MODE ? 'test-orders' : 'orders'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, product_key: 'pro', billing_cycle: 'yearly' }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data?.success) {
        throw new Error(data?.message || 'Die Bestellung konnte nicht gespeichert werden.')
      }
      setOrder(data)
      setField('account_password', '')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Die Bestellung konnte nicht gespeichert werden.')
    } finally {
      setLoading(false)
    }
  }

  const testAction = async (action: string) => {
    if (!order?.test || loading) return
    setLoading(true); setError(''); setTestMessage('')
    try {
      const response = await fetch(`${API_BASE}/billing/bank-transfer/test-orders/${encodeURIComponent(order.order_key)}/action`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ test_token: order.test_token, action }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data.success) throw new Error(data.message || 'Testaktion fehlgeschlagen.')
      setOrder(current => current ? { ...current, payment_status: data.payment_status } : current)
      setTestMessage(data.message)
      if (data.pdf_url) setTestPdf(data.pdf_url)
    } catch (err) { setError(err instanceof Error ? err.message : 'Testaktion fehlgeschlagen.') }
    finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center px-3 py-3">
      <div className="absolute inset-0 bg-black/65 backdrop-blur-sm" onClick={loading ? undefined : onClose} />
      <div role="dialog" aria-modal="true" aria-label="Core4X Pro bestellen" className="relative z-10 w-full max-w-2xl max-h-[94vh] overflow-y-auto rounded-[1.75rem] bg-white shadow-2xl">
        <div className="sticky top-0 bg-white/95 backdrop-blur border-b border-black/5 px-5 md:px-7 py-5 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-black uppercase tracking-[0.18em] text-[#9A8A60]">Rechnungsdaten</div>
            <h3 className="text-xl font-black mt-1">{plan === 'event48' ? '48h Event Pass' : plan === 'business' ? 'Core4X Business' : 'Core4X Pro'} kaufen</h3>
          </div>
          <button type="button" onClick={onClose} disabled={loading} className="text-2xl font-black text-black/35 disabled:opacity-30">×</button>
        </div>

        {order ? (
          <div className="p-5 md:p-7 space-y-5" role="status">
            <h4 className="text-xl font-black">{order.test ? 'TESTBESTELLUNG – nicht überweisen' : 'Bestellung gespeichert – Pro sofort nutzen'}</h4>
            <p>{order.test ? 'Nur Test: Im Echtbetrieb werden 126,00 € innerhalb von sieben Tagen überwiesen. Keine Kundenlizenz wurde verändert.' : <>Überweise <strong>126,00 €</strong> innerhalb von sieben Tagen. Pro ist vorläufig bis {new Date(order.provisional_until.replace(' ', 'T')).toLocaleDateString('de-AT')} freigeschaltet.</>}</p>
            <dl className="rounded-2xl bg-[#F7F3E8] p-5 space-y-2 break-all">
              <dt className="font-bold">Empfängerin</dt><dd>{order.payment_details.account_holder}</dd>
              <dt className="font-bold">IBAN</dt><dd className="select-all">{order.payment_details.iban}</dd>
              <dt className="font-bold">BIC</dt><dd className="select-all">{order.payment_details.bic}</dd>
              <dt className="font-bold">Betrag</dt><dd>126,00 EUR</dd>
              <dt className="font-bold">Verwendungszweck</dt><dd className="select-all">{order.order_key}</dd>
            </dl>
            <p className="text-sm">Die Überweisung führst du selbst in deinem Banking aus. Nach unserer Zahlungsbestätigung läuft Pro ein Jahr ab Bestellung. Ohne Bestätigung erfolgt die Rückstellung auf Basic; deine Daten bleiben erhalten.</p>
            {!order.test && !order.delivery.customer_email_sent && <p className="text-amber-800">Die Bestell-E-Mail konnte nicht versendet werden. Bitte sichere die Zahlungsdaten und deinen Registrierungslink. Bei Fragen: office@core4xapp.com.</p>}
            {!order.test && <a href={order.registration_url || APP_BASE} className="block text-center rounded-xl bg-[#111318] text-white py-4 font-black">{order.registration_url ? 'Jetzt registrieren und starten' : 'Core4X öffnen'}</a>}
            {order.test && <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 space-y-3">
              <p className="font-black">Testablauf – keine echte Freischaltung</p>
              <p>Status: <strong>{({ awaiting_payment: 'Vorläufiges Pro (simuliert)', paid: 'Jahres-Pro bestätigt (simuliert)', expired: 'Sieben Tage abgelaufen → Basic (simuliert)', canceled: 'Freischaltung beendet → Basic (simuliert)' } as Record<string, string>)[order.payment_status] || order.payment_status}</strong></p>
              <div className="grid sm:grid-cols-2 gap-2">
                {[
                  ['simulate_paid', 'Zahlungseingang simulieren'],
                  ['simulate_expired', 'Ablauf nach sieben Tagen simulieren'],
                  ['simulate_canceled', 'Freischaltung beenden simulieren'],
                  ['reset', 'Test zurücksetzen'],
                  ['send_test_mail', 'Testmail an office@core4xapp.com'],
                  ['create_test_invoice', 'Testrechnung als PDF erstellen'],
                ].map(([action, label]) => <button key={action} type="button" disabled={loading} onClick={() => void testAction(action)} className="rounded-xl bg-white border border-amber-300 p-3 font-bold disabled:opacity-50">{label}</button>)}
              </div>
              <p className="text-sm">Registrierung und Kundenlizenzen bleiben unberührt. Testmails gehen ausschließlich an office@core4xapp.com. Das PDF ist ausdrücklich als TEST markiert.</p>
              {testMessage && <p role="status">{testMessage}</p>}
              {error && <p role="alert" className="text-red-700">{error}</p>}
              {testPdf && <a href={testPdf} target="_blank" rel="noreferrer" className="block font-bold underline">Test-PDF öffnen</a>}
              <a href="https://operator.core4xapp.com/?tab=orders" target="_blank" rel="noreferrer" className="block font-bold underline">Testbestellung im Operator prüfen (Testbestellungen einblenden)</a>
            </div>}
            <button type="button" onClick={onClose} className="w-full py-3 font-bold">Schließen</button>
          </div>
        ) : <form onSubmit={submit} className="p-5 md:p-7 space-y-5">
          {BANK_TRANSFER_TEST_MODE && <div role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-4 font-bold">TESTMODUS: keine echte Bestellung, keine Zahlungspflicht. Nicht überweisen. Testdaten sind vorausgefüllt; bitte nur erfundene Daten verwenden.</div>}
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="text-sm font-bold">Kundentyp
              <select value={form.customer_type} onChange={(e) => setField('customer_type', e.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-3 py-3 bg-white">
                <option value="association">Verein</option>
                <option value="business">Unternehmen</option>
                <option value="private">Privatperson</option>
              </select>
            </label>
            <label className="text-sm font-bold">Land
              <select value={form.country_code} onChange={(e) => setField('country_code', e.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-3 py-3 bg-white">
                <option value="AT">Österreich</option>
                <option value="DE">Deutschland</option>
              </select>
            </label>
          </div>

          <label className="block text-sm font-bold">{form.customer_type === 'association' ? 'Vereinsname' : form.customer_type === 'business' ? 'Firmenname' : 'Name für die Rechnung'}
            <input required value={form.organization_name} onChange={(e) => setField('organization_name', e.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3" />
          </label>

          <div className="grid sm:grid-cols-2 gap-4">
            <label className="text-sm font-bold">Vorname Ansprechpartner
              <input required value={form.contact_first_name} onChange={(e) => setField('contact_first_name', e.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3" />
            </label>
            <label className="text-sm font-bold">Nachname Ansprechpartner
              <input required value={form.contact_last_name} onChange={(e) => setField('contact_last_name', e.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3" />
            </label>
          </div>

          {!BANK_TRANSFER_TEST_MODE && <label className="flex gap-3 items-start text-sm font-semibold">
            <input type="checkbox" checked={existingAccount} onChange={e => { setExistingAccount(e.target.checked); setField('account_password', ''); setField('organization_id', '') }} />
            Ich habe bereits ein Core4X-Konto und bin Owner dieser Organisation.
          </label>}
          {existingAccount && <div className="space-y-3 rounded-xl bg-[#F7F3E8] p-4">
            <p className="text-sm">Verwende deine Core4X-E-Mail und den exakten Organisationsnamen. Pro wird direkt für diese Organisation aktiviert.</p>
            <label className="block text-sm font-bold">Core4X-Passwort
              <input required type="password" autoComplete="current-password" value={form.account_password} onChange={e => setField('account_password', e.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3" />
            </label>
            <label className="block text-sm font-bold">Organisations-ID (nur bei mehreren gleichnamigen Organisationen)
              <input type="number" min="1" value={form.organization_id} onChange={e => setField('organization_id', e.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3" />
            </label>
          </div>}

          <div className="grid sm:grid-cols-2 gap-4">
            <label className="text-sm font-bold">E-Mail
              <input required type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3" />
            </label>
            <label className="text-sm font-bold">Telefon <span className="font-medium text-black/35">(optional)</span>
              <input value={form.phone} onChange={(e) => setField('phone', e.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3" />
            </label>
          </div>

          <label className="block text-sm font-bold">Rechnungsadresse
            <input required value={form.address_line1} onChange={(e) => setField('address_line1', e.target.value)} placeholder="Straße und Hausnummer" className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3" />
          </label>

          <div className="grid grid-cols-[.7fr_1.3fr] gap-4">
            <label className="text-sm font-bold">PLZ
              <input required value={form.postal_code} onChange={(e) => setField('postal_code', e.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3" />
            </label>
            <label className="text-sm font-bold">Ort
              <input required value={form.city} onChange={(e) => setField('city', e.target.value)} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3" />
            </label>
          </div>

          <label className="block text-sm font-bold">UID / USt-IdNr. <span className="font-medium text-black/35">(falls vorhanden)</span>
            <input value={form.vat_id} onChange={(e) => setField('vat_id', e.target.value.toUpperCase())} placeholder={form.country_code === 'DE' ? 'DE123456789' : 'ATU12345678'} className="mt-2 w-full rounded-xl border border-black/10 px-4 py-3 uppercase" />
          </label>

          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm leading-relaxed text-amber-950">
            126,00 € pro Jahr statt 180,00 € – 30 % Rabatt aktiv. Zahlung per Überweisung innerhalb von sieben Tagen. Pro wird sofort vorläufig freigeschaltet. Nach manueller Zahlungsbestätigung läuft die Jahreslizenz ab Bestellung weiter. Keine automatische Abbuchung.
          </div>

          <div className="rounded-2xl bg-[#F7F3E8] border border-black/5 p-4 text-sm leading-relaxed">
            <div className="font-black mb-1">Rechnungssteller</div>
            <div>Natascha Schmidt</div>
            <div>Friedrich-Schmolka-Straße 12</div>
            <div>2542 Kottingbrunn · Österreich</div>
          </div>

          <label className="flex gap-3 items-start text-sm font-semibold">
            <input type="checkbox" checked={form.billing_data_confirmed} onChange={(e) => setField('billing_data_confirmed', e.target.checked)} className="mt-1" />
            <span>Ich bestätige, dass die angegebenen Rechnungsdaten korrekt und vollständig sind.</span>
          </label>

          <label className="flex gap-3 items-start text-sm font-semibold">
            <input type="checkbox" checked={form.privacy_notice_acknowledged} onChange={(e) => setField('privacy_notice_acknowledged', e.target.checked)} className="mt-1" />
            <span>
              Ich habe die <a href={`${APP_LEGAL_BASE}/privacy.html`} target="_blank" rel="noreferrer" className="underline">Datenschutzhinweise</a> gelesen. Meine Angaben werden zur Zahlungsabwicklung, Bestellbearbeitung sowie zur Erstellung und Zusendung der Rechnung verarbeitet.
            </span>
          </label>

          {error && <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}

          <label className="flex gap-3 items-start text-sm font-semibold">
            <input required type="checkbox" checked={form.terms_accepted} onChange={e => setField('terms_accepted', e.target.checked)} className="mt-1" />
            <span>{BANK_TRANSFER_TEST_MODE ? 'Nur Test: Im Echtbetrieb lautet die Bestätigung: ' : ''}Ich bestelle Core4X Pro für ein Jahr um 126,00 € und akzeptiere die <a href={`${APP_LEGAL_BASE}/terms.html`} target="_blank" rel="noreferrer" className="underline">AGB</a>. Ich wünsche den sofortigen Beginn der Nutzung. Zahlung innerhalb von sieben Tagen; ohne Zahlungsbestätigung wird auf Basic zurückgestellt.</span>
          </label>
          <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#111318] text-white py-4 text-sm font-black uppercase tracking-wide disabled:opacity-50">
            {loading ? 'Bestellung wird gespeichert…' : BANK_TRANSFER_TEST_MODE ? 'Testbestellung starten – keine Zahlung' : 'Zahlungspflichtig bestellen – 126 € / Jahr'}
          </button>
          <p className="text-[11px] text-black/40 text-center">Die Überweisung führst du selbst aus. Deine Bestellnummer dient als Verwendungszweck.</p>
        </form>}
      </div>
    </div>
  )
}

const PreisCard: React.FC<{
  eyebrow: string
  title: string
  price: string
  cadence: string
  description: string
  features: string[]
  featured?: boolean
  badge?: string
  action: React.ReactNode
}> = ({ eyebrow, title, price, cadence, description, features: items, featured, badge, action }) => (
  <div className={`relative rounded-[1.75rem] p-6 md:p-7 flex flex-col ${featured ? 'bg-[#111318] text-white shadow-2xl border border-[#B5A47A]/40' : 'bg-white border border-black/5 shadow-sm'}`}>
    {badge && <div className="absolute right-5 top-5 rounded-full bg-[#B5A47A] px-3 py-1 text-[10px] font-black uppercase tracking-wide text-black">{badge}</div>}
    <div className={`text-[11px] font-black uppercase tracking-[0.18em] mb-2 ${featured ? 'text-[#D6C28B]' : 'text-black/35'}`}>{eyebrow}</div>
    <h3 className="text-2xl font-black tracking-tight pr-20">{title}</h3>
    <div className="mt-5 mb-5">
      <div className="text-4xl font-black tracking-[-0.04em]">{price}</div>
      <div className={`text-xs font-bold mt-1 ${featured ? 'text-white/40' : 'text-black/40'}`}>{cadence}</div>
    </div>
    <p className={`text-sm leading-relaxed mb-6 ${featured ? 'text-white/60' : 'text-black/55'}`}>{description}</p>
    <div className="space-y-2.5 mb-7 flex-1">
      {items.map((feature) => (
        <div key={feature} className={`flex items-start gap-3 rounded-xl px-3 py-2.5 ${featured ? 'bg-white/[0.055]' : 'bg-[#F7F3E8]'}`}>
          <span className="text-[#B5A47A] font-black">✓</span>
          <span className={`text-sm font-bold ${featured ? 'text-white/75' : 'text-black/65'}`}>{feature}</span>
        </div>
      ))}
    </div>
    {action}
  </div>
)

const Preise: React.FC = () => {
  const [checkoutPlan, setCheckoutPlan] = useState<StripePlan | null>(BANK_TRANSFER_TEST_MODE ? 'pro' : null)

  return (
  <section id="preise" className="py-24 px-5 bg-[#F7F3E8]">
    <div className="max-w-7xl mx-auto">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="text-xs font-black uppercase tracking-[0.18em] text-[#9A8A60] mb-3">Tarife & Preise</div>
        <h2 className="text-3xl md:text-5xl font-black tracking-[-0.04em]">Drei Tarife. Auf einen Blick.</h2>
        <p className="mt-5 text-black/50 font-medium">Basic für den Einstieg, Pro für den aktiven Vereinsbetrieb und Business für größere Strukturen.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-5 items-stretch">
        <PreisCard
          eyebrow="Basic"
          title="Einfach starten"
          price="0 €"
          cadence="dauerhaft kostenlos"
          description="Für kleine Vereine, Tests und einfache digitale Organisation."
          features={['Projekte', 'Kalender', 'Aufgaben', 'Umfragen', 'Grundfunktionen für Mitglieder']}
          action={<a href={APP_BASE} className="w-full py-4 rounded-xl bg-[#F0ECE1] text-black text-sm font-black uppercase tracking-wide text-center">Kostenlos starten</a>}
        />

        <PreisCard
          eyebrow="Pro"
          title="Für aktive Vereine"
          price="126 €"
          cadence="pro Jahr · statt 180 €"
          description="Der Haupttarif für Vereine, die Core4X regelmäßig operativ einsetzen."
          features={['Alle Basic-Funktionen', 'Mitglieder & Rollen', 'Kernteam & Einkauf', 'Rechnungen & Belege', 'Boniersystem / POS', 'Auswertungen & Archiv']}
          featured
          badge="30 % Rabatt · 54 € sparen"
          action={<CheckoutButton plan="pro" light onCheckout={setCheckoutPlan}>Pro kaufen</CheckoutButton>}
        />

        <PreisCard
          eyebrow="Business"
          title="Für größere Strukturen"
          price="59 €"
          cadence="pro Monat"
          description="Für Organisationen mit erweiterten Anforderungen, mehreren Bereichen oder zusätzlicher Betreuung."
          features={['Alle Pro-Funktionen', 'Erweiterte Rechte & Strukturen', 'Mehrere Organisationsbereiche', 'Erweiterte Auswertungen', 'Priorisierte Betreuung']}
          badge="Coming soon"
          action={<div className="w-full py-4 rounded-xl bg-[#F0ECE1] text-black/45 text-sm font-black uppercase tracking-wide text-center cursor-not-allowed">Coming soon</div>}
        />
      </div>

      <div className="mt-6 rounded-[1.75rem] bg-[#111318] text-white p-6 md:p-8 border border-[#B5A47A]/30 shadow-xl">
        <div className="grid lg:grid-cols-[1.15fr_.85fr] gap-8 items-center">
          <div>
            <div className="inline-flex rounded-full bg-[#B5A47A] text-black px-3 py-1 text-[10px] font-black uppercase tracking-wide mb-4">48h Event Pass</div>
            <h3 className="text-2xl md:text-3xl font-black tracking-tight">Ein Event. 48 Stunden. Volle Event-Funktionen.</h3>
            <p className="mt-3 text-white/60 text-sm leading-relaxed max-w-2xl">Für einzelne Veranstaltungen ohne Jahresbindung – inklusive Boniersystem, Tische, Artikel, Zahlungen und Tagesübersicht.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {['Boniersystem / POS', 'Tische & Artikel', 'Zahlungen', 'Tagesübersicht', '48h Freischaltung'].map((item) => (
                <span key={item} className="px-3 py-2 rounded-xl bg-white/[0.06] border border-white/10 text-xs font-bold text-white/75">✓ {item}</span>
              ))}
            </div>
          </div>
          <div className="lg:text-right">
            <div className="text-[11px] font-black uppercase tracking-[0.18em] text-[#D6C28B]">Einmaliger Event-Tarif</div>
            <div className="text-4xl font-black tracking-[-0.04em] mt-2">60 €</div>
            <div className="text-xs text-white/40 font-bold mt-1">keine Jahresbindung</div>
            <div className="mt-5 max-w-sm lg:ml-auto"><CheckoutButton plan="event48" light onCheckout={setCheckoutPlan}>48h Pass kaufen</CheckoutButton></div>
          </div>
        </div>
      </div>

      <div className="mt-8 rounded-2xl bg-white border border-black/5 p-5 md:p-6 flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
        <div>
          <div className="font-black">Sicher bezahlen über Stripe</div>
          <div className="text-sm text-black/50 mt-1">Im Checkout können – abhängig von Land und Verfügbarkeit – Karte, Apple Pay, Google Pay, PayPal, EPS, SEPA und weitere Verfahren angeboten werden.</div>
        </div>
        <div className="flex flex-wrap gap-2 text-[11px] font-black uppercase tracking-wide text-black/45">
          {['Visa', 'Mastercard', 'Apple Pay', 'Google Pay', 'PayPal', 'EPS', 'SEPA'].map((item) => <span key={item} className="px-3 py-2 rounded-lg bg-[#F7F3E8]">{item}</span>)}
        </div>
      </div>
    </div>
    {checkoutPlan && <PurchaseModal plan={checkoutPlan} onClose={() => setCheckoutPlan(null)} />}
  </section>
  )
}

const comparisonRows = [
  ['Projekte, Kalender, Aufgaben', '✓', '✓', '✓'],
  ['Umfragen', '✓', '✓', '✓'],
  ['Mitglieder & Rollen', 'Basis', '✓', '✓'],
  ['Rechnungen & Belege', '–', '✓', '✓'],
  ['Boniersystem / POS', 'Limitiert', '✓', '✓'],
  ['Auswertungen & Archiv', 'Basis', '✓', 'Erweitert'],
  ['Laufzeit', 'Unbegrenzt', '1 Jahr', 'Flexibel'],
]

const Vergleich: React.FC = () => (
  <section id="vergleich" className="py-24 px-5 bg-white">
    <div className="max-w-7xl mx-auto">
      <div className="mb-10">
        <div className="text-xs font-black uppercase tracking-[0.18em] text-[#9A8A60] mb-3">Direkter Tarifvergleich</div>
        <h2 className="text-3xl md:text-5xl font-black tracking-[-0.04em]">Basic, Pro und Business direkt nebeneinander.</h2>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-black/5">
        <table className="w-full min-w-[680px] text-sm">
          <thead className="bg-[#111318] text-white">
            <tr>
              <th className="text-left p-4 font-black">Funktion</th>
              <th className="p-4 font-black">Basic</th>
              <th className="p-4 font-black text-[#D6C28B]">Pro</th>
              <th className="p-4 font-black">Business</th>
            </tr>
          </thead>
          <tbody>
            {comparisonRows.map((row, index) => (
              <tr key={row[0]} className={index % 2 ? 'bg-[#FAF8F2]' : 'bg-white'}>
                {row.map((cell, cellIndex) => (
                  <td key={`${row[0]}-${cellIndex}`} className={`p-4 border-t border-black/5 ${cellIndex === 0 ? 'font-bold text-left' : 'text-center text-black/60'}`}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm text-black/45">Der 48h Event Pass ist bewusst separat dargestellt, weil er kein dauerhafter Vereinstarif, sondern eine zeitlich begrenzte Event-Freischaltung ist.</p>
    </div>
  </section>
)

const Zukunft: React.FC = () => (
  <section className="py-24 px-5 bg-[#111318] text-white overflow-hidden">
    <div className="max-w-7xl mx-auto grid lg:grid-cols-[.95fr_1.05fr] gap-12 items-center">
      <div>
        <div className="text-xs font-black uppercase tracking-[0.18em] text-[#D6C28B] mb-3">Plattformgedanke</div>
        <h2 className="text-3xl md:text-5xl font-black tracking-[-0.04em]">Eine Basis für unterschiedliche Vereinswelten.</h2>
        <p className="mt-5 text-white/55 leading-relaxed">Core4X wird modular weiterentwickelt. Sport, Veranstaltungen, Projektarbeit, Verwaltung und Kommunikation sollen auf derselben technischen Basis zusammenspielen.</p>
      </div>
      <div className="relative">
        <div className="absolute -inset-8 bg-[#B5A47A]/15 blur-3xl rounded-full" />
        <img src="/core4x-future-plan.png" alt="Core4X Plattformübersicht" className="relative rounded-[1.75rem] border border-white/10 shadow-2xl w-full" loading="lazy" />
      </div>
    </div>
  </section>
)

const faqItems = [
  ['Kann ich kostenlos starten?', 'Ja. Basic ist für den Einstieg vorgesehen und kann ohne Jahreslizenz genutzt werden.'],
  ['Was kostet Core4X Pro?', 'Der Einführungspreis beträgt 126 € pro Jahr statt regulär 180 €. Das entspricht einem Rabatt von 30 % (54 €).'],
  ['Was kostet Business?', 'Business kostet 59 € pro Monat und richtet sich an größere Organisationen mit erweiterten Strukturen.'],
  ['Was ist der 48h Event Pass?', 'Der 48h Event Pass kostet einmalig 60 € und schaltet die Eventfunktionen für 48 Stunden frei.'],
  ['Welche Zahlungsarten gibt es?', 'Der Checkout wird über Stripe abgewickelt. Je nach Land und Verfügbarkeit können unter anderem Karten, Apple Pay, Google Pay, PayPal, EPS und SEPA angeboten werden.'],
]

const FAQ: React.FC = () => (
  <section id="faq" className="py-24 px-5 bg-[#F7F3E8]">
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <div className="text-xs font-black uppercase tracking-[0.18em] text-[#9A8A60] mb-3">FAQ</div>
        <h2 className="text-3xl md:text-5xl font-black tracking-[-0.04em]">Kurz erklärt.</h2>
      </div>
      <div className="space-y-3">
        {faqItems.map(([question, answer]) => (
          <details key={question} className="group bg-white rounded-2xl border border-black/5 p-5">
            <summary className="cursor-pointer font-black list-none flex justify-between gap-4">{question}<span className="text-[#A9986D]">+</span></summary>
            <p className="mt-3 text-sm text-black/55 leading-relaxed max-w-3xl">{answer}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
)

const App: React.FC = () => {
  const [showImpressum, setShowImpressum] = useState(false)
  const [showDatenschutz, setShowDatenschutz] = useState(false)
  const [productPrivacy, setProductPrivacy] = useState<ProductKey | null>(null)

  return (
    <div className="min-h-screen overflow-x-hidden">
      <Nav />
      <Hero />
      <DownloadUpdate />
      <Products onPrivacy={setProductPrivacy} />
      <Preise />
      <Features />
      <Vergleich />
      <Zukunft />
      <FAQ />

      <footer className="py-10 px-5 border-t border-black/5 bg-white">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-5 text-center md:text-left">
          <div className="flex items-center gap-3">
            <img src={BRAND_ICON} alt="Core4X" className="h-9 w-9 rounded-lg object-contain" />
            <div className="text-lg font-black">Core<span className="text-[#B5A47A]">4X</span></div>
          </div>
          <div className="text-xs text-black/35 font-medium">{new Date().getFullYear()} Core4X. Alle Rechte vorbehalten.</div>
          <div className="flex flex-wrap justify-center gap-5">
            <button onClick={() => setShowImpressum(true)} className="text-xs font-semibold text-black/45 hover:text-black">Impressum</button>
            <button onClick={() => scrollToSection('products')} className="text-xs font-semibold text-black/45 hover:text-black">Weitere Produkte</button>
            <button onClick={() => setShowDatenschutz(true)} className="text-xs font-semibold text-black/45 hover:text-black">Datenschutz</button>
            <a href={`${APP_LEGAL_BASE}/terms.html`} target="_blank" rel="noreferrer" className="text-xs font-semibold text-black/45 hover:text-black">Nutzungsbedingungen</a>
            <a href="/account-deletion.html" className="text-xs font-semibold text-black/45 hover:text-black">Konto löschen</a>
          </div>
        </div>
      </footer>

      {showImpressum && (
        <Modal title="Impressum" onClose={() => setShowImpressum(false)}>
          <p className="font-bold">Medieninhaber und Betreiber</p>
          <p>Natascha Schmidt<br />Friedrich-Schmolka-Straße 12<br />2542 Kottingbrunn<br />Österreich</p>
          <p>E-Mail: office@core4xapp.com</p>
          <p>Entwicklung, Bereitstellung und Betrieb der Softwareplattform Core4X für Vereins-, Community-, Projekt-, Kommunikations-, Verwaltungs- und POS-Funktionen.</p>
          <p><a href={`${APP_LEGAL_BASE}/imprint.html`} target="_blank" rel="noreferrer" className="font-bold underline">Vollständiges Impressum öffnen</a></p>
        </Modal>
      )}

      {showDatenschutz && (
        <Modal title="Datenschutzerklärung" onClose={() => setShowDatenschutz(false)}>
          <p>Die vollständigen Informationen zu Zwecken, Rechtsgrundlagen, Empfängern, Speicherfristen und Betroffenenrechten findest du in der aktuellen Core4X-Datenschutzerklärung.</p>
          <p><a href={`${APP_LEGAL_BASE}/privacy.html`} target="_blank" rel="noreferrer" className="font-bold underline">Vollständige Datenschutzerklärung öffnen</a></p>
        </Modal>
      )}

      {productPrivacy === 'partyplaner' && (
        <Modal title="Datenschutz – Partyplaner by Core4X" onClose={() => setProductPrivacy(null)}>
          <p className="font-bold">Stand: 1. Oktober 2026</p>
          <p>Partyplaner by Core4X ist eine eigenständige Planungshilfe für Feiern und Veranstaltungen.</p>
          <p className="font-bold">Welche Daten verarbeitet die App?</p>
          <p>Die App benötigt kein Benutzerkonto. Eingaben wie Gästezahl, Veranstaltungsdauer, ausgewählte Getränke, Speisen und eigene Artikel werden für die Berechnung innerhalb der App verwendet und nicht an einen Core4X-Server übertragen.</p>
          <p className="font-bold">Keine Weitergabe von Planungsdaten</p>
          <p>Die im Partyplaner eingegebenen Planungsdaten werden von Core4X nicht verkauft und nicht zu Werbezwecken an Dritte weitergegeben.</p>
          <p className="font-bold">Externe Dienste und Links</p>
          <p>Wenn du aus dem Partyplaner einen externen Link öffnest, zum Beispiel zur Core4X-Webseite oder zu Google Play, gelten für den aufgerufenen Dienst dessen eigene Datenschutzbestimmungen. Google kann im Rahmen von Play Store, Installation und Gerätebetrieb eigene technische Daten verarbeiten.</p>
          <p className="font-bold">Verantwortlicher und Kontakt</p>
          <p>Natascha Schmidt<br />Friedrich-Schmolka-Straße 12<br />2542 Kottingbrunn · Österreich<br />E-Mail: office@core4xapp.com</p>
          <p>Bei späteren Versionen mit zusätzlichen Online-Funktionen wird diese Datenschutzerklärung entsprechend aktualisiert.</p>
        </Modal>
      )}
    </div>
  )
}

export default App

