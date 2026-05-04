import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { SignedIn, SignedOut, RedirectToSignIn } from '@clerk/clerk-react'
import { Toaster } from 'react-hot-toast'
import DashboardLayout from './layouts/DashboardLayout'
import Dashboard from './pages/Dashboard'
import StaffManagement from './pages/StaffManagement'
import AttendanceRegister from './pages/AttendanceRegister'
import Reports from './pages/Reports'
import Profile from './pages/Profile'
import UserManagement from './pages/UserManagement'

function ProtectedPage({ authEnabled, children }) {
  if (!authEnabled) {
    return children
  }

  return (
    <>
      <SignedIn>{children}</SignedIn>
      <SignedOut>
        <RedirectToSignIn />
      </SignedOut>
    </>
  )
}

function App({ authEnabled = true }) {
  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        
        <Route
          path="/dashboard"
          element={
            <ProtectedPage authEnabled={authEnabled}>
              <DashboardLayout authEnabled={authEnabled}>
                <Dashboard />
              </DashboardLayout>
            </ProtectedPage>
          }
        />
        
        <Route
          path="/staff"
          element={
            <ProtectedPage authEnabled={authEnabled}>
              <DashboardLayout authEnabled={authEnabled}>
                <StaffManagement />
              </DashboardLayout>
            </ProtectedPage>
          }
        />
        
        <Route
          path="/attendance"
          element={
            <ProtectedPage authEnabled={authEnabled}>
              <DashboardLayout authEnabled={authEnabled}>
                <AttendanceRegister />
              </DashboardLayout>
            </ProtectedPage>
          }
        />
        
        <Route
          path="/reports"
          element={
            <ProtectedPage authEnabled={authEnabled}>
              <DashboardLayout authEnabled={authEnabled}>
                <Reports />
              </DashboardLayout>
            </ProtectedPage>
          }
        />
        <Route
  path="/users"
  element={
    <>
      <SignedIn>
        <DashboardLayout>
          <UserManagement />
        </DashboardLayout>
      </SignedIn>
      <SignedOut>
        <RedirectToSignIn />
      </SignedOut>
    </>
  }
/>
        <Route
          path="/profile"
          element={
            <ProtectedPage authEnabled={authEnabled}>
              <DashboardLayout authEnabled={authEnabled}>
                <Profile />
              </DashboardLayout>
            </ProtectedPage>
          }
        />
      </Routes>
    </Router>
  )
}

export default App
