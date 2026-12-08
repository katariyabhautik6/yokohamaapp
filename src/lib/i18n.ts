export type AppLanguage = 'en' | 'simple-hi' | 'gu'

export const LANGUAGE_LABELS: Record<AppLanguage, string> = {
  en: 'English',
  'simple-hi': 'हिंदी',
  gu: 'ગુજરાતી',
}

const TRANSLATIONS = {
  en: {
    goodMorning: 'Good Morning,',
    welcomeBack: 'Welcome back to Crown Pvt. Ltd.',
    quickActions: 'Quick Actions',
    overview: 'Overview',
    viewDetails: 'View Details',
    viewAll: 'View All',
    recentActivities: 'Recent Activities',
    addCandidate: 'Add Candidate',
    addEmployee: 'Add Employee',
    createJob: 'Create Job',
    applyLeave: 'Apply Leave',
    myPayslips: 'My Payslips',
    myQueries: 'My Queries',
    dashboard: 'Dashboard',
    attendance: 'Attendance',
    employees: 'Employees',
    mySalary: 'My Salary',
    more: 'More',
  },
  'simple-hi': {
    goodMorning: 'नमस्ते,',
    welcomeBack: 'क्राउन प्रा. लि. ऐप में स्वागत है',
    quickActions: 'त्वरित कार्य',
    overview: 'मुख्य जानकारी',
    viewDetails: 'विवरण देखें',
    viewAll: 'सभी देखें',
    recentActivities: 'हाल की गतिविधि',
    addCandidate: 'उम्मीदवार जोड़ें',
    addEmployee: 'कर्मचारी जोड़ें',
    createJob: 'नई वैकेंसी',
    applyLeave: 'छुट्टी लें',
    myPayslips: 'सैलरी स्लिप',
    myQueries: 'सवाल पूछें',
    dashboard: 'होम',
    attendance: 'हाजिरी',
    employees: 'कर्मचारी',
    mySalary: 'मेरी सैलरी',
    more: 'अन्य',
  },
  gu: {
    goodMorning: 'નમસ્તે,',
    welcomeBack: 'ક્રાઉન પ્રા. લિ. એપમાં સ્વાગત છે',
    quickActions: 'ઝડપી કાર્યો',
    overview: 'મુખ્ય વિગતો',
    viewDetails: 'વિગતો જુઓ',
    viewAll: 'બધું જુઓ',
    recentActivities: 'તાજેતરની પ્રવૃત્તિ',
    addCandidate: 'ઉમેદવાર ઉમેરો',
    addEmployee: 'કર્મચારી ઉમેરો',
    createJob: 'નવી જગ્યા',
    applyLeave: 'રજા અરજી',
    myPayslips: 'પગાર સ્લિપ',
    myQueries: 'પ્રશ્ન પૂછો',
    dashboard: 'હોમ',
    attendance: 'હાજરી',
    employees: 'કર્મચારી',
    mySalary: 'મારો પગાર',
    more: 'વધુ',
  },
} as const

export function getLabels(lang: AppLanguage) {
  return TRANSLATIONS[lang] ?? TRANSLATIONS.en
}
