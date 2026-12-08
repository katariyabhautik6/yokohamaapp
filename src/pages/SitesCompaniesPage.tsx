import { useState } from 'react'
import { Building2, MapPin, Plus, Trash2 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { readJson, writeJson } from '../lib/storage'
import type { Company, WorkSite } from '../types'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'

export function SitesCompaniesPage() {
  const { notify, isMobileShell } = useApp()
  const [companies, setCompanies] = useState<Company[]>(
    () => readJson<Company[]>('hr.companies', [], (v): v is Company[] => Array.isArray(v)) || [],
  )
  const [sites, setSites] = useState<WorkSite[]>(
    () => readJson<WorkSite[]>('hr.sites', [], (v): v is WorkSite[] => Array.isArray(v)) || [],
  )

  const [siteModalOpen, setSiteModalOpen] = useState(false)
  const [companyModalOpen, setCompanyModalOpen] = useState(false)

  const [siteName, setSiteName] = useState('')
  const [siteCode, setSiteCode] = useState('')
  const [siteCompany, setSiteCompany] = useState(companies[0]?.id ?? '')
  const [siteManager, setSiteManager] = useState('')
  const [siteAddress, setSiteAddress] = useState('')

  const [compName, setCompName] = useState('')
  const [compCode, setCompCode] = useState('')
  const [compGst, setCompGst] = useState('')
  const [compAddress, setCompAddress] = useState('')

  const companyLabel = (id: string) => companies.find((c) => c.id === id)?.name ?? id

  const handleDeleteCompany = (id: string, name: string) => {
    if (!window.confirm(`Remove company "${name}"?`)) return
    const updated = companies.filter((c) => c.id !== id)
    setCompanies(updated)
    writeJson('hr.companies', updated)
    notify({ tone: 'info', title: 'Company removed', description: name })
  }

  const handleDeleteSite = (id: string, name: string) => {
    if (!window.confirm(`Remove work site "${name}"?`)) return
    const updated = sites.filter((s) => s.id !== id)
    setSites(updated)
    writeJson('hr.sites', updated)
    notify({ tone: 'info', title: 'Work site removed', description: name })
  }

  const handleAddSite = () => {
    if (!siteName.trim() || !siteCode.trim() || !siteCompany) return
    const nextSite: WorkSite = {
      id: `site-${Date.now().toString(36)}`,
      name: siteName.trim(),
      code: siteCode.trim().toUpperCase(),
      company: siteCompany,
      siteManager: siteManager.trim() || 'Assigned Supervisor',
      address: siteAddress.trim() || 'Industrial Area',
      employeeCount: 0,
      attendanceRate: 100,
    }
    const updated = [...sites, nextSite]
    setSites(updated)
    writeJson('hr.sites', updated)
    setSiteModalOpen(false)
    setSiteName('')
    setSiteCode('')
    setSiteManager('')
    setSiteAddress('')
    notify({
      tone: 'success',
      title: 'Work site added',
      description: `${nextSite.name} (${nextSite.code}) is now available across HR modules.`,
    })
  }

  const handleAddCompany = () => {
    if (!compName.trim() || !compCode.trim()) return
    const nextCompany: Company = {
      id: `comp-${Date.now().toString(36)}`,
      name: compName.trim(),
      code: compCode.trim().toUpperCase(),
      gstNumber: compGst.trim() || undefined,
      address: compAddress.trim() || undefined,
      employeeCount: 0,
    }
    const updated = [...companies, nextCompany]
    setCompanies(updated)
    writeJson('hr.companies', updated)
    setCompanyModalOpen(false)
    setCompName('')
    setCompCode('')
    setCompGst('')
    setCompAddress('')
    notify({
      tone: 'success',
      title: 'Company added',
      description: `${nextCompany.name} (${nextCompany.code}) saved.`,
    })
  }

  return (
    <PageShell
      title="Sites & Companies"
      description="Companies and work sites so employees, job requirements and attendance stay organised."
      crumbs={[{ label: 'Administration' }, { label: 'Sites & Companies' }]}
      icon={<Building2 className="h-6 w-6" />}
    >
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <Button variant="primary" onClick={() => setSiteModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Add Work Site
        </Button>
        <Button variant="secondary" onClick={() => setCompanyModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Add Company
        </Button>
      </div>

      {/* Companies Grid */}
      <h2 className="font-display text-base font-semibold text-ink mb-3">Companies ({companies.length})</h2>
      <div className={`grid gap-4 mb-6 ${isMobileShell ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'}`}>
        {companies.map((comp) => (
          <Card key={comp.id} className="p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-ink truncate">{comp.name}</p>
                <p className="text-xs text-muted">{comp.address || 'Headquarters'}</p>
              </div>
              <Badge tone="brand">{comp.code}</Badge>
            </div>
            <div className="pt-2 border-t border-line/70 flex items-center justify-between text-xs text-muted">
              <span>GST: {comp.gstNumber || 'N/A'}</span>
              <div className="flex items-center gap-2">
                <span>{sites.filter((s) => s.company === comp.id).length} sites</span>
                <button
                  type="button"
                  onClick={() => handleDeleteCompany(comp.id, comp.name)}
                  className="text-danger hover:opacity-80"
                  aria-label={`Delete ${comp.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Work Sites List / Table */}
      <h2 className="font-display text-base font-semibold text-ink mb-3">Work Sites ({sites.length})</h2>
      {isMobileShell ? (
        <div className="space-y-2.5">
          {sites.map((site) => (
            <Card key={site.id} className="p-3.5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink truncate">{site.name}</p>
                    <p className="text-[11px] text-muted truncate">{site.code} · {companyLabel(site.company)}</p>
                  </div>
                </div>
                <Badge tone="sage">{site.attendanceRate ?? 94}%</Badge>
              </div>
              <div className="flex items-center justify-between text-[11px] text-muted pt-1 border-t border-line/70">
                <span className="truncate">Manager: <strong className="text-ink">{site.siteManager || '—'}</strong></span>
                <div className="flex items-center gap-2">
                  <span className="truncate ml-2">{site.address || '—'}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteSite(site.id, site.name)}
                    className="text-danger hover:opacity-80 shrink-0"
                    aria-label={`Delete ${site.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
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
                <th>Work Site</th>
                <th>Company</th>
                <th>Site Manager</th>
                <th>Address</th>
                <th>Attendance Rate</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {sites.map((site) => (
                <tr key={site.id}>
                  <td>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-brand shrink-0" />
                      <div>
                        <p className="font-medium text-ink">{site.name}</p>
                        <p className="text-xs text-muted">{site.code}</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-sm text-ink">{companyLabel(site.company)}</td>
                  <td className="text-sm text-ink">{site.siteManager || '—'}</td>
                  <td className="text-xs text-muted">{site.address || '—'}</td>
                  <td>
                    <Badge tone="sage">{site.attendanceRate ?? 94}%</Badge>
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      onClick={() => handleDeleteSite(site.id, site.name)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-danger hover:bg-danger/10"
                      aria-label={`Delete ${site.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      )}

      <Modal
        open={siteModalOpen}
        onClose={() => setSiteModalOpen(false)}
        title="Add Work Site"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSiteModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleAddSite} disabled={!siteName.trim() || !siteCode.trim()}>
              Save Site
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Company *</label>
            <Select
              value={siteCompany}
              onChange={(e) => setSiteCompany(e.target.value)}
            >
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">Site Name *</label>
              <Input placeholder="e.g. Pune Plant" value={siteName} onChange={(e) => setSiteName(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">Site Code *</label>
              <Input placeholder="PNQ-1" value={siteCode} onChange={(e) => setSiteCode(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Site Manager</label>
            <Input placeholder="Supervisor name" value={siteManager} onChange={(e) => setSiteManager(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Address</label>
            <Input placeholder="Industrial area address" value={siteAddress} onChange={(e) => setSiteAddress(e.target.value)} />
          </div>
        </div>
      </Modal>

      <Modal
        open={companyModalOpen}
        onClose={() => setCompanyModalOpen(false)}
        title="Add Company"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCompanyModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleAddCompany} disabled={!compName.trim() || !compCode.trim()}>
              Save Company
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">Company Name *</label>
              <Input placeholder="Yokohama Logistics" value={compName} onChange={(e) => setCompName(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-ink mb-1 block">Code *</label>
              <Input placeholder="YOK-LOG" value={compCode} onChange={(e) => setCompCode(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">GST Number</label>
            <Input placeholder="06AAACY..." value={compGst} onChange={(e) => setCompGst(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Address</label>
            <Input placeholder="City, State" value={compAddress} onChange={(e) => setCompAddress(e.target.value)} />
          </div>
        </div>
      </Modal>
    </PageShell>
  )
}
