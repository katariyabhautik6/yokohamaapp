import { useState } from 'react'
import { ArrowRight, BookOpen, ChevronRight, Download, FileText, FolderCheck, Percent, Plus, Receipt, ShieldCheck, Trash2, Wallet } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import type { ComplianceDocRecord, GstRecord, InvoiceRecord, PfEsicRecord } from '../data/seedDemoWorkspace'
import { readJson, writeJson } from '../lib/storage'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { PageShell } from '../components/layout/PageShell'

interface PaymentRecord {
  id: string
  reference: string
  party: string
  date: string
  amount: number
  mode: 'NEFT' | 'RTGS' | 'UPI' | 'Cheque'
}

interface ExpenseRecord {
  id: string
  title: string
  category: string
  workSite: string
  date: string
  amount: number
}

const DEFAULT_PAYMENTS: PaymentRecord[] = [
  { id: 'pay-1', reference: 'INV-2026-1101', party: 'Yokohama India Pvt. Ltd.', date: '2026-11-28', amount: 420000, mode: 'NEFT' },
  { id: 'pay-2', reference: 'INV-2026-1102', party: 'Yokohama Dahej Operations', date: '2026-12-01', amount: 285000, mode: 'RTGS' },
]

const DEFAULT_EXPENSES: ExpenseRecord[] = [
  { id: 'exp-1', title: 'Safety Helmets & PPE Kit Batch', category: 'Site Safety', workSite: 'Bahadurgarh Plant · Site A', date: '2026-11-26', amount: 24500 },
  { id: 'exp-2', title: 'Canteen & Ration Advance', category: 'Worker Welfare', workSite: 'Dahej Plant · Gate 2', date: '2026-12-01', amount: 18200 },
]

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

