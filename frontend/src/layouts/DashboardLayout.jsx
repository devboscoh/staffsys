import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { UserButton, useUser } from '@clerk/clerk-react'
import { 
  Shield,
  LayoutDashboard, 
  Users, 
  CalendarCheck, 
  BarChart3, 
  User,
  Menu,
  X
} from 'lucide-react'
import { cn } from '../utils/cn'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Staff Management', href: '/staff', icon: Users, roles: ['admin'] },
  { name: 'Attendance Register', href: '/attendance', icon: CalendarCheck, roles: ['admin', 'clerk'] },
  { name: 'Reports', href: '/reports', icon: BarChart3, roles: ['admin', 'clerk'] },
  { name: 'Profile', href: '/profile', icon: User },
  { name: 'User Management', href: '/users', icon: Shield, roles: ['admin'] }
]

function LayoutShell({ children, userRole, showUserButton }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()

  const filteredNavigation = navigation.filter(item => 
    !item.roles || item.roles.includes(userRole)
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar */}
      <div className={cn(
        "fixed inset-0 z-50 lg:hidden",
        sidebarOpen ? "block" : "hidden"
      )}>
        <div className="fixed inset-0 bg-gray-900/80" onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 w-72 bg-white">
          <div className="flex h-16 items-center justify-between px-6 border-b">
            <h2 className="text-xl font-semibold text-gray-900">HR System</h2>
            <button onClick={() => setSidebarOpen(false)}>
              <X className="h-6 w-6" />
            </button>
          </div>
          <nav className="flex flex-1 flex-col p-4">
            {filteredNavigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  "flex items-center gap-x-3 rounded-lg px-3 py-2 text-sm font-medium",
                  location.pathname === item.href
                    ? "bg-primary-50 text-primary-600"
                    : "text-gray-700 hover:bg-gray-50"
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-72">
        <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-gray-200 bg-white px-6">
          <div className="flex h-16 shrink-0 items-center">
            <h2 className="text-xl font-semibold text-gray-900">HR Attendance System</h2>
          </div>
          <nav className="flex flex-1 flex-col">
            <ul className="flex flex-1 flex-col gap-y-4">
              {filteredNavigation.map((item) => (
                <li key={item.name}>
                  <Link
                    to={item.href}
                    className={cn(
                      "flex items-center gap-x-3 rounded-lg px-3 py-2 text-sm font-medium",
                      location.pathname === item.href
                        ? "bg-primary-50 text-primary-600"
                        : "text-gray-700 hover:bg-gray-50"
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-72">
        <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
          <button
            type="button"
            className="-m-2.5 p-2.5 text-gray-700 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>

          <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
            <div className="flex flex-1" />
            <div className="flex items-center gap-x-4 lg:gap-x-6">
              {showUserButton ? <UserButton afterSignOutUrl="/" /> : null}
            </div>
          </div>
        </div>

        <main className="py-8">
          <div className="px-4 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

function ClerkDashboardLayout({ children }) {
  const { user } = useUser()
  const userRole = user?.publicMetadata?.role || 'staff'

  return (
    <LayoutShell userRole={userRole} showUserButton>
      {children}
    </LayoutShell>
  )
}

function GuestDashboardLayout({ children }) {
  return (
    <LayoutShell userRole="staff" showUserButton={false}>
      {children}
    </LayoutShell>
  )
}

export default function DashboardLayout({ children, authEnabled = true }) {
  if (!authEnabled) {
    return <GuestDashboardLayout>{children}</GuestDashboardLayout>
  }

  return <ClerkDashboardLayout>{children}</ClerkDashboardLayout>
}
