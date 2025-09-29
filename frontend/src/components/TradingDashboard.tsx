import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { TradingChart } from './TradingChart'
import { PortfolioStats } from './PortfolioStats'
import { TradingControls } from './TradingControls'
import { ActionHistory } from './ActionHistory'
import { MarketOverview } from './MarketOverview'
import { useTradingData } from '@/hooks/useTradingData'

export function TradingDashboard() {
  const { data: tradingData, isLoading, error, refetch } = useTradingData()
  const [selectedSymbol, setSelectedSymbol] = useState('RELIANCE.BSE')
  const [timeframe, setTimeframe] = useState('5m')

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full"
        />
        <span className="ml-3 text-muted-foreground">Loading trading data...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="text-destructive mb-2">Error loading data</div>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="h-full flex flex-col space-y-6"
    >
      {/* Market Overview */}
      <motion.div variants={itemVariants}>
        <MarketOverview />
      </motion.div>

      {/* Main Trading Interface */}
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Left Panel - Chart and Controls */}
        <div className="xl:col-span-3 space-y-6">
          <motion.div variants={itemVariants}>
            <TradingChart
              data={tradingData}
              symbol={selectedSymbol}
              timeframe={timeframe}
            />
          </motion.div>

          <motion.div variants={itemVariants}>
            <TradingControls
              selectedSymbol={selectedSymbol}
              setSelectedSymbol={setSelectedSymbol}
              timeframe={timeframe}
              setTimeframe={setTimeframe}
              onRefresh={refetch}
            />
          </motion.div>
        </div>

        {/* Right Panel - Stats and History */}
        <div className="xl:col-span-1 space-y-6">
          <motion.div variants={itemVariants}>
            <PortfolioStats data={tradingData?.portfolio} />
          </motion.div>

          <motion.div variants={itemVariants}>
            <ActionHistory actions={tradingData?.actions} />
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}