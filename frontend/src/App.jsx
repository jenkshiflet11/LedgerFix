import React, { useState, useEffect } from 'react'
import {
  Upload,
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle,
  TrendingDown,
  Users,
  DollarSign,
  AlertCircle,
  RotateCcw,
  Sparkles,
  Loader,
  ArrowRight,
  ShieldAlert,
  Info,
  Layers,
  FileText,
  X,
  HelpCircle,
  FileCode
} from 'lucide-react'

// Severity styling helpers
const getSeverityBadge = (severity) => {
  switch (severity) {
    case 'high':
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">
          <ShieldAlert className="w-3.5 h-3.5 mr-1" />
          High Severity
        </span>
      )
    case 'medium':
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
          <AlertTriangle className="w-3.5 h-3.5 mr-1" />
          Medium Severity
        </span>
      )
    case 'warning':
    default:
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
          <Info className="w-3.5 h-3.5 mr-1" />
          Warning
        </span>
      )
  }
}

// Issue Type Metadata (for pretty display)
const ISSUE_TYPES = {
  negative_balances: {
    title: 'Negative Balances',
    description: 'Asset accounts (like Cash or bank balances) showing negative balances, indicating potential recording errors or overdrafts.',
    icon: TrendingDown,
    color: 'text-rose-600 bg-rose-50 border-rose-200'
  },
  uncategorized_transactions: {
    title: 'Uncategorized Transactions',
    description: 'Balances residing in Uncategorized Expense, Uncategorized Income, or Suspense/Clearing accounts that must be reassigned.',
    icon: HelpCircle,
    color: 'text-amber-600 bg-amber-50 border-amber-200'
  },
  duplicate_vendors: {
    title: 'Duplicate Vendors',
    description: 'Vendors or accounts with near-identical names that indicate redundant profiles and possible duplicate entries.',
    icon: Users,
    color: 'text-indigo-600 bg-indigo-50 border-indigo-200'
  },
  deferred_revenue_issues: {
    title: 'Deferred Revenue Issues',
    description: 'Unearned income that is misclassified under P&L accounts instead of Balance Sheet liabilities, or showing negative balances.',
    icon: DollarSign,
    color: 'text-emerald-600 bg-emerald-50 border-emerald-200'
  },
  unreconciled_accounts: {
    title: 'Unreconciled Accounts',
    description: 'Discrepancy accounts with active balances or Trial Balances where debits do not equal credits.',
    icon: AlertCircle,
    color: 'text-purple-600 bg-purple-50 border-purple-200'
  }
}

// Actionable suggestions for the accountant based on issue type
const getActionSuggestion = (type, accountName, amount) => {
  switch (type) {
    case 'negative_balances':
      if (accountName.toLowerCase().includes('receivable') || accountName.toLowerCase().includes('a/r')) {
        return "Review outstanding customer balances. Check for unapplied customer credit memos or payments received that haven't been linked to an open invoice."
      }
      return "Cross-reference with recent bank statements. Verify that all deposits have been recorded and check for duplicate expense entries or unrecorded transfers."
    case 'uncategorized_transactions':
      return `Locate the detail ledger for '${accountName}'. Audit individual transactions and recategorize them to their respective chart of accounts based on receipts or invoices.`
    case 'duplicate_vendors':
      return "Merge these duplicate vendor profiles in QuickBooks. This preserves complete historical transaction details under a single unified vendor record."
    case 'deferred_revenue_issues':
      if (Math.abs(amount) > 0) {
        return "Verify your revenue recognition journal entries. Ensure that deferred revenue is moved to actual revenue only as services are delivered or milestones are hit."
      }
      return "Correct the account type in your Chart of Accounts. Move this account from the Income/Expense statement into Current Liabilities on the Balance Sheet."
    case 'unreconciled_accounts':
      return "Run a full bank reconciliation report. Identify uncleared checks or outstanding deposits that are inflating or deflating the bank account ledger."
    default:
      return "Review the source transactions in QuickBooks to identify and adjust the mismatched entries."
  }
}

