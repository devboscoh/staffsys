import { useEffect, useState } from 'react'
import { useUser } from '@clerk/clerk-react'
import { Users, Calendar, TrendingUp, Clock } from 'lucide-react'
import axios from 'axios'
import { format } from 'date-fns'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function Dashboard() {
  const { user } = useUser()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  
  const userRole = user?.publicMetadata?.role || 'staff'
  
  useEffect(() => {
    fetchDashboardData()
  }, [])
  
  const fetchDashboardData = async () => {
    try {
      const currentDate = new Date()
      const month = currentDate.getMonth() + 1
      const year = currentDate.getFullYear()
      
      const [staffRes, reportsRes] = await Promise.all([
        axios.get('/api/staff'),
        axios.get(`/api/reports/monthly?month=${month}&year=${year}`)
      ])
      
      setStats({
        totalStaff: staffRes.data.length,
        report: reportsRes.data
      })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }
  
  const stats_cards = [
    {
      name: 'Total Staff',
      value: stats?.totalStaff || 0,
      icon: Users,
      color: 'bg-blue-500'
    },
    {
      name: 'Present Today',
      value: stats?.report?.stats?.present || 0,
      icon: Calendar,
      color: 'bg-green-500'
    },
    {
      name: 'Absent Rate',
      value: `${stats?.report?.absenteeRate?.toFixed(1) || 0}%`,
      icon: TrendingUp,
      color: 'bg-red-500'
    },
    {
      name: 'On Leave',
      value: stats?.report?.stats?.leave || 0,
      icon: Clock,
      color: 'bg-yellow-500'
    }
  ]
  
  const chartData = [
    { name: 'Present', value: stats?.report?.stats?.present || 0 },
    { name: 'Absent', value: stats?.report?.stats?.absent || 0 },
    { name: 'Leave', value: stats?.report?.stats?.leave || 0 },
    { name: 'Off Duty', value: stats?.report?.stats?.off || 0 }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Welcome back, {user?.firstName}!
        </h1>
        <p className="text-gray-600 mt-1">
          {format(new Date(), 'EEEE, MMMM d, yyyy')}
        </p>
      </div>
      
      {/* Stats Grid */}
      {(userRole === 'admin' || userRole === 'clerk') && (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stats_cards.map((stat) => (
              <div key={stat.name} className="card">
                <div className="flex items-center">
                  <div className={`flex-shrink-0 rounded-lg p-3 ${stat.color}`}>
                    <stat.icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        {stat.name}
                      </dt>
                      <dd className="text-2xl font-semibold text-gray-900">
                        {stat.value}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Chart */}
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Monthly Attendance Overview
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
      
      {/* Staff View */}
      {userRole === 'staff' && (
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Your Leave Balances
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-gray-600">Annual Leave</p>
              <p className="text-2xl font-semibold text-blue-600">21 days</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-gray-600">Sick Leave</p>
              <p className="text-2xl font-semibold text-green-600">14 days</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
