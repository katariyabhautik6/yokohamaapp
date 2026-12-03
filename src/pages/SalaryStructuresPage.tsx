import { useState, useMemo } from 'react'
import { Wallet, Plus, Search, Edit2, Trash2, IndianRupee, Building } from 'lucide-react'
import { useSalaryStructures } from '../hooks/useSalaryStructures'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { PageShell } from '../components/layout/PageShell'
import { EmptyState } from '../components/ui/EmptyState'

// Demo salary structure form
const DemoSalaryForm = ({
  onClose,
  onSave,
  companies,
  sites,
}: {
  onClose: () => void
  onSave: (data: any) => void
  companies: any[]
  sites: any[]
}) => {
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    site: '',
    basicSalary: '',
    perDayRate: '',
    pfDeduction: '',
    rationDeduction: '',
  })

  const handleSubmit = () => {
    onSave({
      ...formData,
      basicSalary: parseFloat(formData.basicSalary) || 0,
      perDayRate: parseFloat(formData.perDayRate) || 0,
      pfDeduction: parseFloat(formData.pfDeduction) || 0,
      rationDeduction: parseFloat(formData.rationDeduction) || 0,
    })
    onClose()
  }

  return (
    <div className="bg-surface rounded-lg shadow-lg mx-4 max-w-2xl w-full max-h-[90vh]">
      <div className="border-b border-line/80 px-6 py-4">
        <h3 className="font-display text-lg font-semibold text-ink">Add Salary Structure</h3>
        <p className="text-sm text-muted mt-1">Demo values - configure for your organization</p>
      </div>

      <div className="p-6 overflow-y-auto">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Structure Name</label>
            <Input
              placeholder="Executive - Level 1"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Company</label>
            <Select
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
            >
              <option value="">Select company</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </div>

          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Work Site</label>
            <Select
              value={formData.site}
              onChange={(e) => setFormData({ ...formData, site: e.target.value })}
            >
              <option value="">Any site</option>
              {sites.filter((s) => formData.company && s.company === formData.company).map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </Select>
          </div>

          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Basic Salary (₹)</label>
            <Input
              type="number"
              placeholder="25000"
              value={formData.basicSalary}
              onChange={(e) => setFormData({ ...formData, basicSalary: e.target.value })}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Per-Day Rate (₹)</label>
            <Input
              type="number"
              placeholder="350"
              value={formData.perDayRate}
              onChange={(e) => setFormData({ ...formData, perDayRate: e.target.value })}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-ink mb-1 block">PF Deduction (₹)</label>
            <Input
              type="number"
              placeholder="1500"
              value={formData.pfDeduction}
              onChange={(e) => setFormData({ ...formData, pfDeduction: e.target.value })}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-ink mb-1 block">Ration Deduction (₹)</label>
            <Input
              type="number"
              placeholder="500"
              value={formData.rationDeduction}
              onChange={(e) => setFormData({ ...formData, rationDeduction: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="border-t border-line/80 px-6 py-4 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={handleSubmit}>Save Structure</Button>
      </div>
    </div>
  )
}

export function SalaryStructuresPage() {
  const {
    structures,
    activeStructures,
    companies,
    sites,
    addStructure,
    deleteStructure,
  } = useSalaryStructures()

  const [searchTerm, setSearchTerm] = useState('')
  const [companyFilter, setCompanyFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)

  const filteredStructures = useMemo(() => {
    return structures.filter((s) => {
      const matchesSearch =
        s.name.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesCompany = companyFilter === 'all' || s.company === companyFilter || !s.company

      return matchesSearch && matchesCompany
    })
  }, [structures, searchTerm, companyFilter])

  const handleAddStructure = (data: any) => {
    addStructure(data)
    setShowForm(false)
  }

  const handleDeleteStructure = (id: string) => {
    if (confirm('Are you sure you want to delete this salary structure?')) {
      deleteStructure(id)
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
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-lg font-semibold text-ink">
          Salary Structures ({activeStructures.length} active)
        </h2>
        <div className="flex items-center gap-2">
          <Button variant="primary" onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4 mr-2" /> Add Structure
          </Button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 gap-4 mb-4 sm:grid-cols-2 lg:grid-cols-4">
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
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
            onClick: () => setShowForm(true),
            icon: <Plus className="h-4 w-4" />,
          }}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                      <span>Per Day: ₹{structure.perDayRate}</span>
                    </div>
                    {structure.company && (
                      <div className="flex items-center gap-2">
                        <Building className="h-3 w-3" />
                        <span>{structure.company}</span>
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
                <Button variant="ghost" size="sm">
                  <Edit2 className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-danger hover:text-danger"
                  onClick={() => handleDeleteStructure(structure.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add Structure Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <DemoSalaryForm
            onClose={() => setShowForm(false)}
            onSave={handleAddStructure}
            companies={companies}
            sites={sites}
          />
        </div>
      )}
    </PageShell>
  )
}