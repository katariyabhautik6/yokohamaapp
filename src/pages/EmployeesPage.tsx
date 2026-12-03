import { useState } from 'react'
import { Users, UserPlus, Search, SortAsc, SortDesc, ChevronLeft, ChevronRight, Edit2, UserCheck, ShieldX } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useEmployeeMaster, type Employee } from '../hooks/useEmployeeMaster'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { Select } from '../components/ui/Select'
import { PageShell } from '../components/layout/PageShell'
import { EmployeeForm } from '../components/hr/EmployeeForm'

export function EmployeesPage() {
  const navigate = useNavigate()
  const {
    employees,
    totalEmployees,
    totalPages,
    currentPage,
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
    companies,
    sites,
  } = useEmployeeMaster()

  // Edit dialog state
  const [formOpen, setFormOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<Employee | undefined>(undefined)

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

  if (employees.length === 0) {
    return (
      <PageShell
        title="Employee Master"
        description="Complete employee records across all companies. Employee codes are unique and records are preserved after deactivation."
        crumbs={[{ label: 'HR & Wages' }, { label: 'Employees' }]}
        icon={<Users className="h-6 w-6" />}
      >
        <div className="flex items-center gap-2 mb-4">
          <Button variant="primary" onClick={handleAddEmployee}>
            <UserPlus className="h-4 w-4 mr-2" /> Add Employee
          </Button>
          <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
        </div>

        <Card className="p-8 text-center">
          <Users className="h-12 w-12 text-muted mx-auto mb-4" />
          <h3 className="font-semibold text-ink mb-2">No employee records</h3>
          <p className="text-muted text-sm mb-4">Create employee records to start managing your workforce. Each employee code must be unique.</p>
          <Button variant="primary" onClick={handleAddEmployee}>
            <UserPlus className="h-4 w-4 mr-2" /> Add First Employee
          </Button>
        </Card>
      </PageShell>
    )
  }

  return (
    <PageShell
      title="Employee Master"
      description="Complete employee records across all companies. Employee codes are unique and records are preserved after deactivation."
      crumbs={[{ label: 'HR & Wages' }, { label: 'Employees' }]}
      icon={<Users className="h-6 w-6" />}
    >
      {/* Header with Actions */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <p className="text-sm text-muted">{totalEmployees} employees</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="primary" onClick={handleAddEmployee}>
            <UserPlus className="h-4 w-4 mr-2" /> Add Employee
          </Button>
          <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
        </div>
      </div>

      {/* Search & Filters */}
      <Card className="p-4 mb-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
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

      {/* Table */}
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
                      onClick={() => handleEditEmployee(employee)}
                      title="View Profile"
                    >
                      <UserCheck className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleEditEmployee(employee)} title="Edit">
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    {employee.employmentStatus === 'active' && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteEmployee(employee)}
                        title="Deactivate"
                        className="text-danger hover:text-danger"
                      >
                        <ShieldX className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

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
              onClick={() => {}}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => {}}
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
    </PageShell>
  )
}