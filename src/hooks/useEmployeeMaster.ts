import { useState, useMemo, useCallback } from 'react'
import { readJson, writeJson } from '../lib/storage'
import type { Employee, EmploymentStatus } from '../types'

const EMPLOYEES_KEY = 'hr.employees'

/* ------------------------------------------------------------------
   Companies & Sites lookup
   ----------------------------------------------------------------- */

export function useCompanySiteData() {
  const companies = readJson('hr.companies', [], (v: unknown): v is any[] => Array.isArray(v)) || []
  const sites = readJson('hr.sites', [], (v: unknown): v is any[] => Array.isArray(v)) || []

  const sitesByCompany = useMemo(() => {
    return sites.reduce((acc: Record<string, any[]>, site: any) => {
      if (!acc[site.company]) acc[site.company] = []
      acc[site.company].push(site)
      return acc
    }, {} as Record<string, any[]>)
  }, [sites])

  return { companies, sites, sitesByCompany }
}

/* ------------------------------------------------------------------
   Employee Master with Search, Filter, Sort, Pagination
   ----------------------------------------------------------------- */

export function useEmployeeMaster() {
  const [employees, setEmployees] = useState<Employee[]>(() => {
    return readJson<Employee[]>(EMPLOYEES_KEY, [], (v: unknown): v is Employee[] => Array.isArray(v)) || []
  })

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<EmploymentStatus | 'all'>('all')
  const [companyFilter, setCompanyFilter] = useState<string>('all')
  const [siteFilter, setSiteFilter] = useState<string>('all')
  const [departmentFilter, setDepartmentFilter] = useState<string>('all')
  const [supervisorFilter, setSupervisorFilter] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'employeeCode' | 'fullName' | 'company' | 'employmentStatus'>('fullName')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 20

  // Get company/site data for filters
  const { companies, sites, sitesByCompany } = useCompanySiteData()

  // Filter employees
  const filteredEmployees = useMemo(() => {
    return employees.filter((e: Employee) => {
      const matchesSearch =
        e.employeeCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.mobile.includes(searchTerm.replace(/\D/g, ''))

      const matchesStatus = statusFilter === 'all' || e.employmentStatus === statusFilter
      const matchesCompany = companyFilter === 'all' || e.company === companyFilter
      const matchesSite = siteFilter === 'all' || e.workSite === siteFilter
      const matchesDepartment = departmentFilter === 'all' || e.department === departmentFilter
      const matchesSupervisor = supervisorFilter === 'all' || e.supervisor === supervisorFilter

      return matchesSearch && matchesStatus && matchesCompany && matchesSite && matchesDepartment && matchesSupervisor
    })
  }, [employees, searchTerm, statusFilter, companyFilter, siteFilter, departmentFilter, supervisorFilter])

  // Sort employees
  const sortedEmployees = useMemo(() => {
    return [...filteredEmployees].sort((a, b) => {
      const aVal = a[sortBy]
      const bVal = b[sortBy]
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortOrder === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
      }
      return 0
    })
  }, [filteredEmployees, sortBy, sortOrder])

  // Paginate
  const paginatedEmployees = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return sortedEmployees.slice(start, start + pageSize)
  }, [sortedEmployees, currentPage])

  // CRUD operations
  const addEmployee = useCallback((employee: Employee) => {
    const all = readJson<Employee[]>(EMPLOYEES_KEY, [], (v: unknown): v is Employee[] => Array.isArray(v)) || []
    if (all.find((e) => e.employeeCode === employee.employeeCode)) {
      throw new Error('Employee code must be unique')
    }
    const newEmployee = {
      ...employee,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    const updated = [...all, newEmployee]
    setEmployees(updated)
    writeJson(EMPLOYEES_KEY, updated)
    return newEmployee
  }, [])

  const updateEmployee = useCallback((id: string, data: Partial<Employee>) => {
    const all = readJson<Employee[]>(EMPLOYEES_KEY, [], (v: unknown): v is Employee[] => Array.isArray(v)) || []
    const updated = all.map((e) =>
      e.id === id ? { ...e, ...data, updatedAt: new Date().toISOString() } : e
    )
    setEmployees(updated)
    writeJson(EMPLOYEES_KEY, updated)
  }, [])

  const deleteEmployee = useCallback((id: string) => {
    // Soft delete - mark as inactive
    updateEmployee(id, { employmentStatus: 'inactive' })
  }, [updateEmployee])

  const reactivateEmployee = useCallback((id: string) => {
    updateEmployee(id, { employmentStatus: 'active' })
  }, [updateEmployee])

  // Get unique values for filters
  const uniqueDepartments = useMemo(() => {
    return Array.from(new Set(employees.map((e) => e.department).filter(Boolean))) as string[]
  }, [employees])

  const uniqueSupervisors = useMemo(() => {
    return Array.from(new Set(employees.map((e) => e.supervisor).filter(Boolean))) as string[]
  }, [employees])

  // Search employees for autocomplete
  const searchEmployees = useCallback((query: string) => {
    if (!query.trim()) return []
    const q = query.toLowerCase()
    return employees.filter(e =>
      e.employeeCode.toLowerCase().includes(q) ||
      e.fullName.toLowerCase().includes(q) ||
      e.mobile.includes(q.replace(/\D/g, ''))
    )
  }, [employees])

  return {
    allEmployees: employees,
    employees: paginatedEmployees,
    totalEmployees: filteredEmployees.length,
    totalPages: Math.ceil(sortedEmployees.length / pageSize),
    currentPage,
    setCurrentPage,
    pageSize,
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    companyFilter,
    setCompanyFilter,
    siteFilter,
    setSiteFilter,
    departmentFilter,
    setDepartmentFilter,
    supervisorFilter,
    setSupervisorFilter,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    reactivateEmployee,
    companies,
    sites,
    uniqueDepartments,
    uniqueSupervisors,
    sitesByCompany,
    searchEmployees,
    // Reset filters
    resetFilters: () => {
      setSearchTerm('')
      setStatusFilter('all')
      setCompanyFilter('all')
      setSiteFilter('all')
      setDepartmentFilter('all')
      setSupervisorFilter('all')
      setCurrentPage(1)
    },
  }
}

export type { Employee, EmploymentStatus } from '../types'