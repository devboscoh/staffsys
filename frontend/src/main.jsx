import React from 'react'
import ReactDOM from 'react-dom/client'
import { ClerkProvider } from '@clerk/clerk-react'
import App from './App.jsx'
import './index.css'

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
const isClerkEnabled = Boolean(PUBLISHABLE_KEY)

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {isClerkEnabled ? (
      <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
        <App authEnabled />
      </ClerkProvider>
    ) : (
      <App authEnabled={false} />
    )}
  </React.StrictMode>,
)
