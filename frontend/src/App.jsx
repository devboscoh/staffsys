import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { SignedIn, SignedOut, RedirectToSignIn } from '@clerk/clerk-react'
import { Toaster } from 'react-hot-toast'
import DashboardLayout from './layouts/DashboardLayout'
import Dashboard from './pages/Dashboard'
import StaffManagement from './pages/StaffManagement'
import AttendanceRegister from './pages/AttendanceRegister'
import Reports from './pages/Reports'
import Profile from './pages/Profile'

function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        
        <Route
          path="/dashboard"
          element={
            <>
              <SignedIn>
                <DashboardLayout>
                  <Dashboard />
                </DashboardLayout>
              </SignedIn>
              <SignedOut>
                <RedirectToSignIn />
              </SignedOut>
            </>
          }
        />
        
        <Route
          path="/staff"
          element={
            <>
              <SignedIn>
                <DashboardLayout>
                  <StaffManagement />
                </DashboardLayout>
              </SignedIn>
              <SignedOut>
                <RedirectToSignIn />
              </SignedOut>
            </>
          }
        />
        
        <Route
          path="/attendance"
          element={
            <>
              <SignedIn>
                <DashboardLayout>
                  <AttendanceRegister />
                </DashboardLayout>
              </SignedIn>
              <SignedOut>
                <RedirectToSignIn />
              </SignedOut>
            </>
          }
        />
        
        <Route
          path="/reports"
          element={
            <>
              <SignedIn>
                <DashboardLayout>
                  <Reports />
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
            <>
              <SignedIn>
                <DashboardLayout>
                  <Profile />
                </DashboardLayout>
              </SignedIn>
              <SignedOut>
                <RedirectToSignIn />
              </SignedOut>
            </>
          }
        />
      </Routes>
    </Router>
  )
}

export default App
