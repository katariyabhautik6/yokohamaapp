import { useState, useCallback, useMemo } from 'react'
import { readJson, writeJson } from '../lib/storage'
import type { 
  Employee,
  EmployeeQuery,
  QueryReply,
  QueryFormData,
  QueryCategory,
  QueryPriority,
  QueryStatus
} from '../types'

const EMPLOYEE_QUERIES_KEY = 'hr.employeeQueries'

// Re-export constants
export const QUERY_CATEGORIES: { value: QueryCategory; label: string; icon: string }[] = [
  { value: 'attendance-issue', label: 'Attendance Issue', icon: 'calendar-clock' },
  { value: 'salary-issue', label: 'Salary Issue', icon: 'wallet' },
  { value: 'advance-deduction', label: 'Advance Deduction', icon: 'hand-coins' },
  { value: 'ration-deduction', label: 'Ration Deduction', icon: 'utensils' },
  { value: 'payslip-request', label: 'Payslip Request', icon: 'file-text' },
  { value: 'bank-details-issue', label: 'Bank Details Issue', icon: 'landmark' },
  { value: 'other', label: 'Other', icon: 'help-circle' },
]

export const QUERY_PRIORITIES: { value: QueryPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
]

export const QUERY_STATUSES: { value: QueryStatus; label: string }[] = [
  { value: 'open', label: 'Open' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'waiting-for-employee', label: 'Waiting for Employee' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'rejected', label: 'Rejected' },
]

