import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { SignedIn, SignedOut } from '@clerk/clerk-react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Chat from './pages/Chat';
import Compliance from './pages/Compliance';
import Compare from './pages/Compare';
import Documents from './pages/Documents';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import Recommend from './pages/Recommend';
import Calculators from './pages/Calculators';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login/*" element={
          <>
            <SignedIn>
              <Navigate to="/" replace />
            </SignedIn>
            <SignedOut>
              <Login />
            </SignedOut>
          </>
        } />
        
        <Route path="/" element={
          <>
            <SignedIn>
              <Layout />
            </SignedIn>
            <SignedOut>
              <Navigate to="/login" replace />
            </SignedOut>
          </>
        }>
          <Route index element={<Dashboard />} />
          <Route path="chat" element={<Chat />} />
          <Route path="compliance" element={<Compliance />} />
          <Route path="calculators" element={<Calculators />} />
          <Route path="compare" element={<Compare />} />
          <Route path="documents" element={<Documents />} />
          <Route path="recommend" element={<Recommend />} />
          <Route path="settings" element={<Settings />} />
          <Route path="profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
