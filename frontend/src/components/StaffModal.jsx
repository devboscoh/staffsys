import { useState, useEffect } from 'react'
import axios from 'axios'
import { X } from 'lucide-react'
import toast from 'react-hot-toast'

export default function StaffModal({ isOpen, onClose, staff }) {
  const [formData, setFormData] = useState({
    name: '',
    payrollNumber: '',
    designation: '',
    department: '',
    email: '',
    leaveBalances: {
      annual: 30,
      sick: 14,
      study: 0,
      compassionate: 7
    }
  })
  const [loading, setLoading] = useState(false)
  
  useEffect(() => {
    if (staff) {
      setFormData({
        name: staff.name || '',
        payrollNumber: staff.payrollNumber || '',
        designation: staff.designation || '',
        department: staff.department || '',
        email: staff.email || '',
        leaveBalances: {
          annual: staff.leaveBalances?.annual || 21,
          sick: staff.leaveBalances?.sick || 14,
          study: staff.leaveBalances?.study || 0,
          compassionate: staff.leaveBalances?.compassionate || 7
        }
      })
    } else {
      setFormData({
        name: '',
        payrollNumber: '',
        designation: '',
        department: '',
        email: '',
        leaveBalances: {
          annual: 21,
          sick: 14,
          study: 0,
          compassionate: 7
        }
      })
    }
  }, [staff])
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      if (staff) {
        await axios.put(`/api/staff/${staff._id}`, formData)
        toast.success('Staff member updated successfully')
      } else {
        await axios.post('/api/staff', formData)
        toast.success('Staff member added successfully')
      }
      onClose()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save staff member')
    } finally {
      setLoading(false)
    }
  }
  
  if (!isOpen) return null
  
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" onClick={onClose}>
          <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>
        
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                {staff ? 'Edit Staff Member' : 'Add New Staff Member'}
              </h3>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input-field"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payroll Number
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.payrollNumber}
                    onChange={(e) => setFormData({ ...formData, payrollNumber: e.target.value })}
                    className="input-field"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="input-field"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Designation
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="input-field"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="input-field"
                  />
                </div>
                
                <div className="border-t pt-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Leave Balances</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Annual Leave</label>
                      <input
                        type="number"
                        min="0"
                        value={formData.leaveBalances.annual}
                        onChange={(e) => setFormData({
                          ...formData,
                          leaveBalances: { ...formData.leaveBalances, annual: parseInt(e.target.value) }
                        })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Sick Leave</label>
                      <input
                        type="number"
                        min="0"
                        value={formData.leaveBalances.sick}
                        onChange={(e) => setFormData({
                          ...formData,
                          leaveBalances: { ...formData.leaveBalances, sick: parseInt(e.target.value) }
                        })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Study Leave</label>
                      <input
                        type="number"
                        min="0"
                        value={formData.leaveBalances.study}
                        onChange={(e) => setFormData({
                          ...formData,
                          leaveBalances: { ...formData.leaveBalances, study: parseInt(e.target.value) }
                        })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Compassionate</label>
                      <input
                        type="number"
                        min="0"
                        value={formData.leaveBalances.compassionate}
                        onChange={(e) => setFormData({
                          ...formData,
                          leaveBalances: { ...formData.leaveBalances, compassionate: parseInt(e.target.value) }
                        })}
                        className="input-field"
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? 'Saving...' : staff ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
