import { useState } from 'react'
import { readJson, writeJson } from '../lib/storage'
import type { Attendance, AttendanceImportRow, Employee, AttendanceStatus } from '../types'

const ATTENDANCE_KEY = 'hr.attendance'

export function useAttendanceImport() {
  const [importedRows, setImportedRows] = useState<AttendanceImportRow[]>([])
  const [isProcessing, setIsProcessing] = useState(false)

  // Load employee lookup for validation
  const employees = readJson('hr.employees', [], (v: unknown): v is Employee[] => Array.isArray(v)) || []
  const employeeCodes = new Set(employees.map((e) => e.employeeCode))

  // Validate imported rows
  const validateRows = (rows: { employeeCode: string; date: string; status: string }[]): AttendanceImportRow[] => {
    return rows.map((row, index) => {
      const isValidEmployee = employeeCodes.has(row.employeeCode)
      const isValidDate = !isNaN(Date.parse(row.date))
      const isValidStatus = ['present', 'absent', 'half-day', 'leave', 'pending', 'late'].includes(row.status)

      const errors: string[] = []
      if (!isValidEmployee) errors.push('Unknown employee code')
      if (!isValidDate) errors.push('Invalid date format')
      if (!isValidStatus) errors.push('Invalid attendance status')

      return {
        employeeCode: row.employeeCode,
        date: row.date,
        status: row.status as AttendanceStatus,
        isValid: errors.length === 0,
        error: errors.length > 0 ? errors.join(', ') : undefined,
        sourceRecordIndex: index,
      }
    })
  }

  // Process import
  const processImport = async (rows: { employeeCode: string; date: string; status: string }[]): Promise<{ success: number; rejected: number }> => {
    setIsProcessing(true)

    try {
      // Validate rows
      let validatedRows = validateRows(rows)

      // Check for duplicates
      const existingAttendance = readJson(ATTENDANCE_KEY, [], (v: unknown): v is Attendance[] => Array.isArray(v)) || []
      const existingKeys = new Set(existingAttendance.map((a) => `${a.employeeCode}-${a.date}`))

      validatedRows = validatedRows.map((row) => {
        if (existingKeys.has(`${row.employeeCode}-${row.date}`) && row.isValid) {
          return {
            ...row,
            isValid: false,
            error: row.error ? `${row.error}; Duplicate` : 'Duplicate record',
          }
        }
        return row
      })

      setImportedRows(validatedRows)

      // Show preview
      const validRows = validatedRows.filter((r) => r.isValid)

      return {
        success: validRows.length,
        rejected: validatedRows.length - validRows.length,
      }
    } catch (error) {
      console.error('Import error:', error)
      return { success: 0, rejected: rows.length }
    } finally {
      setIsProcessing(false)
    }
  }

  // Save to localStorage
  const saveAttendance = () => {
    const validRows = importedRows.filter((r) => r.isValid)
    const existingAttendance = readJson(ATTENDANCE_KEY, [], (v: unknown): v is Attendance[] => Array.isArray(v)) || []

    // Find employee details
    const employeeMap = new Map(employees.map((e) => [e.employeeCode, e]))

    const newRecords = validRows.map((row) => ({
      id: crypto.randomUUID(),
      employeeId: employeeMap.get(row.employeeCode)?.id || '',
      employeeCode: row.employeeCode,
      employeeName: employeeMap.get(row.employeeCode)?.fullName || row.employeeCode,
      company: employeeMap.get(row.employeeCode)?.company || 'Unknown',
      workSite: employeeMap.get(row.employeeCode)?.workSite || 'Unknown',
      date: row.date,
      status: row.status as AttendanceStatus,
      source: 'company',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }))

    const updated = [...existingAttendance, ...newRecords]
    writeJson(ATTENDANCE_KEY, updated)
    window.dispatchEvent(new CustomEvent('yokohama:attendance-updated'))
    return newRecords.length
  }

  return {
    importedRows,
    setImportedRows,
    isProcessing,
    validateRows,
    processImport,
    saveAttendance,
    employees,
    employeeCodes,
  }
}

export type { Attendance, AttendanceImportRow, Employee, AttendanceStatus } from '../types'