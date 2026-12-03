import { useState } from 'react'
import { FolderCheck, Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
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
  const { notify } = useApp()
  const navigate = useNavigate()
  const [docs, setDocs] = useState<ComplianceDocRecord[]>(
    () => readJson<ComplianceDocRecord[]>('accounting.compliance', [], (v): v is ComplianceDocRecord[] => Array.isArray(v)) || [],
  )
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<ComplianceDocRecord['category']>('Labour Licence')
  const [company, setCompany] = useState('Yokohama India Pvt. Ltd.')
  const [workSite, setWorkSite] = useState('Bahadurgarh Plant · Site A')
  const [expiryDate, setExpiryDate] = useState('2027-12-31')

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

  return (
    <PageShell
      title="Compliance Documents"
      description="Licences, registrations and statutory documents stored with renewal reminders so nothing lapses."
      crumbs={[{ label: 'Accounting & Compliance' }, { label: 'Compliance Documents' }]}
      icon={<FolderCheck className="h-6 w-6" />}
    >
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <Button variant="primary" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Add Document
        </Button>
        <Button onClick={() => navigate('/accounting')}>Back to Overview</Button>
      </div>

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
              {docs.map((doc) => (
                <tr key={doc.id}>
                  <td className="font-semibold text-ink">{doc.title}</td>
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
                  <td>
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
