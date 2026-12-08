import { useEffect, useState } from 'react'
import { Users, UserPlus, Search, SortAsc, SortDesc, ChevronLeft, ChevronRight, Edit2, UserCheck, ShieldX, LayoutGrid, Table2, Upload, FileText, Trash2, Calendar, Building2 } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useEmployeeMaster, type Employee } from '../hooks/useEmployeeMaster'
import { readFileAsDataUrl } from '../lib/utils'
import { readJson, writeJson } from '../lib/storage'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { Modal } from '../components/ui/Modal'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'
import { EmployeeForm } from '../components/hr/EmployeeForm'

interface EmployeeDocumentRecord {
  id: string
  employeeId: string
  name: string
  category: string
  uploadedAt: string
  url?: string
}

export function EmployeesPage() {
  const { isMobileShell, notify } = useApp()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const {
    allEmployees,
    employees,
    totalEmployees,
    totalPages,
    currentPage,
    setCurrentPage,
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    companyFilter,
    setCompanyFilter,
    siteFilter,
    setSiteFilter,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    deleteEmployee,
    reactivateEmployee,
    companies,
    sites,
  } = useEmployeeMaster()

  // Edit & Profile state
  const [formOpen, setFormOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<Employee | undefined>(undefined)
  const [profileEmployee, setProfileEmployee] = useState<Employee | null>(null)
  const [profileTab, setProfileTab] = useState<'profile' | 'documents' | 'attendance' | 'salary'>('profile')
  const [viewMode, setViewMode] = useState<'table' | 'directory'>('table')
  const [empDocs, setEmpDocs] = useState<EmployeeDocumentRecord[]>(
    () => readJson<EmployeeDocumentRecord[]>('hr.employeeDocs', []) || [],
  )
  const [docCategory, setDocCategory] = useState('Aadhaar / ID Card')

  const handleUploadEmpDoc = async (employeeId: string, file: File) => {
    const url = await readFileAsDataUrl(file)
    const nextDoc: EmployeeDocumentRecord = {
      id: `edoc-${Date.now().toString(36)}`,
      employeeId,
      name: file.name,
      category: docCategory,
      uploadedAt: new Date().toLocaleDateString('en-IN'),
      url,
    }
    const updated = [nextDoc, ...empDocs]
    setEmpDocs(updated)
    writeJson('hr.employeeDocs', updated)
    notify({ tone: 'success', title: 'Document saved', description: `${docCategory}: ${file.name}` })
  }

  const handleRemoveEmpDoc = (docId: string) => {
    const updated = empDocs.filter((d) => d.id !== docId)
    setEmpDocs(updated)
    writeJson('hr.employeeDocs', updated)
  }

  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setEditingEmployee(undefined)
      setFormOpen(true)
      searchParams.delete('action')
      setSearchParams(searchParams, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const handleAddEmployee = () => {
    setEditingEmployee(undefined)
    setFormOpen(true)
  }

  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee)
    setFormOpen(true)
  }

  const handleFormClose = () => {
    setFormOpen(false)
    setEditingEmployee(undefined)
  }

  const handleFormSuccess = () => {
    setFormOpen(false)
    setEditingEmployee(undefined)
  }

  const companyName = (id: string) => companies.find((c: any) => c.id === id)?.name ?? id
  const siteName = (id: string) => sites.find((s: any) => s.id === id)?.name ?? id

  const handleDeleteEmployee = (employee: Employee) => {
    if (window.confirm(`Delete employee ${employee.fullName} (${employee.employeeCode})?`)) {
      deleteEmployee(employee.id)
    }
  }

  const handleSort = (field: typeof sortBy) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortOrder('asc')
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge tone="sage">Active</Badge>
      case 'inactive':
        return <Badge tone="neutral">Inactive</Badge>
      case 'on-leave':
        return <Badge tone="plum">On Leave</Badge>
      case 'terminated':
        return <Badge tone="danger">Terminated</Badge>
      default:
        return <Badge tone="neutral">{status}</Badge>
    }
  }

  return (
    <PageShell
      title="Employee Master"
      description="Complete employee records, directory, joining details and documents across all companies."
      crumbs={[{ label: 'HR & Wages' }, { label: 'Employees' }]}
      icon={<Users className="h-6 w-6" />}
    >
      {/* Header with Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <p className="text-sm text-muted">{totalEmployees} employees</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!isMobileShell && (
            <div className="inline-flex rounded-xl border border-line bg-surface p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${viewMode === 'table' ? 'bg-brand text-white' : 'text-muted hover:text-ink'}`}
              >
                <Table2 className="h-3.5 w-3.5" /> List
              </button>
              <button
                type="button"
                onClick={() => setViewMode('directory')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${viewMode === 'directory' ? 'bg-brand text-white' : 'text-muted hover:text-ink'}`}
              >
                <LayoutGrid className="h-3.5 w-3.5" /> Directory
              </button>
            </div>
          )}
          <Button variant="primary" onClick={handleAddEmployee}>
            <UserPlus className="h-4 w-4 mr-2" /> Add Employee
          </Button>
          <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
        </div>
      </div>

      {/* 3-Column Summary Strip (Total Employees | Active | Inactive — Matched to Photos 1, 2, 4) */}
      <div className="grid grid-cols-3 gap-2.5 mb-4">
        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          className={`tap-press rounded-2xl border p-3 text-left transition-all ${statusFilter === 'all' ? 'border-brand ring-1 ring-brand/40' : 'border-line'} bg-sky-soft/60`}
        >
          <p className="text-[11px] font-medium text-muted">Total Employees</p>
          <p className="mt-1 font-display text-xl font-bold text-ink tabular-nums">{allEmployees.length}</p>
        </button>
        <button
          type="button"
          onClick={() => setStatusFilter('active')}
          className={`tap-press rounded-2xl border p-3 text-left transition-all ${statusFilter === 'active' ? 'border-brand ring-1 ring-brand/40' : 'border-line'} bg-sage-soft/60`}
        >
          <p className="text-[11px] font-medium text-muted">Active</p>
          <p className="mt-1 font-display text-xl font-bold text-sage tabular-nums">
            {allEmployees.filter((e) => e.employmentStatus === 'active').length}
          </p>
        </button>
        <button
          type="button"
          onClick={() => setStatusFilter('inactive')}
          className={`tap-press rounded-2xl border p-3 text-left transition-all ${statusFilter === 'inactive' ? 'border-brand ring-1 ring-brand/40' : 'border-line'} bg-danger/10`}
        >
          <p className="text-[11px] font-medium text-muted">Inactive</p>
          <p className="mt-1 font-display text-xl font-bold text-danger tabular-nums">
            {allEmployees.filter((e) => e.employmentStatus !== 'active').length}
          </p>
        </button>
      </div>

      {/* Search & Filters */}
      <Card className="p-4 mb-4">
        <div className={`grid gap-3 ${isMobileShell ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'}`}>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted" />
            <Input
              placeholder="Search by code, name, mobile..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="on-leave">On Leave</option>
            </Select>
          </div>

          <div>
            <Select
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
            >
              <option value="all">All Companies</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Select
              value={siteFilter}
              onChange={(e) => setSiteFilter(e.target.value)}
            >
              <option value="all">All Sites</option>
              {sites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      {/* Empty / Filtered Fallback */}
      {employees.length === 0 ? (
        <Card className="p-8 text-center mb-4">
          <Users className="h-12 w-12 text-muted mx-auto mb-3" />
          <h3 className="font-semibold text-ink mb-1">No matching employees</h3>
          <p className="text-muted text-sm mb-4">Clear your search/filters or add a new employee record.</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setSearchTerm('')
                setStatusFilter('all')
                setCompanyFilter('all')
                setSiteFilter('all')
              }}
            >
              Clear Filters
            </Button>
            <Button variant="primary" onClick={handleAddEmployee}>
              <UserPlus className="h-4 w-4 mr-2" /> Add Employee
            </Button>
          </div>
        </Card>
      ) : isMobileShell || viewMode === 'directory' ? (
      <div className={isMobileShell ? 'space-y-2.5' : 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'}>
        {employees.map((employee) => (
          <Card key={employee.id} className="p-3.5">
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar name={employee.fullName} size="md" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{employee.fullName}</p>
                  <p className="text-xs text-muted truncate">
                    {employee.employeeCode} · {employee.designation || employee.department}
                  </p>
                  <p className="text-[11px] text-faint truncate mt-0.5">
                    {companyName(employee.company)} · {siteName(employee.workSite)}
                  </p>
                  <p className="text-[10px] text-faint mt-0.5">Joined: {employee.joiningDate || 'N/A'}</p>
                </div>
              </div>
              {getStatusBadge(employee.employmentStatus)}
            </div>
            <div className="mt-3 pt-2.5 border-t border-line/70 flex flex-wrap items-center justify-end gap-1.5">
              <Button variant="soft" size="sm" onClick={() => setProfileEmployee(employee)}>
                <UserCheck className="h-3.5 w-3.5 mr-1" /> Profile
              </Button>
              <Button variant="secondary" size="sm" onClick={() => handleEditEmployee(employee)}>
                <Edit2 className="h-3.5 w-3.5 mr-1" /> Edit
              </Button>
              {employee.employmentStatus === 'active' ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteEmployee(employee)}
                  className="text-danger hover:text-danger"
                >
                  <ShieldX className="h-3.5 w-3.5 mr-1" /> Deactivate
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    reactivateEmployee(employee.id)
                    notify({ tone: 'success', title: 'Employee reactivated', description: `${employee.fullName} is now Active.` })
                  }}
                  className="text-sage hover:text-sage"
                >
                  <UserCheck className="h-3.5 w-3.5 mr-1" /> Activate
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>
      ) : (
      /* Desktop Table */
      <div className="overflow-x-auto">
        <table className="w-full table-auto border-collapse">
          <thead>
            <tr className="border-b border-line/60 bg-surface/30">
              <th
                onClick={() => handleSort('employeeCode')}
                className="px-4 py-3 text-left text-xs font-medium text-muted cursor-pointer hover:text-ink"
              >
                <div className="flex items-center gap-1">
                  Employee Code
                  {sortBy === 'employeeCode' && (
                    sortOrder === 'asc' ? <SortAsc className="h-3 w-3" /> : <SortDesc className="h-3 w-3" />
                  )}
                </div>
              </th>
              <th
                onClick={() => handleSort('fullName')}
                className="px-4 py-3 text-left text-xs font-medium text-muted cursor-pointer hover:text-ink"
              >
                <div className="flex items-center gap-1">
                  Name
                  {sortBy === 'fullName' && (
                    sortOrder === 'asc' ? <SortAsc className="h-3 w-3" /> : <SortDesc className="h-3 w-3" />
                  )}
                </div>
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted">Company</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted">Site</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted">Department</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted">Designation</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-muted">Status</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-muted">Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((employee) => (
              <tr
                key={employee.id}
                className="border-b border-line/30 hover:bg-surface/30 transition-colors"
              >
                <td className="px-4 py-3 min-w-0">
                  <span className="font-medium text-ink">{employee.employeeCode}</span>
                </td>
                <td className="px-4 py-3 min-w-0">{employee.fullName}</td>
                <td className="px-4 py-3 min-w-0">{companyName(employee.company)}</td>
                <td className="px-4 py-3 min-w-0">{siteName(employee.workSite)}</td>
                <td className="px-4 py-3 min-w-0">{employee.department}</td>
                <td className="px-4 py-3 min-w-0">{employee.designation}</td>
                <td className="px-4 py-3 min-w-0">
                  {getStatusBadge(employee.employmentStatus)}
                </td>
                <td className="px-4 py-3 text-center min-w-0">
                  <div className="flex items-center justify-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setProfileEmployee(employee)}
                      title="View Profile & Documents"
                    >
                      <UserCheck className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleEditEmployee(employee)} title="Edit">
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    {employee.employmentStatus === 'active' ? (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteEmployee(employee)}
                        title="Deactivate"
                        className="text-danger hover:text-danger"
                      >
                        <ShieldX className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          reactivateEmployee(employee.id)
                          notify({ tone: 'success', title: 'Employee reactivated', description: `${employee.fullName} marked Active.` })
                        }}
                        title="Reactivate"
                        className="text-sage hover:text-sage"
                      >
                        <UserPlus className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-line/60">
          <p className="text-xs text-muted">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Edit Form Modal */}
      {formOpen && (
        <EmployeeForm
          employee={editingEmployee}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
          companies={companies}
          sites={sites}
        />
      )}

      {/* Employee Profile, Joining Details & Documents Modal */}
      <Modal
        open={Boolean(profileEmployee)}
        onClose={() => setProfileEmployee(null)}
        title={profileEmployee ? `${profileEmployee.fullName} (${profileEmployee.employeeCode})` : 'Employee Profile'}
        description={profileEmployee ? `${profileEmployee.designation || 'Staff'} · ${profileEmployee.department || 'Operations'}` : ''}
        size="lg"
      >
        {profileEmployee && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-canvas/50 p-3">
              <div className="flex items-center gap-3">
                <Avatar name={profileEmployee.fullName} size="md" />
                <div>
                  <p className="text-sm font-bold text-ink">{profileEmployee.fullName}</p>
                  <p className="text-xs text-muted">
                    {profileEmployee.mobile}{profileEmployee.alternateMobile ? ` · Alt: ${profileEmployee.alternateMobile}` : ''}
                  </p>
                </div>
              </div>
              {getStatusBadge(profileEmployee.employmentStatus)}
            </div>

            {/* 4-Tab Header (Profile | Documents | Attendance | Salary — Matched to Photo 3) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 rounded-xl border border-line bg-canvas/70 p-1">
              {(
                [
                  { id: 'profile', label: 'Profile' },
                  { id: 'documents', label: 'Documents' },
                  { id: 'attendance', label: 'Attendance' },
                  { id: 'salary', label: 'Salary' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setProfileTab(t.id)}
                  className={`rounded-lg px-2 py-1.5 text-xs font-semibold truncate transition-colors ${
                    profileTab === t.id ? 'bg-brand text-white shadow-sm' : 'text-muted hover:text-ink'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {profileTab === 'profile' && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
                <div className="rounded-xl border border-line p-3 space-y-1">
                  <p className="text-[10px] font-bold uppercase text-faint flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5" /> Company &amp; Site
                  </p>
                  <p className="font-semibold text-ink">{companyName(profileEmployee.company)}</p>
                  <p className="text-muted">{siteName(profileEmployee.workSite)}</p>
                </div>
                <div className="rounded-xl border border-line p-3 space-y-1">
                  <p className="text-[10px] font-bold uppercase text-faint flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> Joining Details
                  </p>
                  <p className="font-semibold text-ink">Joined: {profileEmployee.joiningDate || 'Not set'}</p>
                  <p className="text-muted">Supervisor: {profileEmployee.supervisor || 'Assigned Lead'}</p>
                </div>
              </div>
            )}

            {profileTab === 'attendance' && (
              <div className="rounded-xl border border-line p-3.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-ink">Attendance Log &amp; Shifts</p>
                  <p className="text-muted">Open Attendance module for daily/monthly calendar logs.</p>
                </div>
                <Button size="sm" variant="primary" onClick={() => { setProfileEmployee(null); navigate('/hr/attendance') }}>
                  Open Attendance
                </Button>
              </div>
            )}

            {profileTab === 'salary' && (
              <div className="rounded-xl border border-line p-3.5 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted">Per-Day Wage</span>
                  <span className="font-bold text-ink">₹{(profileEmployee.perDayWage || 750).toLocaleString('en-IN')}/day</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Estimated Monthly (26d)</span>
                  <span className="font-bold text-brand">₹{((profileEmployee.perDayWage || 750) * 26).toLocaleString('en-IN')}</span>
                </div>
                <Button size="sm" variant="secondary" className="w-full" onClick={() => { setProfileEmployee(null); navigate('/hr/salary-status') }}>
                  View Full Salary &amp; Slips
                </Button>
              </div>
            )}

            {/* Employee Documents Upload & List */}
            {(profileTab === 'documents' || profileTab === 'profile') && (
            <div className="rounded-xl border border-line p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-faint flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5" /> Employee Documents
                </h4>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={docCategory}
                    onChange={(e) => setDocCategory(e.target.value)}
                    className="h-8 rounded-lg border border-line bg-surface px-2 text-xs text-ink"
                  >
                    <option value="Aadhaar / ID Card">Aadhaar / ID Card</option>
                    <option value="Joining Letter">Joining Letter</option>
                    <option value="PAN / Bank Passbook">PAN / Bank Passbook</option>
                    <option value="Safety / Trade Cert">Safety / Trade Cert</option>
                  </select>
                  <label className="cursor-pointer inline-flex items-center gap-1 rounded-lg bg-brand text-white px-2.5 py-1.5 text-xs font-semibold hover:bg-brand-deep">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Document</span>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        if (f) handleUploadEmpDoc(profileEmployee.id, f)
                      }}
                    />
                  </label>
                </div>
              </div>
              {empDocs.filter((d) => d.employeeId === profileEmployee.id).length === 0 ? (
                <p className="text-xs text-muted">No documents uploaded for this employee yet.</p>
              ) : (
                <div className="space-y-1.5">
                  {empDocs
                    .filter((d) => d.employeeId === profileEmployee.id)
                    .map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between gap-2 rounded-lg border border-line bg-canvas/50 px-3 py-2 text-xs">
                        <div className="min-w-0">
                          <p className="font-semibold text-ink truncate">{doc.name}</p>
                          <p className="text-[11px] text-muted">{doc.category} · {doc.uploadedAt}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {doc.url && (
                            <a href={doc.url} download={doc.name} className="font-semibold text-brand hover:underline">
                              View
                            </a>
                          )}
                          <button type="button" onClick={() => handleRemoveEmpDoc(doc.id)} className="text-danger">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
            )}

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-line/70">
              {profileEmployee.employmentStatus !== 'active' ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    reactivateEmployee(profileEmployee.id)
                    setProfileEmployee({ ...profileEmployee, employmentStatus: 'active' })
                    notify({ tone: 'success', title: 'Employee Activated', description: `${profileEmployee.fullName} is active again.` })
                  }}
                >
                  Mark Active
                </Button>
              ) : (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    deleteEmployee(profileEmployee.id)
                    setProfileEmployee({ ...profileEmployee, employmentStatus: 'inactive' })
                  }}
                >
                  Mark Inactive
                </Button>
              )}
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  const target = profileEmployee
                  setProfileEmployee(null)
                  handleEditEmployee(target)
                }}
              >
                <Edit2 className="h-3.5 w-3.5 mr-1" /> Edit Employee
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </PageShell>
  )
}