export function useEmployeeQueries() {
  const [queries, setQueries] = useState<EmployeeQuery[]>(() => {
    return readJson<EmployeeQuery[]>(EMPLOYEE_QUERIES_KEY, [], (v: unknown): v is EmployeeQuery[] => Array.isArray(v)) || []
  })

  const employees = readJson('hr.employees', [], (v: unknown): v is Employee[] => Array.isArray(v)) || []

  const saveQueries = useCallback((data: EmployeeQuery[]) => {
    setQueries(data)
    writeJson(EMPLOYEE_QUERIES_KEY, data)
  }, [])

  // Find employee by code
  const findEmployeeByCode = useCallback((code: string) => {
    return employees.find(e => e.employeeCode === code)
  }, [employees])

  // Search employees
  const searchEmployees = useCallback((query: string) => {
    if (!query.trim()) return []
    const q = query.toLowerCase()
    return employees.filter(e =>
      e.employeeCode.toLowerCase().includes(q) ||
      e.fullName.toLowerCase().includes(q) ||
      e.mobile.includes(q.replace(/\D/g, ''))
    )
  }, [employees])

  // Add new query
  const addQuery = useCallback((data: QueryFormData) => {
    const employee = findEmployeeByCode(data.employeeCode)
    if (!employee) {
      throw new Error('Employee not found')
    }

    const newQuery: EmployeeQuery = {
      id: crypto.randomUUID(),
      employeeId: employee.id,
      employeeCode: employee.employeeCode,
      employeeName: employee.fullName,
      company: employee.company,
      site: employee.workSite,
      subject: data.subject,
      description: data.description,
      category: data.category,
      priority: data.priority,
      status: 'open',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      replies: [],
    }

    const allQueries = readJson<EmployeeQuery[]>(EMPLOYEE_QUERIES_KEY, [], (v: unknown): v is EmployeeQuery[] => Array.isArray(v)) || []
    const updated = [...allQueries, newQuery]
    saveQueries(updated)
    return newQuery
  }, [findEmployeeByCode, saveQueries])

  // Update query status
  const updateQueryStatus = useCallback((id: string, status: QueryStatus, updatedBy: string) => {
    const allQueries = readJson<EmployeeQuery[]>(EMPLOYEE_QUERIES_KEY, [], (v: unknown): v is EmployeeQuery[] => Array.isArray(v)) || []
    const updated = allQueries.map(q =>
      q.id === id
        ? {
            ...q,
            status,
            updatedAt: new Date().toISOString(),
            resolvedAt: status === 'resolved' ? new Date().toISOString() : q.resolvedAt,
            resolvedBy: status === 'resolved' ? updatedBy : q.resolvedBy,
          }
        : q
    )
    saveQueries(updated)
  }, [saveQueries])

  // Assign query to staff
  const assignQuery = useCallback((id: string, assignedTo: string) => {
    const allQueries = readJson<EmployeeQuery[]>(EMPLOYEE_QUERIES_KEY, [], (v: unknown): v is EmployeeQuery[] => Array.isArray(v)) || []
    const updated = allQueries.map(q =>
      q.id === id
        ? { ...q, assignedTo, assignedAt: new Date().toISOString(), status: 'in-progress' as QueryStatus, updatedAt: new Date().toISOString() }
        : q
    )
    saveQueries(updated)
  }, [saveQueries])

  // Add reply (staff or employee)
  const addReply = useCallback((
    queryId: string,
    author: string,
    authorRole: 'employee' | 'staff',
    message: string,
    isInternal: boolean = false
  ) => {
    const allQueries = readJson<EmployeeQuery[]>(EMPLOYEE_QUERIES_KEY, [], (v: unknown): v is EmployeeQuery[] => Array.isArray(v)) || []
    const reply: QueryReply = {
      id: crypto.randomUUID(),
      queryId,
      author,
      authorRole,
      message,
      isInternal,
      createdAt: new Date().toISOString(),
    }

    const updated = allQueries.map(q =>
      q.id === queryId
        ? {
            ...q,
            replies: [...q.replies, reply],
            updatedAt: new Date().toISOString(),
            status: authorRole === 'staff' && q.status === 'open' ? 'in-progress' as QueryStatus : q.status,
          }
        : q
    )
    saveQueries(updated)
  }, [saveQueries])

  // Add internal remarks (staff only)
  const addInternalRemarks = useCallback((id: string, remarks: string) => {
    const allQueries = readJson<EmployeeQuery[]>(EMPLOYEE_QUERIES_KEY, [], (v: unknown): v is EmployeeQuery[] => Array.isArray(v)) || []
    const updated = allQueries.map(q =>
      q.id === id
        ? { ...q, internalRemarks: remarks, updatedAt: new Date().toISOString() }
        : q
    )
    saveQueries(updated)
  }, [saveQueries])

  // Get queries by employee
  const getQueriesByEmployee = useCallback((employeeId: string) => {
    return queries.filter(q => q.employeeId === employeeId)
  }, [queries])

  // Get queries by status
  const getQueriesByStatus = useCallback((status: QueryStatus) => {
    return queries.filter(q => q.status === status)
  }, [queries])

  // Get queries by category
  const getQueriesByCategory = useCallback((category: QueryCategory) => {
    return queries.filter(q => q.category === category)
  }, [queries])

  // Get assigned queries
  const getAssignedQueries = useCallback((staffName: string) => {
    return queries.filter(q => q.assignedTo === staffName)
  }, [queries])

  // Dashboard stats
  const stats = useMemo(() => {
    const open = queries.filter(q => q.status === 'open').length
    const inProgress = queries.filter(q => q.status === 'in-progress').length
    const waiting = queries.filter(q => q.status === 'waiting-for-employee').length
    const resolved = queries.filter(q => q.status === 'resolved').length
    const rejected = queries.filter(q => q.status === 'rejected').length
    const highPriority = queries.filter(q => q.priority === 'high' || q.priority === 'urgent').length
    const overdue = queries.filter(q => {
      const created = new Date(q.createdAt)
      const daysSince = (Date.now() - created.getTime()) / (1000 * 60 * 60 * 24)
      return (q.status === 'open' || q.status === 'in-progress') && daysSince > 3
    }).length

    return { open, inProgress, waiting, resolved, rejected, highPriority, overdue, total: queries.length }
  }, [queries])

  return {
    queries,
    stats,
    employees,
    findEmployeeByCode,
    searchEmployees,
    addQuery,
    updateQueryStatus,
    assignQuery,
    addReply,
    addInternalRemarks,
    getQueriesByEmployee,
    getQueriesByStatus,
    getQueriesByCategory,
    getAssignedQueries,
  }
}

// Re-export types for pages
export type { 
  EmployeeQuery, 
  QueryReply, 
  QueryFormData, 
  QueryCategory, 
  QueryPriority, 
  QueryStatus 
} from '../types'