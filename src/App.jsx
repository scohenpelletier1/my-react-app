import { useState, useEffect, lazy, Suspense } from 'react'
import { onAuthStateChanged, signOut, reload } from 'firebase/auth'
import { auth } from './firebase'
import Auth from './Auth'
import './App.css'

const AirQualityChart = lazy(() => import('./AirQualityChart'))

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!auth) {
      // Firebase not configured, show auth form anyway
      setUser(null)
      setLoading(false)
      return
    }

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      try {
        if (currentUser) {
          // Reload user to ensure we have the latest profile data (especially displayName)
          try {
            await reload(currentUser)
            // After reload, get the updated user
            const updatedUser = auth.currentUser
            console.log('User after reload - displayName:', updatedUser?.displayName)
            setUser(updatedUser || currentUser)
          } catch (reloadError) {
            // If reload fails, use current user data
            console.log('Could not reload user:', reloadError)
            setUser(currentUser)
          }
          console.log('Setting user with displayName:', currentUser.displayName)
          setLoading(false)
        } else {
          // User is not signed in
          setUser(null)
          setLoading(false)
        }
      } catch (error) {
        console.error('Error in auth state handler:', error)
        setUser(null)
        setLoading(false)
      }
    }, (error) => {
      console.error('Auth state change error:', error)
      setUser(null)
      setLoading(false)
    })

    return () => {
      unsubscribeAuth()
    }
  }, [])

  const handleLogout = async () => {
    if (!auth) return
    try {
      await signOut(auth)
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  if (loading) {
    return (
      <div className="app-container" style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh'
      }}>
        <div style={{ 
          fontSize: 'var(--font-size-lg)',
          color: 'var(--text-secondary)'
        }}>
          Loading...
        </div>
      </div>
    )
  }

  // Always show auth page if no user is signed in
  if (!user) {
    return (
      <>
        {!auth && (
          <div className="warning-banner">
            ⚠️ Firebase not configured. Please set up your .env file with Firebase credentials.
          </div>
        )}
        <Auth onAuthSuccess={() => {
          // This will be handled by onAuthStateChanged
        }} />
      </>
    )
  }

  return (
    <div className="app-container">
      <div className="user-header">
        <span className="welcome-text">
          {user?.displayName ? `Welcome, ${user.displayName}` : `Welcome${user?.email ? `, ${user.email.split('@')[0]}` : ''}`}
        </span>
        <button
          onClick={handleLogout}
          className="logout-button"
        >
          Logout
        </button>
      </div>
      <Suspense fallback={
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          fontSize: 'var(--font-size-lg)',
          color: 'var(--text-secondary)'
        }}>
          Loading charts...
        </div>
      }>
        <AirQualityChart />
      </Suspense>
    </div>
  )
}

export default App
