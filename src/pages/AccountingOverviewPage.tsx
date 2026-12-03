import { ArrowRight, BookOpen, FileText, FolderCheck, Percent, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { ComplianceDocRecord, GstRecord, InvoiceRecord, PfEsicRecord } from '../data/seedDemoWorkspace'
import { readJson } from '../lib/storage'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { PageShell } from '../components/layout/PageShell'

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

export function AccountingOverviewPage() {
  const navigate = useNavigate()
  const invoices = readJson<InvoiceRecord[]>('accounting.invoices', [], (v): v is InvoiceRecord[] => Array.isArray(v)) || []
  const gst = readJson<GstRecord[]>('accounting.gst', [], (v): v is GstRecord[] => Array.isArray(v)) || []
  const pfEsic = readJson<PfEsicRecord[]>('accounting.pfEsic', [], (v): v is PfEsicRecord[] => Array.isArray(v)) || []
  const docs = readJson<ComplianceDocRecord[]>('accounting.compliance', [], (v): v is ComplianceDocRecord[] => Array.isArray(v)) || []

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
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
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

      <div className="grid gap-5 lg:grid-cols-2">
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
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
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
    </PageShell>
  )
}
