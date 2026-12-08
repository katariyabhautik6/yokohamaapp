import { useEffect } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { ComingSoonDialog, ToastViewport } from './components/ui/Modal'
import { LoginScreen, PinLoginModal } from './components/auth/PinLoginModal'

// Page imports
import { DashboardPage } from './pages/DashboardPage'
import { RecruitmentOverviewPage } from './pages/RecruitmentOverviewPage'
import { CandidatesPage } from './pages/CandidatesPage'
import { CandidateProfilePage } from './pages/CandidateProfilePage'
import { JobRequirementsPage } from './pages/JobRequirementsPage'
import { JobRequirementDetailPage } from './pages/JobRequirementDetailPage'
import { ReferralsPage } from './pages/ReferralsPage'
import { FollowUpsPage } from './pages/FollowUpsPage'
import { ShortlistedCandidatesPage } from './pages/ShortlistedCandidatesPage'
import { PublicReferralPage } from './pages/PublicReferralPage'
import { EmployeesPage } from './pages/EmployeesPage'
import { AttendancePage } from './pages/AttendancePage'
import { AttendanceImportPage } from './pages/AttendanceImportPage'
import { PayrollPage } from './pages/PayrollPage'
import { MonthlyPayrollsPage } from './pages/MonthlyPayrollsPage'
import { SalaryStructuresPage } from './pages/SalaryStructuresPage'
import { PayslipsPage } from './pages/PayslipsPage'
import { EmployeeSalaryStatusPage } from './pages/EmployeeSalaryStatusPage'
import { AdvanceSalaryPage } from './pages/AdvanceSalaryPage'
import { EmployeeQueriesPage } from './pages/EmployeeQueriesPage'
import { BankDetailsPage } from './pages/BankDetailsPage'
import { AccountingOverviewPage } from './pages/AccountingOverviewPage'
import { InvoicesPage } from './pages/InvoicesPage'
import { GSTRecordsPage } from './pages/GSTRecordsPage'
import { PFESICPage } from './pages/PFESICPage'
import { ComplianceDocumentsPage } from './pages/ComplianceDocumentsPage'
import { UserManagementPage } from './pages/UserManagementPage'
import { RolesPermissionsPage } from './pages/RolesPermissionsPage'
import { SitesCompaniesPage } from './pages/SitesCompaniesPage'
import { SettingsPage } from './pages/SettingsPage'
import { NotificationsPage } from './pages/NotificationsPage'
import { ReportsPage } from './pages/ReportsPage'
import { MenuPage } from './pages/MenuPage'

function AuthRouteSync() {
  const { isAuthenticated, isLoggedOut, pinLoginOpen, setPinLoginOpen } = useApp()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const isPublic =
      location.pathname === '/' ||
      location.pathname === '/public-referral' ||
      location.pathname === '/apply' ||
      location.pathname === '/login'
    if ((!isAuthenticated || isLoggedOut) && !isPublic) {
      if (pinLoginOpen) setPinLoginOpen(false)
      navigate('/login', { replace: true })
    }
  }, [isAuthenticated, isLoggedOut, location.pathname, navigate, pinLoginOpen, setPinLoginOpen])

  return null
}

function LoginRouteGuard() {
  const { isAuthenticated } = useApp()
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }
  return <LoginScreen standalonePage />
}

function ProtectedLayout() {
  const { isAuthenticated } = useApp()
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  return <Layout />
}

function App() {
  return (
    <AppProvider>
      <ComingSoonDialog />
      <ToastViewport />
      <BrowserRouter>
        <AuthRouteSync />
        <PinLoginModal />
        <Routes>
          {/* Public referral / direct candidate application - outside main layout */}
          <Route path="public-referral" element={<PublicReferralPage />} />
          <Route path="apply" element={<PublicReferralPage />} />
          <Route path="/" element={<LoginRouteGuard />} />
          <Route path="login" element={<LoginRouteGuard />} />

          <Route element={<ProtectedLayout />}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="recruitment" element={<RecruitmentOverviewPage />} />
            <Route path="recruitment/candidates" element={<CandidatesPage />} />
            <Route path="recruitment/candidates/add" element={<CandidatesPage />} />
            <Route path="recruitment/candidates/:id" element={<CandidateProfilePage />} />
            <Route path="recruitment/job-requirements" element={<JobRequirementsPage />} />
            <Route path="recruitment/job-requirements/add" element={<JobRequirementsPage />} />
            <Route path="recruitment/job-requirements/:id" element={<JobRequirementDetailPage />} />
            <Route path="recruitment/referrals" element={<ReferralsPage />} />
            <Route path="recruitment/follow-ups" element={<FollowUpsPage />} />
            <Route path="recruitment/shortlisted" element={<ShortlistedCandidatesPage />} />
            <Route path="hr/employees" element={<EmployeesPage />} />
            <Route path="hr/attendance" element={<AttendancePage />} />
            <Route path="hr/attendance/import" element={<AttendanceImportPage />} />
            <Route path="hr/payroll" element={<PayrollPage />} />
            <Route path="hr/payroll/monthly" element={<MonthlyPayrollsPage />} />
            <Route path="hr/payroll/structures" element={<SalaryStructuresPage />} />
            <Route path="hr/payslips" element={<PayslipsPage />} />
            <Route path="hr/salary-status" element={<EmployeeSalaryStatusPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="support/advance-salary" element={<AdvanceSalaryPage />} />
            <Route path="support/queries" element={<EmployeeQueriesPage />} />
            <Route path="support/bank-details" element={<BankDetailsPage />} />
            <Route path="accounting" element={<AccountingOverviewPage />} />
            <Route path="accounting/invoices" element={<InvoicesPage />} />
            <Route path="accounting/gst" element={<GSTRecordsPage />} />
            <Route path="accounting/pf-esic" element={<PFESICPage />} />
            <Route path="accounting/compliance" element={<ComplianceDocumentsPage />} />
            <Route path="admin/users" element={<UserManagementPage />} />
            <Route path="admin/roles" element={<RolesPermissionsPage />} />
            <Route path="admin/sites" element={<SitesCompaniesPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="menu" element={<MenuPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}

export default App
