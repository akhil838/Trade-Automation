import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Play, Pause, Square, RefreshCw, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

interface TradingControlsProps {
  selectedSymbol: string
  setSelectedSymbol: (symbol: string) => void
  timeframe: string
  setTimeframe: (timeframe: string) => void
  onRefresh: () => void
}

const symbols = [
  'RELIANCE.BSE',
  'TCS.BSE',
  'INFY.BSE',
  'HDFCBANK.BSE',
  'ICICIBANK.BSE',
  'ITC.BSE',
  'SBIN.BSE',
  'LT.BSE',
  'AXISBANK.BSE',
  'BHARTIARTL.BSE'
]

const timeframes = [
  { value: '1m', label: '1m' },
  { value: '5m', label: '5m' },
  { value: '15m', label: '15m' },
  { value: '1h', label: '1h' },
  { value: '1d', label: '1d' }
]

export function TradingControls({
  selectedSymbol,
  setSelectedSymbol,
  timeframe,
  setTimeframe,
  onRefresh
}: TradingControlsProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleStart = async () => {
    setIsLoading(true)
    try {
      // TODO: Start trading session
      setIsRunning(true)
    } catch (error) {
      console.error('Failed to start trading:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handlePause = () => {
    // TODO: Pause trading session
    setIsRunning(false)
  }

  const handleStop = () => {
    // TODO: Stop trading session
    setIsRunning(false)
  }

  const handleRefresh = async () => {
    setIsLoading(true)
    try {
      await onRefresh()
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-xl p-6"
    >
      <div className="flex items-center space-x-2 mb-6">
        <Settings className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-semibold text-foreground">Trading Controls</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Symbol Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Symbol</label>
          <select
            value={selectedSymbol}
            onChange={(e) => setSelectedSymbol(e.target.value)}
            className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            {symbols.map(symbol => (
              <option key={symbol} value={symbol}>
                {symbol.replace('.BSE', '')}
              </option>
            ))}
          </select>
        </div>

        {/* Timeframe Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Timeframe</label>
          <div className="flex space-x-1">
            {timeframes.map(tf => (
              <button
                key={tf.value}
                onClick={() => setTimeframe(tf.value)}
                className={cn(
                  "px-3 py-2 text-xs font-medium rounded transition-colors",
                  timeframe === tf.value
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                {tf.label}
              </button>
            ))}
          </div>
        </div>

        {/* Trading Actions */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Actions</label>
          <div className="flex space-x-2">
            {!isRunning ? (
              <button
                onClick={handleStart}
                disabled={isLoading}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Play className="w-4 h-4" />
                <span>Start</span>
              </button>
            ) : (
              <div className="flex space-x-2">
                <button
                  onClick={handlePause}
                  className="flex items-center space-x-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
                >
                  <Pause className="w-4 h-4" />
                  <span>Pause</span>
                </button>
                <button
                  onClick={handleStop}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <Square className="w-4 h-4" />
                  <span>Stop</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Refresh */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Data</label>
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="flex items-center space-x-2 px-4 py-2 bg-muted text-muted-foreground rounded-lg hover:bg-muted/80 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Status Indicator */}
      <div className="mt-6 pt-4 border-t border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className={cn(
              "w-2 h-2 rounded-full",
              isRunning ? "bg-green-500 animate-pulse" : "bg-gray-500"
            )} />
            <span className="text-sm text-muted-foreground">
              Status: {isRunning ? 'Trading Active' : 'Stopped'}
            </span>
          </div>

          <div className="text-sm text-muted-foreground">
            {selectedSymbol.replace('.BSE', '')} • {timeframe}
          </div>
        </div>
      </div>
    </motion.div>
  )
}