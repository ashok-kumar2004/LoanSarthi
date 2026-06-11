import { createRoot } from 'react-dom/client'
import { ClerkProvider } from '@clerk/clerk-react'
import './index.css'
import App from './App.tsx'
import { PopupProvider } from './contexts/PopupContext'

// Import your publishable key
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const isInvalidKey = !PUBLISHABLE_KEY || PUBLISHABLE_KEY === "pk_test_your_clerk_publishable_key_here";

if (isInvalidKey) {
  createRoot(document.getElementById('root')!).render(
    <div style={{ backgroundColor: '#0B0F19', color: 'white', height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '1rem', color: '#f43f5e' }}>Missing Clerk API Key</h1>
      <p style={{ maxWidth: '500px', textAlign: 'center', lineHeight: '1.6', color: '#94a3b8' }}>
        Clerk Authentication requires a valid Publishable Key to run.<br/><br/>
        1. Go to <a href="https://dashboard.clerk.com" target="_blank" rel="noreferrer" style={{ color: '#818cf8' }}>dashboard.clerk.com</a> and create an app.<br/>
        2. Copy your <b>Publishable Key</b>.<br/>
        3. Open <b>frontend/.env.local</b> and replace the placeholder text with your real key.<br/>
        4. Refresh this page.
      </p>
    </div>
  );
} else {
  createRoot(document.getElementById('root')!).render(
      <ClerkProvider publishableKey={PUBLISHABLE_KEY} afterSignOutUrl="/">
        <PopupProvider>
          <App />
        </PopupProvider>
      </ClerkProvider>,
  );
}
