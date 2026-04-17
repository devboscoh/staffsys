import { useState, useEffect } from 'react'
import axios from 'axios'
import { format } from 'date-fns'
import { ChevronLeft, ChevronRight, Save, Check, X, Umbrella, Power } from 'lucide-react'
import { cn } from '../utils/cn'
import toast from 'react-hot-toast'

export default function AttendanceRegister() {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [staff, setStaff] = useState([])
  const [attendance, setAttendance] = useState({})
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState({})
  
  useEffect(() => {
    fetchStaffAndAttendance()
  }, [selectedDate])
  
  const fetchStaffAndAttendance = async () => {
    setLoading(true)
    try {
      const [staffRes, attendanceRes] = await Promise.all([
        axios.get('/api/staff'),
        axios.get(`/api/attendance/daily?date=${format(selectedDate, 'yyyy-MM-dd')}`)
      ])
      
      setStaff(staffRes.data)
      
      const attendanceMap = {}
      attendanceRes.data.forEach(record => {
        attendanceMap[record.staffId._id] = {
          status: record.status,
          leaveType: record.leaveType
        }
      })
      setAttendance(attendanceMap)
    } catch (error) {
      toast.error('Failed to fetch data')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }
  
  const handleStatusChange = async (staffId, status, leaveType = null) => {
    const key = `${staffId}-${status}`
    setSaving(prev => ({ ...prev, [key]: true }))
    
    try {
      await axios.post('/api/attendance/mark', {
        staffId,
        date: format(selectedDate, 'yyyy-MM-dd'),
        status,
        leaveType
      })
      
      setAttendance(prev => ({
        ...prev,
        [staffId]: { status, leaveType }
      }))
      
      toast.success('Attendance updated')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update attendance')
    } finally {
      setSaving(prev => ({ ...prev, [key]: false }))
    }
  }
  
  const StatusButton = ({ staffId, status, icon: Icon, label, leaveType = null }) => {
    const currentStatus = attendance[staffId]?.status
    const isActive = currentStatus === status
    const savingKey = `${staffId}-${status}`
    const isLoading = saving[savingKey]
    
    return (
      <button
        onClick={() => handleStatusChange(staffId, status, leaveType)}
        disabled={isLoading}
        className={cn(
          "p-2 rounded-lg transition-all duration-200 relative",
          "hover:scale-105 active:scale-95",
          isActive && "ring-2 ring-offset-2",
          status === 'present' && (isActive ? "bg-green-100 text-green-700 ring-green-500" : "bg-gray-50 text-gray-600 hover:bg-green-50 hover:text-green-600"),
          status === 'absent' && (isActive ? "bg-red-100 text-red-700 ring-red-500" : "bg-gray-50 text-gray-600 hover:bg-red-50 hover:text-red-600"),
          status === 'leave' && (isActive ? "bg-yellow-100 text-yellow-700 ring-yellow-500" : "bg-gray-50 text-gray-600 hover:bg-yellow-50 hover:text-yellow-600"),
          status === 'off' && (isActive ? "bg-purple-100 text-purple-700 ring-purple-500" : "bg-gray-50 text-gray-600 hover:bg-purple-50 hover:text-purple-600"),
          isLoading && "opacity-50 cursor-not-allowed"
        )}
        title={label}
      >
        {isLoading ? (
          <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : (
          <Icon className="w-5 h-5" />
        )}
      </button>
    )
  }
  
  const changeDate = (days) => {
    const newDate = new Date(selectedDate)
    newDate.setDate(selectedDate.getDate() + days)
    setSelectedDate(newDate)
  }
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Attendance Register</h1>
        
        <div className="flex items-center space-x-4">
          <button
            onClick={() => changeDate(-1)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <span className="text-lg font-medium min-w-40 text-center">
            {format(selectedDate, 'EEEE, MMMM d, yyyy')}
          </span>
          
          <button
            onClick={() => changeDate(1)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          
          <button
            onClick={() => setSelectedDate(new Date())}
            className="btn-secondary"
          >
            Today
          </button>
        </div>
      </div>
      
      {loading ? (
        <div className="card">
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
            <p className="mt-4 text-gray-600">Loading staff data...</p>
          </div>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Staff Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Payroll No.
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Department
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Present
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Absent
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Leave
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Off Duty
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {staff.map((member) => (
                  <tr key={member._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {member.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {member.designation}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {member.payrollNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {member.department}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <StatusButton
                        staffId={member._id}
                        status="present"
                        icon={Check}
                        label="Mark Present"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <StatusButton
                        staffId={member._id}
                        status="absent"
                        icon={X}
                        label="Mark Absent"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex items-center space-x-1 justify-center">
                        <StatusButton
                          staffId={member._id}
                          status="leave"
                          icon={Umbrella}
                          label="Mark Leave"
                          leaveType="annual"
                        />
                        {attendance[member._id]?.status === 'leave' && (
                          <select
                            className="ml-2 text-xs border rounded px-1 py-1"
                            value={attendance[member._id]?.leaveType || 'annual'}
                            onChange={(e) => handleStatusChange(member._id, 'leave', e.target.value)}
                          >
                            <option value="annual">Annual</option>
                            <option value="sick">Sick</option>
                            <option value="study">Study</option>
                            <option value="compassionate">Compassionate</option>
                          </select>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <StatusButton
                        staffId={member._id}
                        status="off"
                        icon={Power}
                        label="Mark Off Duty"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      
      <div className="flex justify-end">
        <button
          onClick={fetchStaffAndAttendance}
          className="btn-secondary flex items-center space-x-2"
        >
          <Save className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>
    </div>
  )
}
