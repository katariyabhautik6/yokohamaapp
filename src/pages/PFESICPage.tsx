import { useState } from 'react'
import { Plus, Share2, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import type { PfEsicRecord } from '../data/seedDemoWorkspace'
import { readJson, writeJson } from '../lib/storage'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { PageShell } from '../components/layout/PageShell'

const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)

export function PFESICPage() {
  const { notify, isMobileShell } = useApp()
  const navigate = useNavigate()
  const [records, setRecords] = useState<PfEsicRecord[]>(
    () => readJson<PfEsicRecord[]>('accounting.pfEsic', [], (v): v is PfEsicRecord[] => Array.isArray(v)) || [],
  )
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState('Dec 2026')
  const [company, setCompany] = useState('Yokohama India Pvt. Ltd.')
  const [employeesCovered, setEmployeesCovered] = useState('860')
  const [pfAmount, setPfAmount] = useState('')
  const [esicAmount, setEsicAmount] = useState('')
  const [challanNo, setChallanNo] = useState('')

  const handleAdd = () => {
    if (!month.trim() || !challanNo.trim()) return
    const next: PfEsicRecord = {
      id: `pf-${Date.now().toString(36)}`,
      month: month.trim(),
      company: company.trim(),
      employeesCovered: Number(employeesCovered) || 0,
      pfAmount: Number(pfAmount) || 0,
      esicAmount: Number(esicAmount) || 0,
      challanNo: challanNo.trim().toUpperCase(),
      status: 'pending',
    }
    const updated = [next, ...records]
    setRecords(updated)
    writeJson('accounting.pfEsic', updated)
    setOpen(false)
    setChallanNo('')
    setPfAmount('')
    setEsicAmount('')
    notify({ tone: 'success', title: 'Contribution added', description: `${next.challanNo} saved.` })
  }

  const markFiled = (id: string) => {
    const updated = records.map((r) => (r.id === id ? { ...r, status: 'filed' as const } : r))
    setRecords(updated)
    writeJson('accounting.pfEsic', updated)
  }

  const handleShareChallan = (rec: PfEsicRecord) => {
    const summary = `Yokohama Challan (${rec.month}) · ${rec.company} · TRRN/Challan: ${rec.challanNo} · Employees: ${rec.employeesCovered} · PF: ${formatINR(rec.pfAmount)} · ESIC: ${formatINR(rec.esicAmount)} · Status: ${rec.status.toUpperCase()}`
    navigator.clipboard?.writeText(summary)
    notify({
      tone: 'success',
      title: 'Challan Summary Copied for Sharing',
      description: summary,
    })
  }

  return (
    <PageShell
      title="PF & ESIC"
      description="Provident fund and ESIC contribution records tracked against payroll cycles and employee counts."
      crumbs={[{ label: 'Accounting & Compliance' }, { label: 'PF & ESIC' }]}
      icon={<ShieldCheck className="h-6 w-6" />}
    >
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <Button variant="primary" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Add Contribution
        </Button>
        <Button onClick={() => navigate('/accounting')}>Back to Overview</Button>
      </div>

      {isMobileShell ? (
        <div className="space-y-2.5">
          {records.map((rec) => (
            <Card key={rec.id} className="p-3.5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">{rec.month} · <span className="font-mono text-xs">{rec.challanNo}</span></p>
                  <p className="text-xs text-muted truncate">{rec.company} · {rec.employeesCovered} emp</p>
                </div>
                <Badge tone={rec.status === 'filed' ? 'sage' : 'gold'} dot>{rec.status}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-line bg-canvas/50 p-2.5 text-xs">
                <div>
                  <span className="text-[10px] text-muted block">PF Amount</span>
                  <span className="font-semibold text-ink">{formatINR(rec.pfAmount)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-muted block">ESIC Amount</span>
                  <span className="font-semibold text-brand">{formatINR(rec.esicAmount)}</span>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <Button size="sm" variant="secondary" onClick={() => handleShareChallan(rec)}>
                  <Share2 className="h-3.5 w-3.5 mr-1" /> Share Challan
                </Button>
                {rec.status !== 'filed' && (
                  <Button size="sm" variant="primary" onClick={() => { markFiled(rec.id); notify({ tone: 'success', title: 'Challan marked filed' }) }}>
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
                <th>Month</th>
                <th>Company</th>
                <th>Challan / TRRN</th>
                <th>Employees</th>
                <th>PF Amount</th>
                <th>ESIC Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {records.map((rec) => (
                <tr key={rec.id}>
                  <td className="font-semibold text-ink">{rec.month}</td>
                  <td>{rec.company}</td>
                  <td className="font-mono text-xs text-ink">{rec.challanNo}</td>
                  <td>{rec.employeesCovered}</td>
                  <td className="font-semibold text-ink">{formatINR(rec.pfAmount)}</td>
                  <td className="font-semibold text-ink">{formatINR(rec.esicAmount)}</td>
                  <td>
                    <Badge tone={rec.status === 'filed' ? 'sage' : 'gold'} dot>
                      {rec.status}
                    </Badge>
                  </td>
                  <td className="flex items-center gap-1.5">
                    <Button size="sm" variant="secondary" onClick={() => handleShareChallan(rec)}>
                      <Share2 className="h-3.5 w-3.5 mr-1" /> Share
                    </Button>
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
        title="Add PF & ESIC Challan"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAdd} disabled={!month.trim() || !challanNo.trim()}>Save Challan</Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">Month *</label>
              <Input value={month} onChange={(e) => setMonth(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">Employees Covered</label>
              <Input type="number" value={employeesCovered} onChange={(e) => setEmployeesCovered(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Company</label>
            <Input value={company} onChange={(e) => setCompany(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Challan / TRRN *</label>
            <Input placeholder="TRRN-2612-..." value={challanNo} onChange={(e) => setChallanNo(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">PF Amount (₹)</label>
              <Input type="number" value={pfAmount} onChange={(e) => setPfAmount(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">ESIC Amount (₹)</label>
              <Input type="number" value={esicAmount} onChange={(e) => setEsicAmount(e.target.value)} />
            </div>
          </div>
        </div>
      </Modal>
    </PageShell>
  )
}