// Pricing Page Component
function PricingPage({ onSelectFree, proUrl, unlimitedUrl }) {
  return (
    <div className="space-y-12 max-w-6xl mx-auto py-4">
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-none">
          Simple, Transparent{' '}
          <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            Pricing Plans
          </span>
        </h1>
        <p className="text-lg text-slate-600 leading-relaxed">
          Choose the plan that's right for your business, bookkeeping practice, or accounting firm. Scale as you grow.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Free Trial Card */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 flex flex-col justify-between hover:shadow-md transition relative">
          <div className="space-y-6">
            <div>
              <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-semibold rounded-full">
                Single Scan
              </span>
              <h3 className="text-2xl font-bold text-slate-900 mt-4">Free Trial</h3>
              <p className="text-sm text-slate-500 mt-2">Test out our QuickBooks scanning audit engine.</p>
            </div>
            <div className="flex items-baseline">
              <span className="text-5xl font-extrabold text-slate-900">$0</span>
              <span className="text-slate-500 ml-2">/ single scan</span>
            </div>
            <ul className="space-y-3 text-sm text-slate-600 border-t border-slate-100 pt-6">
              <li className="flex items-center">
                <CheckCircle className="w-5 h-5 text-emerald-500 mr-2 flex-shrink-0" />
                1 QuickBooks report upload
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-5 h-5 text-emerald-500 mr-2 flex-shrink-0" />
                Scan 5 cleanup issue types
              </li>
              <li className="flex items-center text-slate-400 line-through">
                Detail line-reference mapping
              </li>
              <li className="flex items-center text-slate-400 line-through">
                Export report of findings
              </li>
            </ul>
          </div>
          <button
            onClick={onSelectFree}
            className="w-full mt-8 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-3 px-4 rounded-xl transition shadow-sm text-center cursor-pointer"
          >
            Get Started
          </button>
        </div>

        {/* Pro Plan Card */}
        <div className="bg-white rounded-3xl border-2 border-emerald-500 shadow-lg p-8 flex flex-col justify-between hover:shadow-xl transition relative ring-4 ring-emerald-50">
          <div className="absolute top-0 right-6 transform -translate-y-1/2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-500 text-white shadow-sm">
              <Sparkles className="w-3 h-3 mr-1" />
              Most Popular
            </span>
          </div>
          <div className="space-y-6">
            <div>
              <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-full border border-emerald-100">
                10 Scans / Mo
              </span>
              <h3 className="text-2xl font-bold text-slate-900 mt-4">Pro Plan</h3>
              <p className="text-sm text-slate-500 mt-2">Perfect for bookkeeping practices & active business owners.</p>
            </div>
            <div className="flex items-baseline">
              <span className="text-5xl font-extrabold text-slate-900">$29</span>
              <span className="text-slate-500 ml-2">/ month</span>
            </div>
            <ul className="space-y-3 text-sm text-slate-600 border-t border-slate-100 pt-6">
              <li className="flex items-center">
                <CheckCircle className="w-5 h-5 text-emerald-500 mr-2 flex-shrink-0" />
                Up to 10 scans per month
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-5 h-5 text-emerald-500 mr-2 flex-shrink-0" />
                All 5 cleanup issue audits
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-5 h-5 text-emerald-500 mr-2 flex-shrink-0" />
                Detail line-reference mapping
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-5 h-5 text-emerald-500 mr-2 flex-shrink-0" />
                Actionable fix instructions
              </li>
            </ul>
          </div>
          <a
            href={proUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full mt-8 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-3 px-4 rounded-xl transition shadow-md text-center cursor-pointer block"
          >
            Subscribe
          </a>
        </div>

        {/* Unlimited Plan Card */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 flex flex-col justify-between hover:shadow-md transition relative">
          <div className="space-y-6">
            <div>
              <span className="px-3 py-1 bg-purple-50 text-purple-800 text-xs font-semibold rounded-full border border-purple-100">
                Unlimited Scans
              </span>
              <h3 className="text-2xl font-bold text-slate-900 mt-4">Unlimited Plan</h3>
              <p className="text-sm text-slate-500 mt-2">Best for accounting firms & fractional CFOs managing multiple clients.</p>
            </div>
            <div className="flex items-baseline">
              <span className="text-5xl font-extrabold text-slate-900">$79</span>
              <span className="text-slate-500 ml-2">/ month</span>
            </div>
            <ul className="space-y-3 text-sm text-slate-600 border-t border-slate-100 pt-6">
              <li className="flex items-center">
                <CheckCircle className="w-5 h-5 text-emerald-500 mr-2 flex-shrink-0" />
                Unlimited monthly scans
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-5 h-5 text-emerald-500 mr-2 flex-shrink-0" />
                Priority report processing
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-5 h-5 text-emerald-500 mr-2 flex-shrink-0" />
                Fuzzy matching vendor deduplication
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-5 h-5 text-emerald-500 mr-2 flex-shrink-0" />
                Dedicated support & training
              </li>
            </ul>
          </div>
          <a
            href={unlimitedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full mt-8 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-4 rounded-xl transition shadow-md text-center cursor-pointer block"
          >
            Subscribe
          </a>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  // Navigation state
  const [currentView, setCurrentView] = useState('scanner')

  // File upload states
  const [balanceSheet, setBalanceSheet] = useState(null)
  const [pnl, setPnl] = useState(null)
  const [trialBalance, setTrialBalance] = useState(null)

  // Loading/Processing states
  const [isLoading, setIsLoading] = useState(false)
  const [loadingStep, setLoadingStep] = useState(0)
  const [error, setError] = useState(null)

  // Result state
  const [results, setResults] = useState(null)

  // Dashboard filtering states
  const [selectedIssueType, setSelectedIssueType] = useState('all')
  const [selectedSeverity, setSelectedSeverity] = useState('all')
  const [selectedReport, setSelectedCategory] = useState('all')

  // Mock progress step messages for visual feedback
  const progressMessages = [
    'Reading uploaded spreadsheet formats...',
    'Parsing Balance Sheet accounts and contra assets...',
    'Analyzing Profit & Loss for uncategorized ledger lines...',
    'Evaluating Deferred Revenue accounts on Balance Sheet vs P&L...',
    'Running fuzzy matching on vendor ledger registries...',
    'Verifying Trial Balance debit-credit equilibrium...',
    'Compiling cleanup recommendations...'
  ]

  useEffect(() => {
    let interval
    if (isLoading) {
      setLoadingStep(0)
      interval = setInterval(() => {
        setLoadingStep((prev) => {
          if (prev < progressMessages.length - 1) {
            return prev + 1
          }
          return prev
        })
      }, 1500)
    }
    return () => clearInterval(interval)
  }, [isLoading])

  const handleFileChange = (e, reportType) => {
    const file = e.target.files[0]
    if (!file) return

    // Ensure it's a CSV or Excel
    const ext = file.name.split('.').pop().toLowerCase()
    if (!['csv', 'xlsx', 'xls'].includes(ext)) {
      alert('Please upload only CSV or Excel (.xlsx, .xls) files.')
      return
    }

    if (reportType === 'bs') setBalanceSheet(file)
    if (reportType === 'pnl') setPnl(file)
    if (reportType === 'tb') setTrialBalance(file)
  };

  const removeFile = (reportType) => {
    if (reportType === 'bs') setBalanceSheet(null)
    if (reportType === 'pnl') setPnl(null)
    if (reportType === 'tb') setTrialBalance(null)
  }

  const runAnalysis = async () => {
    if (!balanceSheet && !pnl && !trialBalance) {
      alert('Please select at least one QuickBooks report to analyze.')
      return
    }

    setIsLoading(true)
    setError(null)
    setResults(null)

    const formData = new FormData()
    if (balanceSheet) formData.append('balance_sheet', balanceSheet)
    if (pnl) formData.append('pnl', pnl)
    if (trialBalance) formData.append('trial_balance', trialBalance)

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Analysis failed. Please try again.')
      }

      const data = await response.json()
      setResults(data)
    } catch (err) {
      setError(err.message || 'An unexpected error occurred during analysis.')
    } finally {
      setIsLoading(false)
    }
  }

  const resetScanner = () => {
    setBalanceSheet(null)
    setPnl(null)
    setTrialBalance(null)
    setResults(null)
    setError(null)
    setSelectedIssueType('all')
    setSelectedSeverity('all')
    setSelectedCategory('all')
    setCurrentView('scanner')
  }

  // Format currency helper
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount)
  }

  // Filter issues list based on active dashboard selections
  const filteredIssues = results?.issues?.filter((issue) => {
    const matchesType = selectedIssueType === 'all' || issue.type === selectedIssueType
    const matchesSeverity = selectedSeverity === 'all' || issue.severity === selectedSeverity
    const matchesCategory = selectedReport === 'all' || issue.category === selectedReport
    return matchesType && matchesSeverity && matchesCategory
  }) || []

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Navbar Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={resetScanner}>
            <div className="bg-gradient-to-tr from-emerald-500 to-teal-600 p-2 rounded-lg text-white shadow-md">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-xl font-bold text-slate-900 tracking-tight bg-gradient-to-r from-slate-950 to-slate-700 bg-clip-text text-transparent">
                LedgerFix
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded-full">
                MVP Auditor v1.0
              </span>
            </div>
          </div>

          {/* Navigation tabs in Header */}
          <nav className="hidden md:flex space-x-1 border border-slate-100 rounded-xl bg-slate-50 p-1">
            <button
              onClick={() => setCurrentView('scanner')}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition cursor-pointer ${
                currentView === 'scanner'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Scan Reports
            </button>
            <button
              onClick={() => setCurrentView('pricing')}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition cursor-pointer ${
                currentView === 'pricing'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Pricing Plans
            </button>
          </nav>

          <div className="flex items-center space-x-4">
            {currentView === 'scanner' && (
              <button
                onClick={() => setCurrentView('pricing')}
                className="hidden sm:inline-flex items-center text-sm font-bold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-4 py-1.5 rounded-full transition shadow-sm cursor-pointer"
              >
                <Sparkles className="w-4 h-4 mr-1.5" />
                Upgrade to Pro
              </button>
            )}
            <button
              onClick={resetScanner}
              className="inline-flex items-center text-sm font-semibold text-slate-700 hover:text-slate-900 px-3 py-1.5 rounded-md hover:bg-slate-100 transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 mr-1.5" />
              Reset Scanner
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {currentView === 'pricing' ? (
          /* SECTION 4: PRICING PLANS */
          <PricingPage
            onSelectFree={() => setCurrentView('scanner')}
            proUrl="https://buy.stripe.com/5kQ8wP2bt9cRd5T6Ix5J600"
            unlimitedUrl="https://buy.stripe.com/00weVdg2jexbgi57MB5J601"
          />
        ) : (
          /* SCANNER MAIN INTERFACE */
          <>
            {!results && !isLoading && (
              /* SECTION 1: LANDING & UPLOADER */
              <div className="space-y-12">
                {/* Hero Section */}
                <div className="text-center max-w-3xl mx-auto space-y-4">
                  <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-none">
                    Scan QuickBooks exports and{' '}
                    <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                      fix book cleanup issues fast
                    </span>
                  </h1>
                  <p className="text-lg text-slate-600 leading-relaxed">
                    Eliminate hours of manual reviews. Instantly scan Balance Sheet, Profit & Loss (P&L), and Trial Balance spreadsheets to flag negative cash, uncategorized expenses, duplicate vendors, and unearned income classification errors.
                  </p>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="max-w-3xl mx-auto bg-rose-50 border border-rose-100 rounded-xl p-4 flex items-start space-x-3 text-rose-800">
                    <ShieldAlert className="w-5 h-5 mt-0.5 text-rose-600 flex-shrink-0" />
                    <div className="space-y-1">
                      <p className="font-semibold">Analysis Failed</p>
                      <p className="text-sm">{error}</p>
                    </div>
                  </div>
                )}

                {/* Upload Zone Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
                  {/* Box 1: Balance Sheet */}
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-full border border-emerald-100">
                          Step 1 (Optional)
                        </span>
                        <FileText className="w-5 h-5 text-slate-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">Balance Sheet</h3>
                        <p className="text-sm text-slate-500 mt-1">
                          Scans for negative bank balances, overdrawn credit cards, prepayments, and deferred revenue account classification.
                        </p>
                      </div>
                    </div>

                    {balanceSheet ? (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between">
                        <div className="flex items-center space-x-3 overflow-hidden">
                          <FileSpreadsheet className="w-8 h-8 text-emerald-600 flex-shrink-0" />
                          <div className="overflow-hidden">
                            <p className="text-sm font-semibold text-slate-800 truncate">{balanceSheet.name}</p>
                            <p className="text-xs text-slate-400">{(balanceSheet.size / 1024).toFixed(1)} KB</p>
                          </div>
                        </div>
                        <button
                          onClick={() => removeFile('bs')}
                          className="p-1 rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="border-2 border-dashed border-slate-200 hover:border-emerald-500 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition bg-slate-50 hover:bg-emerald-50/20 group">
                        <Upload className="w-8 h-8 text-slate-400 group-hover:text-emerald-500 transition mb-3" />
                        <span className="text-sm font-semibold text-slate-700 group-hover:text-emerald-600 transition">
                          Upload Balance Sheet
                        </span>
                        <span className="text-xs text-slate-400 mt-1">CSV or XLSX standard format</span>
                        <input
                          type="file"
                          className="hidden"
                          accept=".csv, .xlsx, .xls"
                          onChange={(e) => handleFileChange(e, 'bs')}
                        />
                      </label>
                    )}
                  </div>

                  {/* Box 2: Profit & Loss */}
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-full border border-emerald-100">
                          Step 2 (Optional)
                        </span>
                        <FileText className="w-5 h-5 text-slate-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">Profit & Loss (P&L)</h3>
                        <p className="text-sm text-slate-500 mt-1">
                          Audits income and expenses, flagging items placed in Uncategorized, Suspense, or 'Ask My Accountant' accounts.
                        </p>
                      </div>
                    </div>

                    {pnl ? (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between">
                        <div className="flex items-center space-x-3 overflow-hidden">
                          <FileSpreadsheet className="w-8 h-8 text-emerald-600 flex-shrink-0" />
                          <div className="overflow-hidden">
                            <p className="text-sm font-semibold text-slate-800 truncate">{pnl.name}</p>
                            <p className="text-xs text-slate-400">{(pnl.size / 1024).toFixed(1)} KB</p>
                          </div>
                        </div>
                        <button
                          onClick={() => removeFile('pnl')}
                          className="p-1 rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="border-2 border-dashed border-slate-200 hover:border-emerald-500 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition bg-slate-50 hover:bg-emerald-50/20 group">
                        <Upload className="w-8 h-8 text-slate-400 group-hover:text-emerald-500 transition mb-3" />
                        <span className="text-sm font-semibold text-slate-700 group-hover:text-emerald-600 transition">
                          Upload Profit & Loss (P&L)
                        </span>
                        <span className="text-xs text-slate-400 mt-1">CSV or XLSX standard format</span>
                        <input
                          type="file"
                          className="hidden"
                          accept=".csv, .xlsx, .xls"
                          onChange={(e) => handleFileChange(e, 'pnl')}
                        />
                      </label>
                    )}
                  </div>

                  {/* Box 3: Trial Balance */}
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-full border border-emerald-100">
                          Step 3 (Optional)
                        </span>
                        <FileText className="w-5 h-5 text-slate-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">Trial Balance</h3>
                        <p className="text-sm text-slate-500 mt-1">
                          Cross-references accounts, checks if total debits balance with total credits, and identifies uncategorized vendors.
                        </p>
                      </div>
                    </div>

                    {trialBalance ? (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between">
                        <div className="flex items-center space-x-3 overflow-hidden">
                          <FileSpreadsheet className="w-8 h-8 text-emerald-600 flex-shrink-0" />
                          <div className="overflow-hidden">
                            <p className="text-sm font-semibold text-slate-800 truncate">{trialBalance.name}</p>
                            <p className="text-xs text-slate-400">{(trialBalance.size / 1024).toFixed(1)} KB</p>
                          </div>
                        </div>
                        <button
                          onClick={() => removeFile('tb')}
                          className="p-1 rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <label className="border-2 border-dashed border-slate-200 hover:border-emerald-500 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition bg-slate-50 hover:bg-emerald-50/20 group">
                        <Upload className="w-8 h-8 text-slate-400 group-hover:text-emerald-500 transition mb-3" />
                        <span className="text-sm font-semibold text-slate-700 group-hover:text-emerald-600 transition">
                          Upload Trial Balance
                        </span>
                        <span className="text-xs text-slate-400 mt-1">CSV or XLSX standard format</span>
                        <input
                          type="file"
                          className="hidden"
                          accept=".csv, .xlsx, .xls"
                          onChange={(e) => handleFileChange(e, 'tb')}
                        />
                      </label>
                    )}
                  </div>
                </div>

                {/* Run Button Zone */}
                <div className="text-center">
                  <button
                    onClick={runAnalysis}
                    disabled={!balanceSheet && !pnl && !trialBalance}
                    className={`inline-flex items-center px-8 py-4 rounded-full text-base font-bold shadow-lg transition-transform transform ${
                      balanceSheet || pnl || trialBalance
                        ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white cursor-pointer hover:scale-105 active:scale-95'
                        : 'bg-slate-300 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <Sparkles className="w-5 h-5 mr-2" />
                    Analyze QuickBooks Reports
                  </button>
                  <p className="text-xs text-slate-400 mt-3">
                    Upload at least one export sheet to begin the ledger audit.
                  </p>
                </div>
              </div>
            )}

            {/* SECTION 2: LOADING & PROCESSING */}
            {isLoading && (
              <div className="max-w-xl mx-auto py-20 text-center space-y-8 bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
                <div className="flex justify-center">
                  <div className="relative">
                    <div className="w-20 h-20 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Sparkles className="w-8 h-8 text-emerald-600" />
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <h2 className="text-2xl font-bold text-slate-900">Auditing Ledger Data</h2>
                  <p className="text-sm font-semibold text-emerald-600 animate-pulse transition">
                    {progressMessages[loadingStep]}
                  </p>
                  <p className="text-xs text-slate-400">
                    Scanning formulas, checking classification keywords, and finding imbalances...
                  </p>
                </div>
              </div>
            )}

            {/* SECTION 3: DETECTED RESULTS DASHBOARD */}
            {results && (
              <div className="space-y-8 animate-fadeIn">
                {/* Back header banner */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                  <div className="space-y-1">
                    <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Audit Findings Dashboard</h2>
                    <p className="text-sm text-slate-500">
                      Review the detected issues, reference ledger locations, and review actionable fixes.
                    </p>
                  </div>
                  <div className="flex space-x-3">
                    <button
                      onClick={resetScanner}
                      className="inline-flex items-center px-4 py-2 border border-slate-200 text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 rounded-xl shadow-sm transition cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Analyze New Files
                    </button>
                  </div>
                </div>

                {/* KPI Metrics Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-2">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Scanned Files</span>
                    <div className="flex items-center justify-between">
                      <span className="text-3xl font-extrabold text-slate-900">{results.scanned_files?.length || 0}</span>
                      <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                        <FileText className="w-5 h-5" />
                      </div>
                    </div>
                    <span className="text-xs text-slate-500 truncate">
                      {results.scanned_files?.join(', ') || 'No files scanned'}
                    </span>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-2">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Issues Identified</span>
                    <div className="flex items-center justify-between">
                      <span className="text-3xl font-extrabold text-slate-900">{results.total_issues || 0}</span>
                      <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                    </div>
                    <span className="text-xs text-rose-600 font-semibold">
                      {results.issues?.filter(i => i.severity === 'high').length || 0} require urgent review
                    </span>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-2">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">High Severity</span>
                    <div className="flex items-center justify-between">
                      <span className="text-3xl font-extrabold text-rose-700">
                        {results.issues?.filter(i => i.severity === 'high').length || 0}
                      </span>
                      <div className="p-2 bg-rose-100 text-rose-700 rounded-lg">
                        <ShieldAlert className="w-5 h-5" />
                      </div>
                    </div>
                    <span className="text-xs text-slate-500">Critical classification imbalances</span>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-2">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Warnings & Mediums</span>
                    <div className="flex items-center justify-between">
                      <span className="text-3xl font-extrabold text-amber-700">
                        {results.issues?.filter(i => i.severity !== 'high').length || 0}
                      </span>
                      <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                        <Info className="w-5 h-5" />
                      </div>
                    </div>
                    <span className="text-xs text-slate-500">Duplicate vendor accounts or checks</span>
                  </div>
                </div>

                {/* Dashboard Sidebar & Core Lists */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
                  {/* Sidebar Filters */}
                  <div className="lg:col-span-1 space-y-6">
                    
                    {/* 1. Filter by Issue Type */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-4">
                      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
                        <Layers className="w-3.5 h-3.5 mr-1.5" />
                        Issue Types
                      </h3>
                      <div className="flex flex-col space-y-1">
                        <button
                          onClick={() => setSelectedIssueType('all')}
                          className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold flex items-center justify-between transition cursor-pointer ${
                            selectedIssueType === 'all'
                              ? 'bg-slate-900 text-white'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <span>All Issues</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                            selectedIssueType === 'all' ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {results.issues?.length || 0}
                          </span>
                        </button>
                        {Object.entries(ISSUE_TYPES).map(([typeKey, meta]) => {
                          const count = results.summary?.[typeKey] || 0
                          return (
                            <button
                              key={typeKey}
                              onClick={() => setSelectedIssueType(typeKey)}
                              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold flex items-center justify-between transition cursor-pointer ${
                                selectedIssueType === typeKey
                                  ? 'bg-slate-900 text-white'
                                  : 'text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              <span className="truncate mr-2">{meta.title}</span>
                              <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                                selectedIssueType === typeKey ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-500'
                              }`}>
                                {count}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {/* 2. Filter by File Location */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-4">
                      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
                        <FileText className="w-3.5 h-3.5 mr-1.5" />
                        By Report File
                      </h3>
                      <div className="flex flex-col space-y-1">
                        {['all', 'Balance Sheet', 'Profit & Loss', 'Trial Balance', 'Cross-Report'].map((category) => {
                          const count = results.issues?.filter(i => category === 'all' || i.category === category).length || 0
                          return (
                            <button
                              key={category}
                              onClick={() => setSelectedCategory(category)}
                              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold flex items-center justify-between transition cursor-pointer ${
                                selectedReport === category
                                  ? 'bg-slate-900 text-white'
                                  : 'text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              <span>{category === 'all' ? 'All Reports' : category}</span>
                              <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                                selectedReport === category ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-500'
                              }`}>
                                {count}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {/* 3. Filter by Severity */}
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-4">
                      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
                        <ShieldAlert className="w-3.5 h-3.5 mr-1.5" />
                        By Severity
                      </h3>
                      <div className="flex flex-col space-y-1">
                        {['all', 'high', 'medium', 'warning'].map((sev) => {
                          const count = results.issues?.filter(i => sev === 'all' || i.severity === sev).length || 0
                          return (
                            <button
                              key={sev}
                              onClick={() => setSelectedSeverity(sev)}
                              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold flex items-center justify-between transition capitalize cursor-pointer ${
                                selectedSeverity === sev
                                  ? 'bg-slate-900 text-white'
                                  : 'text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              <span>{sev === 'all' ? 'All Severities' : sev}</span>
                              <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                                selectedSeverity === sev ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-500'
                              }`}>
                                {count}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Main List Column */}
                  <div className="lg:col-span-3 space-y-6">
                    {/* Active category explanation box */}
                    {selectedIssueType !== 'all' && ISSUE_TYPES[selectedIssueType] && (
                      <div className={`p-5 rounded-2xl border flex items-start space-x-4 shadow-sm ${ISSUE_TYPES[selectedIssueType].color}`}>
                        {React.createElement(ISSUE_TYPES[selectedIssueType].icon, { className: 'w-6 h-6 flex-shrink-0 mt-0.5' })}
                        <div className="space-y-1">
                          <h4 className="font-extrabold text-slate-900 text-lg">
                            {ISSUE_TYPES[selectedIssueType].title}
                          </h4>
                          <p className="text-sm text-slate-700 leading-relaxed">
                            {ISSUE_TYPES[selectedIssueType].description}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Filter and Count Bar */}
                    <div className="flex items-center justify-between text-sm text-slate-500">
                      <span>
                        Showing <strong className="text-slate-900">{filteredIssues.length}</strong> of{' '}
                        <strong className="text-slate-900">{results.total_issues}</strong> issues found
                      </span>
                    </div>

                    {/* Card List of Issues */}
                    {filteredIssues.length > 0 ? (
                      <div className="space-y-4">
                        {filteredIssues.map((issue, idx) => {
                          const issueMeta = ISSUE_TYPES[issue.type] || { icon: FileCode }
                          return (
                            <div
                              key={idx}
                              className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 hover:shadow-md transition space-y-4"
                            >
                              {/* Badges row */}
                              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                                <div className="flex items-center space-x-2">
                                  {getSeverityBadge(issue.severity)}
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800">
                                    {issue.category}
                                  </span>
                                </div>
                                {issue.row_index > 0 && (
                                  <span className="text-xs text-slate-400 font-semibold bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                                    Excel Line Reference: Row {issue.row_index}
                                  </span>
                                )}
                              </div>

                              {/* Details Row */}
                              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                {/* Main Account details */}
                                <div className="md:col-span-3 space-y-1">
                                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                    Account / Vendor Name
                                  </span>
                                  <h3 className="text-lg font-bold text-slate-900 flex items-center">
                                    {React.createElement(issueMeta.icon, { className: 'w-5 h-5 mr-2 text-slate-500 flex-shrink-0' })}
                                    {issue.account_name}
                                  </h3>
                                  <p className="text-sm text-slate-600 leading-relaxed pt-2">
                                    {issue.explanation}
                                  </p>
                                </div>

                                {/* Financial values card */}
                                <div className="bg-slate-50 rounded-xl p-4 flex flex-col justify-center items-center md:items-end text-center md:text-right border border-slate-100">
                                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                    Ledger Balance
                                  </span>
                                  <span className={`text-2xl font-black mt-1 ${issue.amount < 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                                    {issue.amount !== 0 ? formatCurrency(issue.amount) : 'N/A'}
                                  </span>
                                  <span className="text-xs text-slate-400 truncate mt-1">
                                    {issue.amount_str || 'Audit Flag'}
                                  </span>
                                </div>
                              </div>

                              {/* Actions / Recommendations */}
                              <div className="bg-emerald-50/40 border border-emerald-100/50 rounded-xl p-4 flex items-start space-x-3">
                                <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                                <div className="space-y-1">
                                  <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider block">
                                    Recommended Fix Action:
                                  </span>
                                  <p className="text-sm text-emerald-950 font-medium">
                                    {getActionSuggestion(issue.type, issue.account_name, issue.amount)}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      /* Zero State when Filtered */
                      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4 shadow-sm">
                        <div className="mx-auto w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 border border-slate-100">
                          <CheckCircle className="w-6 h-6 text-emerald-500" />
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-lg font-bold text-slate-900">All Clear!</h3>
                          <p className="text-sm text-slate-500 max-w-md mx-auto">
                            No issues matching your filters were found in these reports. Double check your selected filters.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Page Footer */}
      <footer className="bg-white border-t border-slate-200 mt-20 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0 text-sm text-slate-400">
          <div className="flex items-center space-x-3">
            <span className="font-semibold text-slate-700">LedgerFix</span>
            <span>|</span>
            <span>Instantly Auditor Engine MVP</span>
          </div>
          <div>
            <span>&copy; {new Date().getFullYear()} LedgerFix Inc. Designed for accountants & fractional CFOs.</span>
          </div>
        </div>
      </footer>
    </div>
  )
}