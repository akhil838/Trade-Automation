import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Play, Pause, RotateCcw } from 'lucide-react'

interface TradingAction {
  step: number
  action: string
  price: number
  timestamp: string
}

interface CandleData {
  time: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

interface SimpleTradingChartProps {
  data: CandleData[]
  actions?: TradingAction[]
  onStepComplete?: (step: number) => void
  isSimulating?: boolean
  currentStep?: number
  symbol?: string
  className?: string
}

export function SimpleTradingChart({
  data,
  actions = [],
  onStepComplete,
  isSimulating = false,
  currentStep = 0,
  symbol = 'SYMBOL',
  className = ''
}: SimpleTradingChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [stats, setStats] = useState<{
    current: number
    change: number
    changePercent: number
  } | null>(null)

  // Update stats when currentStep changes
  useEffect(() => {
    if (data.length > 0 && currentStep < data.length) {
      const current = data[currentStep]
      const first = data[0]
      const change = current.close - first.open
      const changePercent = (change / first.open) * 100

      setStats({
        current: current.close,
        change,
        changePercent
      })
    }
  }, [data, currentStep])

  // Simple canvas-based candlestick chart
  useEffect(() => {
    if (!canvasRef.current || !data.length) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width * window.devicePixelRatio
    canvas.height = rect.height * window.devicePixelRatio
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio)

    // Clear canvas
    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)'
    ctx.fillRect(0, 0, rect.width, rect.height)

    const visibleData = data.slice(0, currentStep + 1)
    if (visibleData.length === 0) return

    // Calculate bounds
    const prices = visibleData.flatMap(d => [d.high, d.low])
    const minPrice = Math.min(...prices)
    const maxPrice = Math.max(...prices)
    const priceRange = maxPrice - minPrice || 1

    const padding = 40
    const chartWidth = rect.width - padding * 2
    const chartHeight = rect.height - padding * 2
    const candleWidth = Math.max(2, chartWidth / Math.max(visibleData.length, 50))

    // Draw grid lines
    ctx.strokeStyle = '#374151'
    ctx.lineWidth = 1
    ctx.setLineDash([2, 2])

    for (let i = 0; i <= 5; i++) {
      const y = padding + (i * chartHeight / 5)
      ctx.beginPath()
      ctx.moveTo(padding, y)
      ctx.lineTo(rect.width - padding, y)
      ctx.stroke()
    }
    ctx.setLineDash([])

    // Draw candlesticks
    visibleData.forEach((candle, index) => {
      const x = padding + (index * chartWidth / Math.max(visibleData.length - 1, 1))
      const openY = padding + chartHeight - ((candle.open - minPrice) / priceRange) * chartHeight
      const closeY = padding + chartHeight - ((candle.close - minPrice) / priceRange) * chartHeight
      const highY = padding + chartHeight - ((candle.high - minPrice) / priceRange) * chartHeight
      const lowY = padding + chartHeight - ((candle.low - minPrice) / priceRange) * chartHeight

      const isGreen = candle.close > candle.open
      ctx.strokeStyle = isGreen ? '#10b981' : '#ef4444'
      ctx.fillStyle = isGreen ? '#10b981' : '#ef4444'
      ctx.lineWidth = 1

      // Draw wick
      ctx.beginPath()
      ctx.moveTo(x, highY)
      ctx.lineTo(x, lowY)
      ctx.stroke()

      // Draw body
      const bodyHeight = Math.abs(closeY - openY)
      const bodyY = Math.min(openY, closeY)

      if (bodyHeight < 1) {
        // Doji - draw line
        ctx.beginPath()
        ctx.moveTo(x - candleWidth/2, openY)
        ctx.lineTo(x + candleWidth/2, openY)
        ctx.stroke()
      } else {
        ctx.fillRect(x - candleWidth/2, bodyY, candleWidth, bodyHeight)
      }
    })

    // Draw trading action markers
    const visibleActions = actions.filter(action => action.step <= currentStep)
    visibleActions.forEach(action => {
      if (action.step < visibleData.length) {
        const x = padding + (action.step * chartWidth / Math.max(visibleData.length - 1, 1))
        const candle = visibleData[action.step]
        const priceY = padding + chartHeight - ((action.price - minPrice) / priceRange) * chartHeight

        const isBuy = action.action.toLowerCase().includes('buy')
        ctx.fillStyle = isBuy ? '#10b981' : '#ef4444'

        // Draw triangle marker
        ctx.beginPath()
        if (isBuy) {
          ctx.moveTo(x, priceY + 15)
          ctx.lineTo(x - 8, priceY + 25)
          ctx.lineTo(x + 8, priceY + 25)
        } else {
          ctx.moveTo(x, priceY - 15)
          ctx.lineTo(x - 8, priceY - 25)
          ctx.lineTo(x + 8, priceY - 25)
        }
        ctx.closePath()
        ctx.fill()
      }
    })

    // Draw price labels
    ctx.fillStyle = '#9ca3af'
    ctx.font = '12px monospace'
    ctx.textAlign = 'right'

    for (let i = 0; i <= 5; i++) {
      const price = minPrice + (i * priceRange / 5)
      const y = padding + chartHeight - (i * chartHeight / 5) + 4
      ctx.fillText(`₹${price.toFixed(2)}`, rect.width - padding - 5, y)
    }

  }, [data, currentStep, actions])

  // Simulation controls
  const startSimulation = () => setIsPlaying(true)
  const pauseSimulation = () => setIsPlaying(false)
  const resetSimulation = () => {
    setIsPlaying(false)
    onStepComplete?.(0)
  }

  // Auto-play simulation
  useEffect(() => {
    if (!isPlaying || currentStep >= data.length - 1) {
      setIsPlaying(false)
      return
    }

    const timer = setTimeout(() => {
      onStepComplete?.(currentStep + 1)
    }, 200)

    return () => clearTimeout(timer)
  }, [isPlaying, currentStep, data.length, onStepComplete])

  if (!data.length) {
    return (
      <div className={`bg-card border border-border rounded-xl p-8 ${className}`}>
        <div className="text-center text-muted-foreground">
          <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No chart data available</p>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-card border border-border rounded-xl overflow-hidden ${className}`}
    >
      {/* Chart Header */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h3 className="text-lg font-semibold">{symbol}</h3>
          {stats && (
            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold">
                ₹{stats.current.toFixed(2)}
              </span>
              <div className={`flex items-center space-x-1 ${
                stats.changePercent >= 0 ? 'text-green-500' : 'text-red-500'
              }`}>
                {stats.changePercent >= 0 ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                <span className="font-medium">
                  {stats.changePercent >= 0 ? '+' : ''}{stats.changePercent.toFixed(2)}%
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Simulation Controls */}
        {isSimulating && (
          <div className="flex items-center space-x-2">
            <div className="text-sm text-muted-foreground mr-4">
              Step {currentStep + 1} / {data.length}
            </div>
            <button
              onClick={isPlaying ? pauseSimulation : startSimulation}
              className="p-2 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 text-primary" />
              ) : (
                <Play className="w-4 h-4 text-primary" />
              )}
            </button>
            <button
              onClick={resetSimulation}
              className="p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Chart Container */}
      <div className="p-4">
        <canvas
          ref={canvasRef}
          className="w-full h-96 border border-border/20 rounded"
          style={{ height: '400px' }}
        />
      </div>

      {/* Trading Actions Summary */}
      {actions.length > 0 && (
        <div className="px-4 pb-4">
          <div className="flex items-center justify-between text-sm">
            <div className="flex space-x-4">
              <span className="text-green-500">
                🔼 Buys: {actions.filter(a => a.action.toLowerCase().includes('buy') && a.step <= currentStep).length}
              </span>
              <span className="text-red-500">
                🔽 Sells: {actions.filter(a => a.action.toLowerCase().includes('sell') && a.step <= currentStep).length}
              </span>
            </div>
            <span className="text-muted-foreground">
              Total Actions: {actions.filter(a => a.step <= currentStep).length}
            </span>
          </div>
        </div>
      )}
    </motion.div>
  )
}