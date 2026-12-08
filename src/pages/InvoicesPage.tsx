import { useState } from 'react'
import { Download, FileText, Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import type { InvoiceRecord } from '../data/seedDemoWorkspace'
import { readJson, writeJson } from '../lib/storage'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { PageShell } from '../components/layout/PageShell'

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

export function InvoicesPage() {
  const { notify, isMobileShell } = useApp()
  const navigate = useNavigate()
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(
    () => readJson<InvoiceRecord[]>('accounting.invoices', [], (v): v is InvoiceRecord[] => Array.isArray(v)) || [],
  )
  const [open, setOpen] = useState(false)
  const [invoiceNumber, setInvoiceNumber] = useState('')
  const [clientCompany, setClientCompany] = useState('Yokohama India Pvt. Ltd.')
  const [workSite, setWorkSite] = useState('Bahadurgarh Plant · Site A')
  const [billingPeriod, setBillingPeriod] = useState('Dec 2026')
  const [amount, setAmount] = useState('')
  const [dueDate, setDueDate] = useState('2026-12-25')

  const handleAdd = () => {
    if (!invoiceNumber.trim() || !amount) return
    const next: InvoiceRecord = {
      id: `inv-${Date.now().toString(36)}`,
      invoiceNumber: invoiceNumber.trim().toUpperCase(),
      clientCompany,
      workSite,
      billingPeriod,
      amount: Number(amount) || 0,
      dueDate,
      status: 'pending',
    }
    const updated = [next, ...invoices]
    setInvoices(updated)
    writeJson('accounting.invoices', updated)
    setOpen(false)
    setInvoiceNumber('')
    setAmount('')
    notify({ tone: 'success', title: 'Invoice created', description: `${next.invoiceNumber} added.` })
  }

  const markPaid = (id: string) => {
    const updated = invoices.map((inv) => (inv.id === id ? { ...inv, status: 'paid' as const } : inv))
    setInvoices(updated)
    writeJson('accounting.invoices', updated)
  }

  const handleExportCsv = () => {
    const rows = [
      ['Invoice Number', 'Client Company', 'Work Site', 'Billing Period', 'Amount (INR)', 'Due Date', 'Status'],
      ...invoices.map((i) => [i.invoiceNumber, i.clientCompany, i.workSite, i.billingPeriod, i.amount, i.dueDate, i.status]),
    ]
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'yokohama-invoices.csv'
    link.click()
    URL.revokeObjectURL(url)
    notify({ tone: 'success', title: 'Invoices exported', description: `${invoices.length} invoice records downloaded.` })
  }

  return (
    <PageShell
      title="Invoices & Billing"
      description="Create client invoices, track payment status and keep billing cycles consistent across companies and sites."
      crumbs={[{ label: 'Accounting & Compliance' }, { label: 'Invoices & Billing' }]}
      icon={<FileText className="h-6 w-6" />}
    >
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <Button variant="primary" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Create Invoice
        </Button>
        <Button variant="secondary" onClick={handleExportCsv}>
          <Download className="h-4 w-4 mr-2" /> Export CSV
        </Button>
        <Button onClick={() => navigate('/accounting')}>Back to Overview</Button>
      </div>

      {isMobileShell ? (
        <div className="space-y-2.5">
          {invoices.map((inv) => (
            <Card key={inv.id} className="p-3.5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{inv.invoiceNumber}</p>
                  <p className="text-xs text-muted truncate">{inv.clientCompany} · {inv.workSite}</p>
                </div>
                <Badge tone={inv.status === 'paid' ? 'sage' : inv.status === 'pending' ? 'gold' : 'danger'} dot>
                  {inv.status}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-muted">{inv.billingPeriod} · Due {inv.dueDate}</span>
                <span className="font-display text-sm font-bold text-ink">{formatINR(inv.amount)}</span>
              </div>
              {inv.status !== 'paid' && (
                <div className="pt-1.5 border-t border-line/70 flex justify-end">
                  <Button size="sm" variant="primary" onClick={() => { markPaid(inv.id); notify({ tone: 'success', title: 'Invoice marked paid', description: `${inv.invoiceNumber} updated.` }) }}>
                    Mark Paid
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      ) : (
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-shell">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Client & Work Site</th>
                <th>Period</th>
                <th>Amount</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="font-semibold text-ink">{inv.invoiceNumber}</td>
                  <td>
                    <div className="text-sm text-ink">{inv.clientCompany}</div>
                    <div className="text-xs text-muted">{inv.workSite}</div>
                  </td>
                  <td>{inv.billingPeriod}</td>
                  <td className="font-semibold text-ink">{formatINR(inv.amount)}</td>
                  <td className="text-xs text-muted whitespace-nowrap">{inv.dueDate}</td>
                  <td>
                    <Badge tone={inv.status === 'paid' ? 'sage' : inv.status === 'pending' ? 'gold' : 'danger'} dot>
                      {inv.status}
                    </Badge>
                  </td>
                  <td>
                    {inv.status !== 'paid' && (
                      <Button size="sm" variant="ghost" onClick={() => markPaid(inv.id)}>
                        Mark Paid
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Create Client Invoice"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAdd} disabled={!invoiceNumber.trim() || !amount}>Save Invoice</Button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Invoice Number *</label>
            <Input placeholder="INV-2026-115" value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Client Company</label>
            <Input value={clientCompany} onChange={(e) => setClientCompany(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Work Site</label>
            <Input value={workSite} onChange={(e) => setWorkSite(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">Billing Period</label>
              <Input value={billingPeriod} onChange={(e) => setBillingPeriod(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">Amount (₹) *</label>
              <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Due Date</label>
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
        </div>
      </Modal>
    </PageShell>
  )
}
