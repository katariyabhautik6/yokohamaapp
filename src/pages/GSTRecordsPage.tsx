import { useState } from 'react'
import { Download, Percent, Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import type { GstRecord } from '../data/seedDemoWorkspace'
import { readJson, writeJson } from '../lib/storage'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

export function GSTRecordsPage() {
  const { notify, isMobileShell } = useApp()
  const navigate = useNavigate()
  const [records, setRecords] = useState<GstRecord[]>(
    () => readJson<GstRecord[]>('accounting.gst', [], (v): v is GstRecord[] => Array.isArray(v)) || [],
  )
  const [open, setOpen] = useState(false)
  const [period, setPeriod] = useState('Dec 2026')
  const [returnType, setReturnType] = useState<'GSTR-1' | 'GSTR-3B'>('GSTR-1')
  const [company, setCompany] = useState('Yokohama India Pvt. Ltd.')
  const [taxableValue, setTaxableValue] = useState('')
  const [dueDate, setDueDate] = useState('2027-01-11')

  const handleAdd = () => {
    const val = Number(taxableValue) || 0
    if (!period.trim() || val <= 0) return
    const next: GstRecord = {
      id: `gst-${Date.now().toString(36)}`,
      period: period.trim(),
      returnType,
      company: company.trim(),
      taxableValue: val,
      gstAmount: Math.round(val * 0.18),
      dueDate,
      status: 'draft',
    }
    const updated = [next, ...records]
    setRecords(updated)
    writeJson('accounting.gst', updated)
    setOpen(false)
    setTaxableValue('')
    notify({ tone: 'success', title: 'GST record added', description: `${next.returnType} (${next.period}) saved.` })
  }

  const markFiled = (id: string) => {
    const updated = records.map((r) => (r.id === id ? { ...r, status: 'filed' as const } : r))
    setRecords(updated)
    writeJson('accounting.gst', updated)
  }

  const handleExportCsv = () => {
    const rows = [
      ['Period', 'Return Type', 'Company', 'Taxable Value', 'GST (18%)', 'Due Date', 'Status'],
      ...records.map((r) => [r.period, r.returnType, r.company, r.taxableValue, r.gstAmount, r.dueDate, r.status]),
    ]
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'yokohama-gst-records.csv'
    link.click()
    URL.revokeObjectURL(url)
    notify({ tone: 'success', title: 'GST Records Exported', description: `${records.length} records downloaded.` })
  }

  return (
    <PageShell
      title="GST Records"
      description="GST filing periods, records and reconciliation notes in one place."
      crumbs={[{ label: 'Accounting & Compliance' }, { label: 'GST Records' }]}
      icon={<Percent className="h-6 w-6" />}
    >
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <Button variant="primary" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Add GST Record
        </Button>
        <Button variant="secondary" onClick={handleExportCsv}>
          <Download className="h-4 w-4 mr-2" /> Export GST CSV
        </Button>
        <Button onClick={() => navigate('/accounting')}>Back to Overview</Button>
      </div>

      {isMobileShell ? (
        <div className="space-y-2.5">
          {records.map((rec) => (
            <Card key={rec.id} className="p-3.5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-ink">{rec.period}</p>
                    <Badge tone="brand">{rec.returnType}</Badge>
                  </div>
                  <p className="text-xs text-muted truncate mt-0.5">{rec.company}</p>
                </div>
                <Badge tone={rec.status === 'filed' ? 'sage' : rec.status === 'draft' ? 'neutral' : 'gold'} dot>
                  {rec.status}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-line bg-canvas/50 p-2.5 text-xs">
                <div>
                  <span className="text-[10px] text-muted block">Taxable</span>
                  <span className="font-semibold text-ink">{formatINR(rec.taxableValue)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-muted block">GST (18%)</span>
                  <span className="font-bold text-brand">{formatINR(rec.gstAmount)}</span>
                </div>
              </div>
              <div className="flex items-center justify-between text-[11px] text-muted">
                <span>Due {rec.dueDate}</span>
                {rec.status !== 'filed' && (
                  <Button size="sm" variant="primary" onClick={() => { markFiled(rec.id); notify({ tone: 'success', title: 'GST marked filed' }) }}>
                    Mark Filed
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-shell">
            <thead>
              <tr>
                <th>Period</th>
                <th>Return</th>
                <th>Company</th>
                <th>Taxable Value</th>
                <th>GST (18%)</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {records.map((rec) => (
                <tr key={rec.id}>
                  <td className="font-semibold text-ink">{rec.period}</td>
                  <td><Badge tone="brand">{rec.returnType}</Badge></td>
                  <td>{rec.company}</td>
                  <td>{formatINR(rec.taxableValue)}</td>
                  <td className="font-semibold text-ink">{formatINR(rec.gstAmount)}</td>
                  <td className="text-xs text-muted whitespace-nowrap">{rec.dueDate}</td>
                  <td>
                    <Badge tone={rec.status === 'filed' ? 'sage' : rec.status === 'draft' ? 'neutral' : 'gold'} dot>
                      {rec.status}
                    </Badge>
                  </td>
                  <td>
                    {rec.status !== 'filed' && (
                      <Button size="sm" variant="ghost" onClick={() => markFiled(rec.id)}>
                        Mark Filed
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
        title="Add GST Return Record"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAdd} disabled={!period.trim() || !taxableValue}>Save Record</Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">Period *</label>
              <Input value={period} onChange={(e) => setPeriod(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">Return Type</label>
              <Select
                value={returnType}
                onChange={(e) => setReturnType(e.target.value as 'GSTR-1' | 'GSTR-3B')}
              >
                <option value="GSTR-1">GSTR-1</option>
                <option value="GSTR-3B">GSTR-3B</option>
              </Select>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Company</label>
            <Input value={company} onChange={(e) => setCompany(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">Taxable Value (₹) *</label>
              <Input type="number" value={taxableValue} onChange={(e) => setTaxableValue(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">Due Date</label>
              <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
          </div>
        </div>
      </Modal>
    </PageShell>
  )
}
