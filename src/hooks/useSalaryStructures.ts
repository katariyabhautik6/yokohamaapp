import { useState } from 'react'
import { readJson, writeJson } from '../lib/storage'
import type { SalaryStructure, Company, WorkSite } from '../types'

const SALARY_STRUCTURES_KEY = 'hr.salaryStructures'

export function useSalaryStructures() {
  const [structures, setStructures] = useState<SalaryStructure[]>(() => {
    return readJson<SalaryStructure[]>(
      SALARY_STRUCTURES_KEY,
      [],
      (v: unknown): v is SalaryStructure[] => Array.isArray(v)
    ) || []
  })

  const companies = readJson('hr.companies', [], (v: unknown): v is Company[] => Array.isArray(v)) || []
  const sites = readJson('hr.sites', [], (v: unknown): v is WorkSite[] => Array.isArray(v)) || []

  const activeStructures = structures.filter((s) => s.isActive)
  const companyStructures = structures.reduce((acc: Record<string, SalaryStructure[]>, s) => {
    const companyKey = s.company || 'unknown'
    if (!acc[companyKey]) acc[companyKey] = []
    acc[companyKey].push(s)
    return acc
  }, {} as Record<string, SalaryStructure[]>)

  const siteStructures = structures.reduce((acc: Record<string, SalaryStructure[]>, s) => {
    const siteKey = s.site || 'unknown'
    if (!acc[siteKey]) acc[siteKey] = []
    acc[siteKey].push(s)
    return acc
  }, {} as Record<string, SalaryStructure[]>)

  const addStructure = (data: Omit<SalaryStructure, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newStructure: SalaryStructure = {
      id: crypto.randomUUID(),
      ...data,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    const updated = [...structures, newStructure]
    setStructures(updated)
    writeJson(SALARY_STRUCTURES_KEY, updated)
    return newStructure
  }

  const updateStructure = (id: string, data: Partial<SalaryStructure>) => {
    const updated = structures.map((s) => s.id === id ? { ...s, ...data, updatedAt: new Date().toISOString() } : s)
    setStructures(updated)
    writeJson(SALARY_STRUCTURES_KEY, updated)
  }

  const deleteStructure = (id: string) => {
    const updated = structures.filter((s) => s.id !== id)
    setStructures(updated)
    writeJson(SALARY_STRUCTURES_KEY, updated)
  }

  return {
    structures,
    activeStructures,
    companies,
    sites,
    companyStructures,
    siteStructures,
    addStructure,
    updateStructure,
    deleteStructure,
  }
}

export type { SalaryStructure, Company, WorkSite } from '../types'