import { useEffect, useRef, useState } from 'react'
import { createChart } from 'lightweight-charts'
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

interface TradingViewChartProps {
  data: CandleData[]
  actions?: TradingAction[]
  onStepComplete?: (step: number) => void
  isSimulating?: boolean
  currentStep?: number
  symbol?: string
  className?: string
}

export function TradingViewChart({
  data,
  actions = [],
  onStepComplete,
  isSimulating = false,
  currentStep = 0,
  symbol = 'SYMBOL',
  className = ''
}: TradingViewChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<any>(null)
  const candlestickSeriesRef = useRef<any>(null)

  const [isPlaying, setIsPlaying] = useState(false)
  const [simulationStep, setSimulationStep] = useState(0)
  const [stats, setStats] = useState<{
    current: number
    change: number
    changePercent: number
  } | null>(null)

  // Initialize chart
  useEffect(() => {
    if (!chartContainerRef.current || !data.length) return

    try {
      const chart = createChart(chartContainerRef.current, {
        width: chartContainerRef.current.clientWidth,
        height: 400,
        layout: {
          background: { color: 'transparent' },
          textColor: '#d1d5db',
        },
        grid: {
          vertLines: { color: '#374151' },
          horzLines: { color: '#374151' },
        },
        crosshair: {
          mode: 1,
        },
        rightPriceScale: {
          borderColor: '#374151',
        },
        timeScale: {
          borderColor: '#374151',
          timeVisible: true,
          secondsVisible: false,
        },
      })

      const candlestickSeries = (chart as any).addCandlestickSeries({
        upColor: '#10b981',
        downColor: '#ef4444',
        borderDownColor: '#ef4444',
        borderUpColor: '#10b981',
        wickDownColor: '#ef4444',
        wickUpColor: '#10b981',
      })

      chartRef.current = chart
      candlestickSeriesRef.current = candlestickSeries

      // Handle resize
      const handleResize = () => {
        if (chartContainerRef.current && chart) {
          chart.applyOptions({ width: chartContainerRef.current.clientWidth })
        }
      }

      window.addEventListener('resize', handleResize)

      return () => {
        window.removeEventListener('resize', handleResize)
        chart.remove()
      }
    } catch (error) {
      console.error('Error initializing chart:', error)
    }
  }, [])

  // Update chart data
  useEffect(() => {
    if (!candlestickSeriesRef.current || !data.length) return

    try {
      const chartData = data.slice(0, currentStep + 1).map((item) => ({
        time: Math.floor(new Date(item.time).getTime() / 1000),
        open: item.open,
        high: item.high,
        low: item.low,
        close: item.close,
      }))

      candlestickSeriesRef.current.setData(chartData)

      // Update stats
      if (chartData.length > 0) {
        const current = chartData[chartData.length - 1]
        const first = chartData[0]
        const change = current.close - first.open
        const changePercent = (change / first.open) * 100

        setStats({
          current: current.close,
          change,
          changePercent
        })
      }

      // Update markers for buy/sell actions
      updateMarkers()

      if (chartRef.current) {
        chartRef.current.timeScale().fitContent()
      }
    } catch (error) {
      console.error('Error updating chart data:', error)
    }
  }, [data, currentStep, actions])

  const updateMarkers = () => {
    if (!chartRef.current || !candlestickSeriesRef.current) return

    try {
      const visibleActions = actions.filter(action => action.step <= currentStep)
      const markers = visibleActions.map((action) => {
        const isBuy = action.action.toLowerCase().includes('buy')
        const time = Math.floor(new Date(action.timestamp).getTime() / 1000)

        return {
          time,
          position: isBuy ? 'belowBar' : 'aboveBar',
          color: isBuy ? '#10b981' : '#ef4444',
          shape: isBuy ? 'arrowUp' : 'arrowDown',
          text: isBuy ? 'BUY' : 'SELL',
          size: 1
        }
      })

      candlestickSeriesRef.current.setMarkers(markers)
    } catch (error) {
      console.error('Error updating markers:', error)
    }
  }

  // Simulation controls
  const startSimulation = () => {
    setIsPlaying(true)
    setSimulationStep(0)
  }

  const pauseSimulation = () => {
    setIsPlaying(false)
  }

  const resetSimulation = () => {
    setIsPlaying(false)
    setSimulationStep(0)
    onStepComplete?.(0)
  }

  // Auto-play simulation
  useEffect(() => {
    if (!isPlaying || simulationStep >= data.length - 1) {
      setIsPlaying(false)
      return
    }

    const timer = setTimeout(() => {
      const nextStep = simulationStep + 1
      setSimulationStep(nextStep)
      onStepComplete?.(nextStep)
    }, 200) // 200ms per candle

    return () => clearTimeout(timer)
  }, [isPlaying, simulationStep, data.length, onStepComplete])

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
        <div
          ref={chartContainerRef}
          className="w-full h-96"
          style={{ minHeight: '400px' }}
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