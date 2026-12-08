import { useState, useMemo } from 'react'
import { Wallet, Plus, Search, Edit2, Trash2, IndianRupee, Building } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useSalaryStructures } from '../hooks/useSalaryStructures'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { Select } from '../components/ui/Select'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { Toggle } from '../components/ui/Toggle'
import { PageShell } from '../components/layout/PageShell'
import { EmptyState } from '../components/ui/EmptyState'

export function SalaryStructuresPage() {
  const { notify, isMobileShell } = useApp()
  const {
    structures,
    activeStructures,
    companies,
    sites,
    addStructure,
    updateStructure,
    deleteStructure,
  } = useSalaryStructures()

  const [searchTerm, setSearchTerm] = useState('')
  const [companyFilter, setCompanyFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formName, setFormName] = useState('')
  const [formCompany, setFormCompany] = useState('')
  const [formSite, setFormSite] = useState('')
  const [formBasic, setFormBasic] = useState('')
  const [formPerDay, setFormPerDay] = useState('')
  const [formHra, setFormHra] = useState('')
  const [formConveyance, setFormConveyance] = useState('')
  const [formPf, setFormPf] = useState('')
  const [formRation, setFormRation] = useState('')
  const [formActive, setFormActive] = useState(true)

  const openAdd = () => {
    setEditingId(null)
    setFormName('')
    setFormCompany('')
    setFormSite('')
    setFormBasic('')
    setFormPerDay('')
    setFormHra('')
    setFormConveyance('')
    setFormPf('')
    setFormRation('')
    setFormActive(true)
    setShowForm(true)
  }

  const openEdit = (st: any) => {
    setEditingId(st.id)
    setFormName(st.name || '')
    setFormCompany(st.company || '')
    setFormSite(st.site || '')
    setFormBasic(String(st.basicSalary || ''))
    setFormPerDay(String(st.perDayRate || ''))
    setFormHra(String(st.allowanceHra || ''))
    setFormConveyance(String(st.allowanceConveyance || ''))
    setFormPf(String(st.pfDeduction || ''))
    setFormRation(String(st.rationDeduction || ''))
    setFormActive(st.isActive !== false)
    setShowForm(true)
  }

  const filteredStructures = useMemo(() => {
    return structures.filter((s) => {
      const matchesSearch =
        s.name.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesCompany = companyFilter === 'all' || s.company === companyFilter || !s.company

      return matchesSearch && matchesCompany
    })
  }, [structures, searchTerm, companyFilter])

  const handleSaveStructure = () => {
    if (!formName.trim()) {
      notify({ tone: 'warning', title: 'Name required', description: 'Please enter a structure name.' })
      return
    }
    const payload = {
      name: formName.trim(),
      company: formCompany || undefined,
      site: formSite || undefined,
      basicSalary: parseFloat(formBasic) || 0,
      perDayRate: parseFloat(formPerDay) || 0,
      allowanceHra: parseFloat(formHra) || 0,
      allowanceConveyance: parseFloat(formConveyance) || 0,
      pfDeduction: parseFloat(formPf) || 0,
      rationDeduction: parseFloat(formRation) || 0,
      isActive: formActive,
    }
    if (editingId) {
      updateStructure(editingId, payload)
      notify({ tone: 'success', title: 'Structure updated', description: `${payload.name} updated.` })
    } else {
      addStructure(payload)
      notify({ tone: 'success', title: 'Structure added', description: `${payload.name} saved.` })
    }
    setShowForm(false)
  }

  const handleDeleteStructure = (id: string) => {
    if (confirm('Are you sure you want to delete this salary structure?')) {
      deleteStructure(id)
      notify({ tone: 'info', title: 'Structure removed' })
    }
  }

  return (
    <PageShell
      title="Salary Structure Management"
      description="Define salary structures for companies, sites, and employees. Configurable components for payroll calculation."
      crumbs={[{ label: 'HR & Wages' }, { label: 'Salary Structures' }]}
      icon={<Wallet className="h-6 w-6" />}
    >
      {/* Header with Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="font-display text-lg font-semibold text-ink">
          Salary Structures ({activeStructures.length} active)
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" onClick={openAdd}>
            <Plus className="h-4 w-4 mr-2" /> Add Structure
          </Button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className={`grid gap-3 mb-4 ${isMobileShell ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'}`}>
        <Card className="p-4">
          <p className="text-xs text-muted mb-1">Total Structures</p>
          <p className="font-medium text-ink">{structures.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted mb-1">Active</p>
          <p className="font-medium text-ink">{activeStructures.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted mb-1">By Company</p>
          <p className="font-medium text-ink">{companies.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted mb-1">By Site</p>
          <p className="font-medium text-ink">{sites.length}</p>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4 mb-4">
        <div className={`grid gap-3 ${isMobileShell ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted" />
            <Input
              placeholder="Search by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div>
            <Select
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
            >
              <option value="all">All Companies</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      {/* Structures List */}
      {filteredStructures.length === 0 ? (
        <EmptyState
          icon={<Wallet />}
          title="No salary structures defined"
          description="Create salary structures for different roles, companies, and sites. These will be used in monthly payroll processing."
          primaryAction={{
            label: 'Add First Structure',
            onClick: openAdd,
            icon: <Plus className="h-4 w-4" />,
          }}
        />
      ) : (
        <div className={`grid gap-4 ${isMobileShell ? 'grid-cols-1' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
          {filteredStructures.map((structure) => (
            <Card key={structure.id} className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-medium text-ink mb-2">{structure.name}</h3>
                  <div className="text-xs text-muted space-y-1">
                    <div className="flex items-center gap-2">
                      <IndianRupee className="h-3 w-3" />
                      <span>Basic: ₹{structure.basicSalary.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <IndianRupee className="h-3 w-3" />
                      <span>
                        Deductions: ₹{((structure.pfDeduction || 0) + (structure.rationDeduction || 0)).toLocaleString()} · Net:{' '}
                        <strong className="text-sage">
                          ₹{Math.max(0, structure.basicSalary + (structure.allowanceHra || 0) + (structure.allowanceConveyance || 0) + (structure.allowanceSpecial || 0) - ((structure.pfDeduction || 0) + (structure.rationDeduction || 0))).toLocaleString()}
                        </strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <IndianRupee className="h-3 w-3" />
                      <span>Per Day: ₹{structure.perDayRate}</span>
                    </div>
                    {structure.company && (
                      <div className="flex items-center gap-2">
                        <Building className="h-3 w-3" />
                        <span>{companies.find((c) => c.id === structure.company)?.name ?? structure.company}</span>
                      </div>
                    )}
                    {structure.site && (
                      <div className="flex items-center gap-2">
                        <Building className="h-3 w-3" />
                        <span>Site: {sites.find((s) => s.id === structure.site)?.name ?? structure.site}</span>
                      </div>
                    )}
                  </div>
                </div>
                {structure.isActive ? (
                  <Badge tone="sage">Active</Badge>
                ) : (
                  <Badge tone="neutral">Inactive</Badge>
                )}
              </div>

              <div className="mt-4 flex gap-2">
                <Button variant="secondary" size="sm" onClick={() => openEdit(structure)}>
                  <Edit2 className="h-3.5 w-3.5 mr-1" /> Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-danger hover:text-danger"
                  onClick={() => handleDeleteStructure(structure.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title={editingId ? 'Edit Salary Structure' : 'Add Salary Structure'}
        description="Configure salary components for payroll processing."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSaveStructure}>Save Structure</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-ink mb-1 block">Structure Name *</label>
            <Input placeholder="Executive - Level 1" value={formName} onChange={(e) => setFormName(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Company</label>
            <Select value={formCompany} onChange={(e) => setFormCompany(e.target.value)}>
              <option value="">All Companies</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Work Site</label>
            <Select value={formSite} onChange={(e) => setFormSite(e.target.value)}>
              <option value="">Any site</option>
              {sites.filter((s) => !formCompany || s.company === formCompany).map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Basic Salary (₹)</label>
            <Input type="number" placeholder="25000" value={formBasic} onChange={(e) => setFormBasic(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Per-Day Rate (₹)</label>
            <Input type="number" placeholder="850" value={formPerDay} onChange={(e) => setFormPerDay(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">HRA Allowance (₹)</label>
            <Input type="number" placeholder="4000" value={formHra} onChange={(e) => setFormHra(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Conveyance Allowance (₹)</label>
            <Input type="number" placeholder="1600" value={formConveyance} onChange={(e) => setFormConveyance(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">PF Deduction (₹)</label>
            <Input type="number" placeholder="1800" value={formPf} onChange={(e) => setFormPf(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Ration Deduction (₹)</label>
            <Input type="number" placeholder="800" value={formRation} onChange={(e) => setFormRation(e.target.value)} />
          </div>
          <div className="sm:col-span-2 rounded-xl border border-line bg-canvas/60 px-3 py-2.5 flex items-center justify-between text-xs">
            <span className="font-medium text-muted">Calculated Net Monthly Structure</span>
            <span className="font-display text-sm font-bold text-sage tabular-nums">
              ₹{Math.max(0, (parseFloat(formBasic) || 0) + (parseFloat(formHra) || 0) + (parseFloat(formConveyance) || 0) - (parseFloat(formPf) || 0) - (parseFloat(formRation) || 0)).toLocaleString('en-IN')}
            </span>
          </div>
          <div className="sm:col-span-2">
            <Toggle
              checked={formActive}
              onChange={setFormActive}
              label="Active Structure"
              description="Only active structures are applied during payroll calculation"
            />
          </div>
        </div>
      </Modal>
    </PageShell>
  )
}