export function AccountingOverviewPage() {
  const { isMobileShell, notify } = useApp()
  const navigate = useNavigate()
  const invoices = readJson<InvoiceRecord[]>('accounting.invoices', [], (v): v is InvoiceRecord[] => Array.isArray(v)) || []
  const gst = readJson<GstRecord[]>('accounting.gst', [], (v): v is GstRecord[] => Array.isArray(v)) || []
  const pfEsic = readJson<PfEsicRecord[]>('accounting.pfEsic', [], (v): v is PfEsicRecord[] => Array.isArray(v)) || []
  const docs = readJson<ComplianceDocRecord[]>('accounting.compliance', [], (v): v is ComplianceDocRecord[] => Array.isArray(v)) || []

  const [payments, setPayments] = useState<PaymentRecord[]>(
    () => readJson<PaymentRecord[]>('accounting.payments', DEFAULT_PAYMENTS) || DEFAULT_PAYMENTS,
  )
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(
    () => readJson<ExpenseRecord[]>('accounting.expenses', DEFAULT_EXPENSES) || DEFAULT_EXPENSES,
  )

  const [payOpen, setPayOpen] = useState(false)
  const [payRef, setPayRef] = useState('')
  const [payParty, setPayParty] = useState('Yokohama India Pvt. Ltd.')
  const [payAmount, setPayAmount] = useState('')
  const [payMode, setPayMode] = useState<PaymentRecord['mode']>('NEFT')

  const [expOpen, setExpOpen] = useState(false)
  const [expTitle, setExpTitle] = useState('')
  const [expCategory, setExpCategory] = useState('Site Operations')
  const [expSite, setExpSite] = useState('Bahadurgarh Plant · Site A')
  const [expAmount, setExpAmount] = useState('')

  const handleAddPayment = () => {
    if (!payRef.trim() || !payAmount) return
    const next: PaymentRecord = {
      id: `pay-${Date.now().toString(36)}`,
      reference: payRef.trim().toUpperCase(),
      party: payParty.trim(),
      date: new Date().toISOString().split('T')[0],
      amount: Number(payAmount) || 0,
      mode: payMode,
    }
    const updated = [next, ...payments]
    setPayments(updated)
    writeJson('accounting.payments', updated)
    setPayOpen(false)
    setPayRef('')
    setPayAmount('')
    notify({ tone: 'success', title: 'Payment recorded', description: `${next.reference} (${formatINR(next.amount)}) saved.` })
  }

  const handleAddExpense = () => {
    if (!expTitle.trim() || !expAmount) return
    const next: ExpenseRecord = {
      id: `exp-${Date.now().toString(36)}`,
      title: expTitle.trim(),
      category: expCategory.trim(),
      workSite: expSite.trim(),
      date: new Date().toISOString().split('T')[0],
      amount: Number(expAmount) || 0,
    }
    const updated = [next, ...expenses]
    setExpenses(updated)
    writeJson('accounting.expenses', updated)
    setExpOpen(false)
    setExpTitle('')
    setExpAmount('')
    notify({ tone: 'success', title: 'Expense recorded', description: `${next.title} (${formatINR(next.amount)}) saved.` })
  }

  const handleDeletePayment = (id: string) => {
    const updated = payments.filter((p) => p.id !== id)
    setPayments(updated)
    writeJson('accounting.payments', updated)
    notify({ tone: 'info', title: 'Payment record removed' })
  }

  const handleDeleteExpense = (id: string) => {
    const updated = expenses.filter((e) => e.id !== id)
    setExpenses(updated)
    writeJson('accounting.expenses', updated)
    notify({ tone: 'info', title: 'Expense record removed' })
  }

  const handleExportFinancialReport = () => {
    const rows = [
      ['Type', 'Reference / Title', 'Party / Category', 'Date', 'Amount (INR)', 'Mode / Site'],
      ...invoices.map((i) => ['Invoice', i.invoiceNumber, i.clientCompany, i.dueDate, i.amount, i.status]),
      ...payments.map((p) => ['Payment Received', p.reference, p.party, p.date, p.amount, p.mode]),
      ...expenses.map((e) => ['Expense', e.title, e.category, e.date, e.amount, e.workSite]),
    ]
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `yokohama-financial-report.csv`
    link.click()
    URL.revokeObjectURL(url)
    notify({ tone: 'success', title: 'Financial Report Exported', description: 'Downloaded Invoices, Payments & Expenses CSV.' })
  }

  const totalBilled = invoices.reduce((sum, i) => sum + i.amount, 0)
  const pendingGst = gst.filter((g) => g.status !== 'filed').length
  const pendingPf = pfEsic.filter((p) => p.status === 'pending').length
  const expiringOrExpired = docs.filter((d) => d.status !== 'valid').length

  return (
    <PageShell
      title="Accounting Overview"
      description="Invoices, statutory records and compliance documents organised for the accounts team."
      crumbs={[{ label: 'Accounting & Compliance' }, { label: 'Accounting Overview' }]}
      icon={<BookOpen className="h-6 w-6" />}
    >
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <Button variant="primary" size="sm" onClick={() => setPayOpen(true)}>
          <Plus className="h-4 w-4 mr-1.5" /> Add Payment
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setExpOpen(true)}>
          <Plus className="h-4 w-4 mr-1.5" /> Add Expense
        </Button>
        <Button variant="secondary" size="sm" onClick={handleExportFinancialReport}>
          <Download className="h-4 w-4 mr-1.5" /> Financial Report CSV
        </Button>
      </div>

      <div className={`grid gap-3 mb-5 ${isMobileShell ? 'grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6'}`}>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-faint">Total Billed</p>
          <p className="mt-1 font-display text-2xl font-bold text-ink">{formatINR(totalBilled)}</p>
          <p className="mt-2 text-xs text-muted">{invoices.length} invoices tracked</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-faint">GST Returns</p>
          <p className="mt-1 font-display text-2xl font-bold text-ink">{gst.length}</p>
          <p className="mt-2 text-xs text-gold">{pendingGst} due / draft</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-faint">PF & ESIC Challans</p>
          <p className="mt-1 font-display text-2xl font-bold text-ink">{pfEsic.length}</p>
          <p className="mt-2 text-xs text-muted">{pendingPf} pending filing</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-faint">Compliance Docs</p>
          <p className="mt-1 font-display text-2xl font-bold text-ink">{docs.length}</p>
          <p className="mt-2 text-xs text-danger">{expiringOrExpired} need renewal</p>
        </Card>
      </div>

      {/* Accounting Directory List (Matched to Photo 2 Screen 10 & Photo 3 Screen 16) */}
      <Card className="divide-y divide-line/60 mb-5">
        {[
          { label: 'Invoices & Billing', desc: `${invoices.length} client invoices tracked`, icon: FileText, tone: 'bg-sky-soft text-sky', onClick: () => navigate('/accounting/invoices') },
          { label: 'Payment Records', desc: `${payments.length} receipts recorded`, icon: Wallet, tone: 'bg-sage-soft text-sage', onClick: () => setPayOpen(true) },
          { label: 'Expense Records', desc: `${expenses.length} site & welfare expenses`, icon: Receipt, tone: 'bg-danger/10 text-danger', onClick: () => setExpOpen(true) },
          { label: 'GST, PF & ESIC Returns', desc: `${gst.length} GST · ${pfEsic.length} PF/ESIC challans`, icon: Percent, tone: 'bg-plum/15 text-plum', onClick: () => navigate('/accounting/gst') },
          { label: 'Financial Reports CSV', desc: 'Export combined invoices, payments & expenses', icon: Download, tone: 'bg-brand-soft text-brand', onClick: handleExportFinancialReport },
        ].map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-canvas/50"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{item.label}</p>
                  <p className="text-[11px] text-muted truncate">{item.desc}</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-faint shrink-0" />
            </button>
          )
        })}
      </Card>

      <div className={`grid gap-5 ${isMobileShell ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-brand" />
              <h2 className="font-display text-base font-semibold text-ink">Recent Invoices</h2>
            </div>
            <Button size="sm" variant="ghost" onClick={() => navigate('/accounting/invoices')}>
              Open Invoices <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </div>
          {invoices.slice(0, 3).map((inv) => (
            <div key={inv.id} className="flex items-center justify-between rounded-xl border border-line bg-canvas/50 px-3 py-2.5 text-xs">
              <div>
                <p className="font-semibold text-ink">{inv.invoiceNumber} · {inv.clientCompany}</p>
                <p className="text-muted">{inv.billingPeriod} · Due {inv.dueDate}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-ink">{formatINR(inv.amount)}</p>
                <Badge tone={inv.status === 'paid' ? 'sage' : inv.status === 'pending' ? 'gold' : 'danger'}>
                  {inv.status}
                </Badge>
              </div>
            </div>
          ))}
        </Card>

        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderCheck className="h-4 w-4 text-brand" />
              <h2 className="font-display text-base font-semibold text-ink">Statutory & Compliance Shortcuts</h2>
            </div>
          </div>
          <div className={`grid gap-2 ${isMobileShell ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'}`}>
            <Button variant="secondary" size="sm" onClick={() => navigate('/accounting/gst')}>
              <Percent className="h-3.5 w-3.5 mr-1.5" /> GST Records
            </Button>
            <Button variant="secondary" size="sm" onClick={() => navigate('/accounting/pf-esic')}>
              <ShieldCheck className="h-3.5 w-3.5 mr-1.5" /> PF & ESIC
            </Button>
            <Button variant="secondary" size="sm" onClick={() => navigate('/accounting/compliance')}>
              <FolderCheck className="h-3.5 w-3.5 mr-1.5" /> Compliance
            </Button>
          </div>
          {docs.map((doc) => (
            <div key={doc.id} className="flex items-center justify-between rounded-xl border border-line bg-canvas/50 px-3 py-2.5 text-xs">
              <div className="min-w-0">
                <p className="font-semibold text-ink truncate">{doc.title}</p>
                <p className="text-muted truncate">{doc.workSite} · Exp: {doc.expiryDate}</p>
              </div>
              <Badge tone={doc.status === 'valid' ? 'sage' : doc.status === 'expiring-soon' ? 'gold' : 'danger'}>
                {doc.status}
              </Badge>
            </div>
          ))}
        </Card>
      </div>

      {/* Payment Records & Expense Records */}
      <div className={`grid gap-5 mt-5 ${isMobileShell ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-sage" />
              <h2 className="font-display text-base font-semibold text-ink">Payment Records ({payments.length})</h2>
            </div>
            <Button size="sm" variant="soft" onClick={() => setPayOpen(true)}>
              <Plus className="h-3.5 w-3.5 mr-1" /> Add Payment
            </Button>
          </div>
          {payments.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-2 rounded-xl border border-line bg-canvas/50 px-3 py-2.5 text-xs">
              <div className="min-w-0">
                <p className="font-semibold text-ink truncate">{p.reference} · {p.party}</p>
                <p className="text-muted">{p.date} · Mode: {p.mode}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-display text-sm font-bold text-sage">{formatINR(p.amount)}</span>
                <button type="button" onClick={() => handleDeletePayment(p.id)} className="text-danger hover:opacity-80" aria-label="Delete payment">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </Card>

        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Receipt className="h-4 w-4 text-brand" />
              <h2 className="font-display text-base font-semibold text-ink">Expense Records ({expenses.length})</h2>
            </div>
            <Button size="sm" variant="soft" onClick={() => setExpOpen(true)}>
              <Plus className="h-3.5 w-3.5 mr-1" /> Add Expense
            </Button>
          </div>
          {expenses.map((ex) => (
            <div key={ex.id} className="flex items-center justify-between gap-2 rounded-xl border border-line bg-canvas/50 px-3 py-2.5 text-xs">
              <div className="min-w-0">
                <p className="font-semibold text-ink truncate">{ex.title}</p>
                <p className="text-muted truncate">{ex.category} · {ex.workSite} · {ex.date}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-display text-sm font-bold text-danger">-{formatINR(ex.amount)}</span>
                <button type="button" onClick={() => handleDeleteExpense(ex.id)} className="text-danger hover:opacity-80" aria-label="Delete expense">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </Card>
      </div>

      {/* Add Payment Modal */}
      <Modal open={payOpen} onClose={() => setPayOpen(false)} title="Record Payment" size="sm" footer={<><Button variant="secondary" onClick={() => setPayOpen(false)}>Cancel</Button><Button variant="primary" onClick={handleAddPayment}>Save Payment</Button></>}>
        <div className="space-y-3">
          <Input placeholder="Invoice / Payment Reference (e.g. INV-2026-1201)" value={payRef} onChange={(e) => setPayRef(e.target.value)} />
          <Input placeholder="Client / Party Name" value={payParty} onChange={(e) => setPayParty(e.target.value)} />
          <Input type="number" placeholder="Amount (INR)" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} />
          <select value={payMode} onChange={(e) => setPayMode(e.target.value as PaymentRecord['mode'])} className="h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink">
            <option value="NEFT">NEFT</option>
            <option value="RTGS">RTGS</option>
            <option value="UPI">UPI</option>
            <option value="Cheque">Cheque</option>
          </select>
        </div>
      </Modal>

      {/* Add Expense Modal */}
      <Modal open={expOpen} onClose={() => setExpOpen(false)} title="Add Expense Record" size="sm" footer={<><Button variant="secondary" onClick={() => setExpOpen(false)}>Cancel</Button><Button variant="primary" onClick={handleAddExpense}>Save Expense</Button></>}>
        <div className="space-y-3">
          <Input placeholder="Expense Title (e.g. Safety Gear Batch)" value={expTitle} onChange={(e) => setExpTitle(e.target.value)} />
          <Input placeholder="Category (e.g. Site Safety, Welfare)" value={expCategory} onChange={(e) => setExpCategory(e.target.value)} />
          <Input placeholder="Work Site" value={expSite} onChange={(e) => setExpSite(e.target.value)} />
          <Input type="number" placeholder="Amount (INR)" value={expAmount} onChange={(e) => setExpAmount(e.target.value)} />
        </div>
      </Modal>
    </PageShell>
  )
}
