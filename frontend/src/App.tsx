import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { TradingDashboard } from './components/TradingDashboard'
import { Sidebar } from './components/Sidebar'
import { Header } from './components/Header'
import { TrainingPanel } from './components/TrainingPanel'
import { BacktestPanel } from './components/BacktestPanel'
import { SettingsPanel } from './components/SettingsPanel'

export type ActivePanel = 'dashboard' | 'training' | 'backtest' | 'settings'

function App() {
  const [activePanel, setActivePanel] = useState<ActivePanel>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  const renderActivePanel = () => {
    switch (activePanel) {
      case 'dashboard':
        return <TradingDashboard />
      case 'training':
        return <TrainingPanel />
      case 'backtest':
        return <BacktestPanel />
      case 'settings':
        return <SettingsPanel />
      default:
        return <TradingDashboard />
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex h-screen overflow-hidden">
        <Sidebar
          activePanel={activePanel}
          setActivePanel={setActivePanel}
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
        />

        <div className="flex-1 flex flex-col overflow-hidden">
          <Header
            activePanel={activePanel}
            sidebarCollapsed={sidebarCollapsed}
            setSidebarCollapsed={setSidebarCollapsed}
          />

          <main className="flex-1 overflow-auto p-6">
            <motion.div
              key={activePanel}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              {renderActivePanel()}
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  )
}

export default App