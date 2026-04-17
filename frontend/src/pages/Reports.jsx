import { useState, useEffect } from 'react'
import axios from 'axios'
import { format } from 'date-fns'
import { Download, FileText, FileSpreadsheet } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import toast from 'react-hot-toast'

export default function Reports() {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [reportData, setReportData] = useState(null)
  const [loading, setLoading] = useState(true)
  
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]
  
  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i)
  
  useEffect(() => {
    fetchReport()
  }, [selectedMonth, selectedYear])
  
  const fetchReport = async () => {
    setLoading(true)
    try {
      const response = await axios.get(`/api/reports/monthly?month=${selectedMonth}&year=${selectedYear}`)
      setReportData(response.data)
    } catch (error) {
      toast.error('Failed to fetch report data')
    } finally {
      setLoading(false)
    }
  }
  
  const handleExport = async (format) => {
    try {
      const response = await axios.get(`/api/reports/export/${format}?month=${selectedMonth}&year=${selectedYear}`, {
        responseType: 'blob'
      })
      
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `attendance-report-${selectedYear}-${selectedMonth}.${format}`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      
      toast.success(`Report exported as ${format.toUpperCase()}`)
    } catch (error) {
      toast.error(`Failed to export report as ${format.toUpperCase()}`)
    }
  }
  
  const COLORS = ['#10B981', '#EF4444', '#F59E0B', '#8B5CF6']
  
  const pieData = reportData ? [
    { name: 'Present', value: reportData.stats.present },
    { name: 'Absent', value: reportData.stats.absent },
    { name: 'Leave', value: reportData.stats.leave },
    { name: 'Off Duty', value: reportData.stats.off }
  ] : []
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Reports & Analytics</h1>
        
        <div className="flex items-center space-x-4">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            className="input-field w-40"
          >
            {months.map((month, index) => (
              <option key={month} value={index + 1}>{month}</option>
            ))}
          </select>
          
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="input-field w-24"
          >
            {years.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          
          <div className="flex space-x-2">
            <button
              onClick={() => handleExport('pdf')}
              className="btn-secondary flex items-center space-x-2"
              title="Export as PDF"
            >
              <FileText className="w-4 h-4" />
              <span>PDF</span>
            </button>
            <button
              onClick={() => handleExport('csv')}
              className="btn-secondary flex items-center space-x-2"
              title="Export as CSV"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>CSV</span>
            </button>
          </div>
        </div>
      </div>
      
      {loading ? (
        <div className="card">
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      ) : reportData && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="card bg-gradient-to-br from-green-50 to-green-100">
              <p className="text-sm text-green-600 font-medium">Total Staff</p>
              <p className="text-3xl font-bold text-green-900 mt-2">{reportData.totalStaff}</p>
            </div>
            
            <div className="card bg-gradient-to-br from-blue-50 to-blue-100">
              <p className="text-sm text-blue-600 font-medium">Working Days</p>
              <p className="text-3xl font-bold text-blue-900 mt-2">{reportData.totalDays}</p>
            </div>
            
            <div className="card bg-gradient-to-br from-yellow-50 to-yellow-100">
              <p className="text-sm text-yellow-600 font-medium">Absentee Rate</p>
              <p className="text-3xl font-bold text-yellow-900 mt-2">
                {reportData.absenteeRate.toFixed(2)}%
              </p>
            </div>
            
            <div className="card bg-gradient-to-br from-purple-50 to-purple-100">
              <p className="text-sm text-purple-600 font-medium">Attendance Rate</p>
              <p className="text-3xl font-bold text-purple-900 mt-2">
                {(100 - reportData.absenteeRate).toFixed(2)}%
              </p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Attendance Distribution</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            
            <div className="card">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Monthly Comparison</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={pieData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
          
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Summary Statistics</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Total Present</p>
                <p className="text-2xl font-bold text-green-600">{reportData.stats.present}</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Total Absent</p>
                <p className="text-2xl font-bold text-red-600">{reportData.stats.absent}</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Total Leave</p>
                <p className="text-2xl font-bold text-yellow-600">{reportData.stats.leave}</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Off Duty</p>
                <p className="text-2xl font-bold text-purple-600">{reportData.stats.off}</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
