import { useEffect, useRef, useState, useCallback } from 'react'
import {
  createChart,
  ColorType,
  CrosshairMode,
} from 'lightweight-charts'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Play, Pause, RotateCcw, Maximize2 } from 'lucide-react'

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

interface InteractiveTradingChartProps {
  data: CandleData[]
  actions?: TradingAction[]
  onStepComplete?: (step: number) => void
  isSimulating?: boolean
  currentStep?: number
  symbol?: string
  className?: string
}

export function InteractiveTradingChart({
  data,
  actions = [],
  onStepComplete,
  isSimulating = false,
  currentStep = 0,
  symbol = 'SYMBOL',
  className = ''
}: InteractiveTradingChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const chart = useRef<any>(null)
  const candlestickSeries = useRef<any>(null)
  const resizeObserver = useRef<ResizeObserver | null>(null)

  const [isPlaying, setIsPlaying] = useState(false)
  const [stats, setStats] = useState<{
    current: number
    change: number
    changePercent: number
  } | null>(null)

  // Initialize chart
  useEffect(() => {
    if (!chartContainerRef.current) return

    try {
      // Create chart with proper configuration for v5.0.8
      chart.current = createChart(chartContainerRef.current, {
        layout: {
          background: { type: ColorType.Solid, color: 'transparent' },
          textColor: '#d1d5db',
        },
        width: chartContainerRef.current.clientWidth,
        height: 500,
        grid: {
          vertLines: {
            color: '#334155',
          },
          horzLines: {
            color: '#334155',
          },
        },
        crosshair: {
          mode: CrosshairMode.Normal,
        },
        rightPriceScale: {
          borderColor: '#485563',
        },
        timeScale: {
          borderColor: '#485563',
          timeVisible: true,
          secondsVisible: false,
        },
      })

      // Add candlestick series
      candlestickSeries.current = chart.current.addCandlestickSeries({
        upColor: '#26a69a',
        downColor: '#ef5350',
        borderVisible: false,
        wickUpColor: '#26a69a',
        wickDownColor: '#ef5350',
      })

      // Setup resize observer
      resizeObserver.current = new ResizeObserver(entries => {
        if (chart.current && entries.length > 0) {
          const { width, height } = entries[0].contentRect
          chart.current.applyOptions({
            width: Math.max(width, 200),
            height: Math.max(height, 300)
          })
          setTimeout(() => {
            if (chart.current) {
              chart.current.timeScale().fitContent()
            }
          }, 0)
        }
      })

      resizeObserver.current.observe(chartContainerRef.current)

    } catch (error) {
      console.error('Error initializing chart:', error)
    }

    return () => {
      try {
        if (resizeObserver.current) {
          resizeObserver.current.disconnect()
        }
        if (chart.current) {
          chart.current.remove()
        }
      } catch (error) {
        console.error('Error cleaning up chart:', error)
      }
    }
  }, [])

  // Initialize chart with first data point
  useEffect(() => {
    if (!candlestickSeries.current || !chart.current || !data.length) return

    try {
      // Set initial data (first candle only)
      const firstCandle = data[0]
      const initialData = [{
        time: Math.floor(new Date(firstCandle.time).getTime() / 1000),
        open: firstCandle.open,
        high: firstCandle.high,
        low: firstCandle.low,
        close: firstCandle.close,
      }]

      candlestickSeries.current.setData(initialData)
      chart.current.timeScale().fitContent()

    } catch (error) {
      console.error('Error setting initial chart data:', error)
    }
  }, [data])

  // Real-time updates as currentStep changes
  useEffect(() => {
    if (!candlestickSeries.current || !chart.current || !data.length || currentStep === 0) return

    try {
      // Add new candle using update() for real-time effect
      if (currentStep < data.length) {
        const newCandle = data[currentStep]
        const candleData = {
          time: Math.floor(new Date(newCandle.time).getTime() / 1000),
          open: newCandle.open,
          high: newCandle.high,
          low: newCandle.low,
          close: newCandle.close,
        }

        // Use update() to add new candle in real-time
        candlestickSeries.current.update(candleData)

        // Update stats
        const first = data[0]
        const change = newCandle.close - first.open
        const changePercent = (change / first.open) * 100

        setStats({
          current: newCandle.close,
          change,
          changePercent
        })

        // Scroll to show the latest candle
        setTimeout(() => {
          if (chart.current) {
            chart.current.timeScale().scrollToRealTime()
          }
        }, 50)
      }

      // Update trading action markers
      if (actions.length > 0) {
        const visibleActions = actions.filter(action => action.step <= currentStep)
        const markers = visibleActions.map((action) => {
          const isBuy = action.action.toLowerCase().includes('buy')
          const time = Math.floor(new Date(action.timestamp).getTime() / 1000)

          return {
            time,
            position: isBuy ? 'belowBar' : 'aboveBar',
            color: isBuy ? '#26a69a' : '#ef5350',
            shape: isBuy ? 'arrowUp' : 'arrowDown',
            text: isBuy ? 'B' : 'S',
          }
        })

        candlestickSeries.current.setMarkers(markers)
      }

    } catch (error) {
      console.error('Error updating chart data:', error)
    }
  }, [currentStep, actions])

  // Reset chart when currentStep goes to 0 or data changes
  useEffect(() => {
    if (!candlestickSeries.current || !chart.current || !data.length) return

    if (currentStep === 0) {
      // Reset to show only first candle
      const firstCandle = data[0]
      const initialData = [{
        time: Math.floor(new Date(firstCandle.time).getTime() / 1000),
        open: firstCandle.open,
        high: firstCandle.high,
        low: firstCandle.low,
        close: firstCandle.close,
      }]

      candlestickSeries.current.setData(initialData)

      // Update stats for first candle
      setStats({
        current: firstCandle.close,
        change: 0,
        changePercent: 0
      })

      // Clear markers
      candlestickSeries.current.setMarkers([])

      setTimeout(() => {
        if (chart.current) {
          chart.current.timeScale().fitContent()
        }
      }, 100)
    }
  }, [currentStep, data])

  // Simulation controls
  const startSimulation = useCallback(() => {
    setIsPlaying(true)
  }, [])

  const pauseSimulation = useCallback(() => {
    setIsPlaying(false)
  }, [])

  const resetSimulation = useCallback(() => {
    setIsPlaying(false)
    onStepComplete?.(0)
  }, [onStepComplete])

  const fitContent = useCallback(() => {
    if (chart.current) {
      chart.current.timeScale().fitContent()
    }
  }, [])

  const goToRealtime = useCallback(() => {
    if (chart.current) {
      chart.current.timeScale().scrollToRealTime()
    }
  }, [])

  // Auto-play simulation
  useEffect(() => {
    if (!isPlaying || currentStep >= data.length - 1) {
      if (isPlaying) setIsPlaying(false)
      return
    }

    const timer = setTimeout(() => {
      onStepComplete?.(currentStep + 1)
    }, 300) // 300ms per candle for better visibility

    return () => clearTimeout(timer)
  }, [isPlaying, currentStep, data.length, onStepComplete])

  if (!data.length) {
    return (
      <div className={`bg-card border border-border rounded-xl p-8 ${className}`}>
        <div className="text-center text-muted-foreground">
          <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No chart data available</p>
          <p className="text-sm mt-2">Start training or backtesting to see interactive charts</p>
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
          <h3 className="text-lg font-semibold text-foreground">{symbol}</h3>
          {stats && (
            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold text-foreground">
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
        <div className="flex items-center space-x-2">
          {isSimulating && (
            <>
              <div className="text-sm text-muted-foreground mr-4">
                Step {currentStep + 1} / {data.length}
              </div>
              <button
                onClick={isPlaying ? pauseSimulation : startSimulation}
                className="p-2 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors"
                title={isPlaying ? "Pause Simulation" : "Play Simulation"}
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
                title="Reset Simulation"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </>
          )}
          <button
            onClick={fitContent}
            className="p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
            title="Fit Chart to Content"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            onClick={goToRealtime}
            className="px-3 py-1 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors text-xs text-primary"
            title="Go to Latest Candle"
          >
            Go to Realtime
          </button>
        </div>
      </div>

      {/* Interactive Chart Container */}
      <div className="p-4">
        <div
          ref={chartContainerRef}
          className="w-full border border-border/20 rounded"
          style={{ height: '500px', minHeight: '400px' }}
        />
        <div className="mt-2 text-xs text-muted-foreground text-center">
          📊 Interactive Chart: Zoom with mouse wheel • Pan with drag • Hover for details
        </div>
      </div>

      {/* Trading Actions Summary */}
      {actions.length > 0 && (
        <div className="px-4 pb-4 border-t border-border pt-4">
          <div className="flex items-center justify-between text-sm">
            <div className="flex space-x-4">
              <span className="flex items-center text-green-500">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                Buys: {actions.filter(a => a.action.toLowerCase().includes('buy') && a.step <= currentStep).length}
              </span>
              <span className="flex items-center text-red-500">
                <div className="w-2 h-2 bg-red-500 rounded-full mr-1"></div>
                Sells: {actions.filter(a => a.action.toLowerCase().includes('sell') && a.step <= currentStep).length}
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