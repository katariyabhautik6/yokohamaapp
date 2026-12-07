import { useState } from 'react'
import { ChevronRight, Download, FolderCheck, Percent, Plus, Share2, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { canAccessPath } from '../data/roles'
import type { ComplianceDocRecord } from '../data/seedDemoWorkspace'
import { readJson, writeJson } from '../lib/storage'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'

export function ComplianceDocumentsPage() {
  const { activeRole, notify, isMobileShell } = useApp()
  const navigate = useNavigate()
  const [docs, setDocs] = useState<ComplianceDocRecord[]>(
    () => readJson<ComplianceDocRecord[]>('accounting.compliance', [], (v): v is ComplianceDocRecord[] => Array.isArray(v)) || [],
  )
  const [cCodeFilter, setCCodeFilter] = useState<'all' | string>('all')
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<ComplianceDocRecord['category']>('Labour Licence')
  const [company, setCompany] = useState('Yokohama India Pvt. Ltd.')
  const [workSite, setWorkSite] = useState('Bahadurgarh Plant · Site A')
  const [expiryDate, setExpiryDate] = useState('2027-12-31')

  const getCCode = (cat: string, idx: number) => {
    const map: Record<string, string> = {
      'Labour Licence': 'C1',
      'PF Registration': 'C2',
      'ESIC Registration': 'C3',
      'Factory Safety': 'C4',
      Contract: 'C5',
    }
    return map[cat] ?? `C${(idx % 8) + 1}`
  }

  const filteredDocs = docs.filter((d, idx) => cCodeFilter === 'all' || getCCode(d.category, idx) === cCodeFilter)

  const handleExportComplianceCsv = () => {
    const rows = [
      ['Code', 'Document Title', 'Category', 'Company', 'Work Site', 'Expiry Date', 'Status'],
      ...filteredDocs.map((d, idx) => [getCCode(d.category, idx), d.title, d.category, d.company, d.workSite, d.expiryDate, d.status]),
    ]
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `yokohama-compliance-c1-c8.csv`
    link.click()
    URL.revokeObjectURL(url)
    notify({ tone: 'success', title: 'Compliance Report Exported', description: `${filteredDocs.length} records downloaded.` })
  }

  const handleAdd = () => {
    if (!title.trim()) return
    const next: ComplianceDocRecord = {
      id: `doc-${Date.now().toString(36)}`,
      title: title.trim(),
      category,
      company: company.trim(),
      workSite: workSite.trim(),
      expiryDate,
      status: 'valid',
    }
    const updated = [next, ...docs]
    setDocs(updated)
    writeJson('accounting.compliance', updated)
    setOpen(false)
    setTitle('')
    notify({ tone: 'success', title: 'Compliance document added', description: `${next.title} saved.` })
  }

  const markRenewed = (id: string) => {
    const updated = docs.map((d) => (d.id === id ? { ...d, status: 'valid' as const } : d))
    setDocs(updated)
    writeJson('accounting.compliance', updated)
  }

  const handleShareDoc = (doc: ComplianceDocRecord, code: string) => {
    const text = `[${code}] ${doc.title} (${doc.category}) · ${doc.company} · ${doc.workSite} · Exp: ${doc.expiryDate} · Status: ${doc.status.toUpperCase()}`
    navigator.clipboard?.writeText(text)
    notify({ tone: 'success', title: 'Document Details Copied', description: text })
  }

  return (
    <PageShell
      title="Compliance Documents"
      description="Licences, registrations and statutory documents stored with renewal reminders so nothing lapses."
      crumbs={[{ label: 'Accounting & Compliance' }, { label: 'Compliance Documents' }]}
      icon={<FolderCheck className="h-6 w-6" />}
    >
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <Button variant="primary" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Add Document
        </Button>
        <Button variant="secondary" onClick={() => navigate('/accounting/pf-esic')}>
          <ShieldCheck className="h-4 w-4 mr-1.5" /> PF / ESIC Challans
        </Button>
        <Button variant="secondary" onClick={handleExportComplianceCsv}>
          <Download className="h-4 w-4 mr-1.5" /> Compliance Report CSV
        </Button>
        {canAccessPath(activeRole.id, '/accounting') && (
          <Button onClick={() => navigate('/accounting')}>Back to Overview</Button>
        )}
      </div>

      {/* Compliance Directory List (Matched to Photo 1 & 2 Screen 11) */}
      <Card className="divide-y divide-line/60 mb-4">
        {[
          { label: 'GST Records (C6)', desc: 'View and manage GSTR-1 / GSTR-3B filings', icon: Percent, tone: 'bg-sky-soft text-sky', onClick: () => navigate('/accounting/gst') },
          { label: 'PF Records (C2)', desc: 'Provident fund challans & monthly returns', icon: ShieldCheck, tone: 'bg-sage-soft text-sage', onClick: () => navigate('/accounting/pf-esic') },
          { label: 'ESIC Records (C3)', desc: 'Employee state insurance contributions', icon: ShieldCheck, tone: 'bg-plum/15 text-plum', onClick: () => navigate('/accounting/pf-esic') },
          { label: 'Challans & C1–C8 Compliance', desc: 'Filter statutory records C1 to C8 below', icon: FolderCheck, tone: 'bg-brand-soft text-brand', onClick: () => setCCodeFilter('all') },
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

      {/* C1 – C8 Statutory Compliance Category Pills */}
      <div className="flex flex-wrap items-center gap-1.5 mb-4">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-faint mr-1">Category Code:</span>
        {['all', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8'].map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setCCodeFilter(code)}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
              cCodeFilter === code
                ? 'bg-brand text-white shadow-sm'
                : 'border border-line bg-surface text-muted hover:text-ink'
            }`}
          >
            {code === 'all' ? 'All (C1–C8)' : code}
          </button>
        ))}
      </div>

      {isMobileShell ? (
        <div className="space-y-2.5">
          {filteredDocs.map((doc, idx) => (
            <Card key={doc.id} className="p-3.5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">
                    <span className="text-brand font-mono mr-1.5">{getCCode(doc.category, idx)}</span>
                    {doc.title}
                  </p>
                  <p className="text-xs text-muted truncate">{doc.company} · {doc.workSite}</p>
                </div>
                <Badge tone={doc.status === 'valid' ? 'sage' : doc.status === 'expiring-soon' ? 'gold' : 'danger'} dot>
                  {doc.status}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-xs pt-1">
                <Badge tone="neutral">{doc.category}</Badge>
                <span className="text-muted">Exp: {doc.expiryDate}</span>
              </div>
              <div className="pt-1.5 border-t border-line/70 flex items-center justify-end gap-2">
                <Button size="sm" variant="secondary" onClick={() => handleShareDoc(doc, getCCode(doc.category, idx))}>
                  <Share2 className="h-3.5 w-3.5 mr-1" /> Share
                </Button>
                {doc.status !== 'valid' && (
                  <Button size="sm" variant="primary" onClick={() => { markRenewed(doc.id); notify({ tone: 'success', title: 'Document marked renewed' }) }}>
                    Mark Renewed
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
                <th>Document</th>
                <th>Category</th>
                <th>Company & Site</th>
                <th>Expiry Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredDocs.map((doc, idx) => (
                <tr key={doc.id}>
                  <td className="font-semibold text-ink">
                    <Badge tone="brand" className="mr-2 font-mono">{getCCode(doc.category, idx)}</Badge>
                    {doc.title}
                  </td>
                  <td><Badge tone="neutral">{doc.category}</Badge></td>
                  <td>
                    <div className="text-sm text-ink">{doc.company}</div>
                    <div className="text-xs text-muted">{doc.workSite}</div>
                  </td>
                  <td className="text-xs text-muted whitespace-nowrap">{doc.expiryDate}</td>
                  <td>
                    <Badge tone={doc.status === 'valid' ? 'sage' : doc.status === 'expiring-soon' ? 'gold' : 'danger'} dot>
                      {doc.status}
                    </Badge>
                  </td>
                  <td className="flex items-center gap-1.5">
                    <Button size="sm" variant="secondary" onClick={() => handleShareDoc(doc, getCCode(doc.category, idx))}>
                      <Share2 className="h-3.5 w-3.5 mr-1" /> Share
                    </Button>
                    {doc.status !== 'valid' && (
                      <Button size="sm" variant="ghost" onClick={() => markRenewed(doc.id)}>
                        Mark Renewed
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
        title="Add Compliance Document"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAdd} disabled={!title.trim()}>Save Document</Button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Document Title *</label>
            <Input placeholder="e.g. Factory Fire NOC" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Category</label>
            <Select
              value={category}
              onChange={(e) => setCategory(e.target.value as ComplianceDocRecord['category'])}
            >
              <option value="Labour Licence">Labour Licence</option>
              <option value="PF Registration">PF Registration</option>
              <option value="ESIC Registration">ESIC Registration</option>
              <option value="Factory Safety">Factory Safety</option>
              <option value="Contract">Contract</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">Company</label>
              <Input value={company} onChange={(e) => setCompany(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">Work Site</label>
              <Input value={workSite} onChange={(e) => setWorkSite(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Expiry Date</label>
            <Input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
          </div>
        </div>
      </Modal>
    </PageShell>
  )
}
