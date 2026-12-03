import { useState, useCallback } from 'react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { useEmployeeMaster, type Employee } from '../../hooks/useEmployeeMaster'
import type { EmploymentStatus, Company, WorkSite } from '../../types'

interface EmployeeFormProps {
  employee?: Employee
  onClose: () => void
  onSuccess: () => void
  companies: Company[]
  sites: WorkSite[]
}

export function EmployeeForm({ employee, onClose, onSuccess, companies, sites }: EmployeeFormProps) {
  const [formData, setFormData] = useState({
    employeeCode: employee?.employeeCode ?? '',
    fullName: employee?.fullName ?? '',
    mobile: employee?.mobile ?? '',
    alternateMobile: employee?.alternateMobile ?? '',
    gender: (employee?.gender ?? '') as 'male' | 'female' | 'other' | '',
    dateOfBirth: employee?.dateOfBirth ?? '',
    qualification: employee?.qualification ?? '',
    joiningDate: employee?.joiningDate ?? new Date().toISOString().split('T')[0],
    company: employee?.company ?? companies[0]?.id ?? '',
    workSite: employee?.workSite ?? '',
    department: employee?.department ?? '',
    designation: employee?.designation ?? '',
    supervisor: employee?.supervisor ?? '',
    employmentStatus: (employee?.employmentStatus ?? 'active') as EmploymentStatus,
    perDayWage: employee?.perDayWage ? String(employee.perDayWage) : '',
    bankDetailsStatus: (employee?.bankDetailsStatus ?? 'pending') as 'pending' | 'verified' | 'rejected',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Populate form if editing
  const { addEmployee, updateEmployee } = useEmployeeMaster()

  // Filter sites by selected company
  const filteredSites = sites.filter((s) => s.company === formData.company)

  // Validation
  const validate = useCallback(() => {
    const newErrors: Record<string, string> = {}

    if (!formData.employeeCode.trim()) {
      newErrors.employeeCode = 'Employee code is required'
    }

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required'
    }

    if (!formData.mobile.trim()) {
      newErrors.mobile = 'Mobile number is required'
    } else if (!/^\d{10}$/.test(formData.mobile)) {
      newErrors.mobile = 'Mobile number must be 10 digits'
    }

    if (!formData.joiningDate) {
      newErrors.joiningDate = 'Joining date is required'
    }

    if (!formData.company) {
      newErrors.company = 'Company is required'
    }

    if (!formData.workSite) {
      newErrors.workSite = 'Work site is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [formData])

  const handleSubmit = useCallback(async () => {
    if (!validate()) return

    setIsSubmitting(true)
    try {
      if (employee) {
        await updateEmployee(employee.id, {
          ...formData,
          gender: formData.gender || undefined,
          joiningDate: formData.joiningDate,
          perDayWage: formData.perDayWage ? parseFloat(formData.perDayWage) : undefined,
          updatedAt: new Date().toISOString(),
        })
      } else {
        const now = new Date().toISOString()
        await addEmployee({
          id: `emp-${Date.now().toString(36)}`,
          employeeCode: formData.employeeCode.trim(),
          fullName: formData.fullName.trim(),
          mobile: formData.mobile.trim(),
          alternateMobile: formData.alternateMobile.trim() || undefined,
          gender: formData.gender || undefined,
          dateOfBirth: formData.dateOfBirth || undefined,
          qualification: formData.qualification.trim() || undefined,
          joiningDate: formData.joiningDate,
          company: formData.company,
          workSite: formData.workSite,
          department: formData.department.trim() || undefined,
          designation: formData.designation.trim() || undefined,
          supervisor: formData.supervisor.trim() || undefined,
          employmentStatus: formData.employmentStatus,
          perDayWage: formData.perDayWage ? parseFloat(formData.perDayWage) : undefined,
          bankDetailsStatus: formData.bankDetailsStatus,
          createdAt: now,
          updatedAt: now,
        })
      }
      onSuccess()
      onClose()
    } catch (error) {
      console.error('Error saving employee:', error)
    } finally {
      setIsSubmitting(false)
    }
  }, [formData, employee, addEmployee, updateEmployee, validate, onSuccess, onClose])

  const handleClose = () => {
    setFormData({
      employeeCode: '',
      fullName: '',
      mobile: '',
      alternateMobile: '',
      gender: '',
      dateOfBirth: '',
      qualification: '',
      joiningDate: new Date().toISOString().split('T')[0],
      company: '',
      workSite: '',
      department: '',
      designation: '',
      supervisor: '',
      employmentStatus: 'active',
      perDayWage: '',
      bankDetailsStatus: 'pending',
    })
    setErrors({})
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-surface rounded-t-3xl sm:rounded-3xl shadow-pop mx-4 max-w-2xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="border-b border-line/80 px-5 py-4 sm:px-6">
          <h3 className="font-display text-lg font-semibold text-ink flex items-center gap-2">
            {employee ? 'Edit Employee' : 'Add New Employee'}
          </h3>
          <p className="text-sm text-muted mt-1">
            {employee ? 'Update employee information' : 'Enter employee details to create a new record'}
          </p>
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-4">
            {/* Row 1: Employee Code & Full Name */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-ink mb-1 block">Employee Code *</label>
                <Input
                  value={formData.employeeCode}
                  onChange={(e) => setFormData({ ...formData, employeeCode: e.target.value })}
                  placeholder="EMP001"
                  className={errors.employeeCode ? 'border-danger' : ''}
                />
                {errors.employeeCode && <p className="text-xs text-danger mt-1">{errors.employeeCode}</p>}
              </div>

              <div>
                <label className="text-xs font-medium text-ink mb-1 block">Full Name *</label>
                <Input
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="John Doe"
                  className={errors.fullName ? 'border-danger' : ''}
                />
                {errors.fullName && <p className="text-xs text-danger mt-1">{errors.fullName}</p>}
              </div>
            </div>

            {/* Row 2: Mobile Numbers */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-ink mb-1 block">Mobile Number *</label>
                <Input
                  type="tel"
                  value={formData.mobile}
                  onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                  placeholder="9876543210"
                  className={errors.mobile ? 'border-danger' : ''}
                />
                {errors.mobile && <p className="text-xs text-danger mt-1">{errors.mobile}</p>}
              </div>

              <div>
                <label className="text-xs font-medium text-ink mb-1 block">Alternate Mobile</label>
                <Input
                  type="tel"
                  value={formData.alternateMobile}
                  onChange={(e) => setFormData({ ...formData, alternateMobile: e.target.value })}
                  placeholder="9876543211"
                />
              </div>
            </div>

            {/* Row 3: Gender & Date of Birth */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-ink mb-1 block">Gender</label>
                <Select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}
                  options={[
                    { value: 'male', label: 'Male' },
                    { value: 'female', label: 'Female' },
                    { value: 'other', label: 'Other' },
                  ]}
                  placeholder="Select gender"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-ink mb-1 block">Date of Birth</label>
                <Input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                />
              </div>
            </div>

            {/* Row 4: Company & Work Site */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-ink mb-1 block">Company *</label>
                <Select
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value, workSite: '' })}
                  options={companies.map((c) => ({ value: c.id, label: c.name }))}
                  placeholder="Select company"
                  className={errors.company ? 'border-danger' : ''}
                />
                {errors.company && <p className="text-xs text-danger mt-1">{errors.company}</p>}
              </div>

              <div>
                <label className="text-xs font-medium text-ink mb-1 block">Work Site *</label>
                <Select
                  value={formData.workSite}
                  onChange={(e) => setFormData({ ...formData, workSite: e.target.value })}
                  options={filteredSites.map((s) => ({ value: s.id, label: s.name }))}
                  placeholder="Select site"
                  disabled={filteredSites.length === 0}
                  className={errors.workSite ? 'border-danger' : ''}
                />
                {errors.workSite && <p className="text-xs text-danger mt-1">{errors.workSite}</p>}
              </div>
            </div>

            {/* Row 5: Department & Designation */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-ink mb-1 block">Department</label>
                <Input
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  placeholder="Sales, Marketing, IT..."
                />
              </div>

              <div>
                <label className="text-xs font-medium text-ink mb-1 block">Designation</label>
                <Input
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                  placeholder="Manager, Executive..."
                />
              </div>
            </div>

            {/* Row 6: Supervisor & Joining Date */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-ink mb-1 block">Supervisor</label>
                <Input
                  value={formData.supervisor}
                  onChange={(e) => setFormData({ ...formData, supervisor: e.target.value })}
                  placeholder="Supervisor name"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-ink mb-1 block">Joining Date *</label>
                <Input
                  type="date"
                  value={formData.joiningDate}
                  onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                  className={errors.joiningDate ? 'border-danger' : ''}
                />
                {errors.joiningDate && <p className="text-xs text-danger mt-1">{errors.joiningDate}</p>}
              </div>
            </div>

            {/* Row 7: Qualification & Wage */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-ink mb-1 block">Qualification</label>
                <Input
                  value={formData.qualification}
                  onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                  placeholder="B.A, B.Com, ITI..."
                />
              </div>

              <div>
                <label className="text-xs font-medium text-ink mb-1 block">Per-Day Wage (₹)</label>
                <Input
                  type="number"
                  value={formData.perDayWage}
                  onChange={(e) => setFormData({ ...formData, perDayWage: e.target.value })}
                  placeholder="350"
                />
              </div>
            </div>

            {/* Status & Bank Details */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-ink mb-1 block">Employment Status</label>
                <Select
                  value={formData.employmentStatus}
                  onChange={(e) => setFormData({ ...formData, employmentStatus: e.target.value as EmploymentStatus })}
                  options={[
                    { value: 'active', label: 'Active' },
                    { value: 'inactive', label: 'Inactive' },
                    { value: 'on-leave', label: 'On Leave' },
                    { value: 'terminated', label: 'Terminated' },
                    { value: 'on-hold', label: 'On Hold' },
                  ]}
                  placeholder="Select status"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-ink mb-1 block">Bank Details Status</label>
                <Select
                  value={formData.bankDetailsStatus}
                  onChange={(e) => setFormData({ ...formData, bankDetailsStatus: e.target.value as any })}
                  options={[
                    { value: 'pending', label: 'Pending' },
                    { value: 'verified', label: 'Verified' },
                    { value: 'rejected', label: 'Rejected' },
                  ]}
                  placeholder="Select status"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-line/80 px-5 py-4 sm:px-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={isSubmitting}>
            Save Employee
          </Button>
        </div>
      </div>
    </div>
  )
}