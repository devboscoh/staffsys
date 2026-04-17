import { useState, useEffect } from 'react'
import { useUser } from '@clerk/clerk-react'
import axios from 'axios'
import { Calendar, Clock, TrendingUp } from 'lucide-react'
import { format } from 'date-fns'

export default function Profile() {
  const { user } = useUser()
  const [staffData, setStaffData] = useState(null)
  const [attendanceHistory, setAttendanceHistory] = useState([])
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    fetchProfileData()
  }, [])
  
  const fetchProfileData = async () => {
    try {
      const userResponse = await axios.get('/api/users/me')
      const staffId = userResponse.data.staffId
      
      if (staffId) {
        const [staffRes, attendanceRes] = await Promise.all([
          axios.get(`/api/staff/${staffId}`),
          axios.get(`/api/attendance/staff/${staffId}?month=${new Date().getMonth() + 1}&year=${new Date().getFullYear()}`)
        ])
        
        setStaffData(staffRes.data)
        setAttendanceHistory(attendanceRes.data)
      }
    } catch (error) {
      console.error('Error fetching profile data:', error)
    } finally {
      setLoading(false)
    }
  }
  
  const calculateStats = () => {
    if (!attendanceHistory.length) return { present: 0, absent: 0, leave: 0, off: 0 }
    
    return attendanceHistory.reduce((acc, record) => {
      acc[record.status]++
      return acc
    }, { present: 0, absent: 0, leave: 0, off: 0 })
  }
  
  const stats = calculateStats()
  
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">My Profile</h1>
      
      {loading ? (
        <div className="card">
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      ) : staffData && (
        <>
          <div className="card">
            <div className="flex items-center space-x-4">
              <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-2xl font-semibold text-primary-600">
                  {staffData.name.split(' ').map(n => n[0]).join('')}
                </span>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">{staffData.name}</h2>
                <p className="text-gray-600">{staffData.designation}</p>
                <p className="text-sm text-gray-500 mt-1">Payroll No: {staffData.payrollNumber}</p>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Leave Balances</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Annual Leave</span>
                  <span className="font-semibold text-blue-600">
                    {staffData.leaveBalances?.annual || 21} days
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Sick Leave</span>
                  <span className="font-semibold text-green-600">
                    {staffData.leaveBalances?.sick || 14} days
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Study Leave</span>
                  <span className="font-semibold text-purple-600">
                    {staffData.leaveBalances?.study || 0} days
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Compassionate Leave</span>
                  <span className="font-semibold text-orange-600">
                    {staffData.leaveBalances?.compassionate || 7} days
                  </span>
                </div>
              </div>
            </div>
            
            <div className="card">
              <h3 className="text-lg font-medium text-gray-900 mb-4">This Month's Attendance</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <p className="text-xs text-green-600">Present</p>
                  <p className="text-2xl font-bold text-green-700">{stats.present}</p>
                </div>
                <div className="text-center p-3 bg-red-50 rounded-lg">
                  <p className="text-xs text-red-600">Absent</p>
                  <p className="text-2xl font-bold text-red-700">{stats.absent}</p>
                </div>
                <div className="text-center p-3 bg-yellow-50 rounded-lg">
                  <p className="text-xs text-yellow-600">Leave</p>
                  <p className="text-2xl font-bold text-yellow-700">{stats.leave}</p>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <p className="text-xs text-purple-600">Off Duty</p>
                  <p className="text-2xl font-bold text-purple-700">{stats.off}</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Attendance History</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Leave Type
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {attendanceHistory.slice(0, 10).map((record) => (
                    <tr key={record._id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {format(new Date(record.date), 'MMM d, yyyy')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          record.status === 'present' ? 'bg-green-100 text-green-800' :
                          record.status === 'absent' ? 'bg-red-100 text-red-800' :
                          record.status === 'leave' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-purple-100 text-purple-800'
                        }`}>
                          {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {record.leaveType ? record.leaveType.charAt(0).toUpperCase() + record.leaveType.slice(1) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
