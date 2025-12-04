import { lazy, Suspense } from 'react'
import './App.css'

const AirQualityChart = lazy(() => import('./AirQualityChart'))

function App() {
  return (
    <>
      <Suspense fallback={<div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '18px',
        color: '#666'
      }}>Loading charts...</div>}>
        <AirQualityChart />
      </Suspense>
    </>
  )
}

export default App
