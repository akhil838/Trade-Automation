import { useEffect, useRef } from 'react'
import * as LightweightCharts from 'lightweight-charts'

// Import the createChart and types
const { createChart, ColorType } = LightweightCharts

// Try to find the correct series constructor
console.log('LightweightCharts exports:', Object.keys(LightweightCharts))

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

interface WorkingTradingChartProps {
  data: CandleData[]
  currentStep: number
  symbol?: string
  actions?: TradingAction[]
}

export function WorkingTradingChart({ data, currentStep = 0, symbol = 'TEST', actions = [] }: WorkingTradingChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<any>(null)
  const seriesRef = useRef<any>(null)
  const lastUpdateStep = useRef<number>(-1)
  const isInitialized = useRef<boolean>(false)
  const dataHash = useRef<string>('')
  const lastMarkersCount = useRef<number>(0)

  useEffect(() => {
    if (!chartContainerRef.current) return

    console.log('Initializing chart...')

    // Create chart
    chartRef.current = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: '#1a1a1a' },
        textColor: '#DDD',
      },
      grid: {
        vertLines: { color: '#444' },
        horzLines: { color: '#444' },
      },
      width: chartContainerRef.current.clientWidth,
      height: 400,
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 12, // Add some space on the right for new candles
        barSpacing: 8, // Fixed spacing between bars to prevent compression
        fixLeftEdge: false, // Allow scrolling to the left
        fixRightEdge: false, // Allow scrolling to the right
        lockVisibleTimeRangeOnResize: false, // Don't lock range on resize to allow proper reset
        shiftVisibleRangeOnNewBar: true, // Automatically shift view for new bars
        minimumHeight: 50, // Minimum height to prevent extreme zoom
      },
      rightPriceScale: {
        scaleMargins: {
          top: 0.1,
          bottom: 0.2,
        },
      },
    })

    // Add candlestick series - check available methods
    try {
      console.log('Creating candlestick series...')
      console.log('Available chart methods:', Object.getOwnPropertyNames(chartRef.current))
      console.log('Chart prototype methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(chartRef.current)))

      // Check for candlestick-related methods
      const candlestickMethods = Object.getOwnPropertyNames(chartRef.current).filter(name =>
        name.toLowerCase().includes('candlestick') || name.toLowerCase().includes('series')
      )
      console.log('Candlestick/Series methods:', candlestickMethods)

      const prototypeCandlestickMethods = Object.getOwnPropertyNames(Object.getPrototypeOf(chartRef.current)).filter(name =>
        name.toLowerCase().includes('candlestick') || name.toLowerCase().includes('series')
      )
      console.log('Prototype candlestick/series methods:', prototypeCandlestickMethods)

      // Try different approaches based on findings
      const CandlestickSeriesConstructor = (LightweightCharts as any).CandlestickSeries
      console.log('CandlestickSeries constructor found:', !!CandlestickSeriesConstructor)

      if (typeof chartRef.current.addSeries === 'function' && CandlestickSeriesConstructor) {
        console.log('Using addSeries with CandlestickSeries constructor')
        seriesRef.current = chartRef.current.addSeries(CandlestickSeriesConstructor, {
          upColor: '#26a69a',
          downColor: '#ef5350',
          borderVisible: false,
          wickUpColor: '#26a69a',
          wickDownColor: '#ef5350',
        })
      } else {
        console.error('Could not find addSeries method or CandlestickSeries constructor')
        console.log('addSeries available:', typeof chartRef.current.addSeries === 'function')
        console.log('CandlestickSeries available:', !!CandlestickSeriesConstructor)
        return
      }

      console.log('Candlestick series created successfully:', seriesRef.current)
      console.log('setMarkers method available:', typeof seriesRef.current.setMarkers === 'function')

    } catch (error) {
      console.error('Error creating candlestick series:', error)
    }

    console.log('Chart initialized successfully')

    return () => {
      if (chartRef.current) {
        chartRef.current.remove()
      }
    }
  }, [])

  // Initialize chart with first candle when data changes
  useEffect(() => {
    if (!seriesRef.current || !data.length) {
      console.log('No series or no data available for initialization')
      return
    }

    // Check if data has changed by creating a more robust hash
    const currentHash = `${data[0]?.time}-${data[data.length - 1]?.time}-${data.length}`

    if (dataHash.current === currentHash && isInitialized.current) {
      console.log('Same data, skipping initialization')
      return
    }

    console.log('Initializing chart with new data set:', {
      dataLength: data.length,
      firstTime: data[0]?.time,
      lastTime: data[data.length - 1]?.time,
      previousHash: dataHash.current,
      currentHash
    })

    // Reset all state for new data
    isInitialized.current = false
    lastUpdateStep.current = -1
    dataHash.current = currentHash
    lastMarkersCount.current = 0

    // Set initial data with first candle
    const firstCandle = data[0]
    const initialData = [{
      time: Math.floor(new Date(firstCandle.time).getTime() / 1000),
      open: firstCandle.open,
      high: firstCandle.high,
      low: firstCandle.low,
      close: firstCandle.close,
    }]

    seriesRef.current.setData(initialData)
    isInitialized.current = true
    lastUpdateStep.current = 0

    // Clear markers for new data
    try {
      if (typeof seriesRef.current.setMarkers === 'function') {
        seriesRef.current.setMarkers([])
      }
    } catch (e) {
      console.log('Could not clear markers on initialization')
    }

    console.log('Chart initialization complete, ready for step updates')

    // Reset zoom and fit initial content
    setTimeout(() => {
      if (chartRef.current) {
        const timeScale = chartRef.current.timeScale()

        // Try to reset time scale if method exists
        if (typeof timeScale.resetTimeScale === 'function') {
          timeScale.resetTimeScale()
        }

        // Clear any existing visible range
        if (typeof timeScale.setVisibleRange === 'function') {
          timeScale.setVisibleRange(null)
        }

        // Fit content to show initial candle properly
        setTimeout(() => {
          timeScale.fitContent()
        }, 10)
      }
    }, 50)

  }, [data])

  // Handle incremental updates for new candles
  useEffect(() => {
    if (!seriesRef.current || !data.length || !isInitialized.current) {
      console.log('Skipping incremental update:', {
        hasSeries: !!seriesRef.current,
        hasData: data.length > 0,
        isInit: isInitialized.current
      })
      return
    }

    // Only update if we have a new step and we're progressing forward
    if (currentStep <= lastUpdateStep.current || currentStep === 0) {
      console.log('Skipping step update:', {
        currentStep,
        lastUpdateStep: lastUpdateStep.current,
        reason: currentStep === 0 ? 'step is 0' : 'step not progressing'
      })
      return
    }

    console.log('Adding new candle:', { currentStep, lastUpdateStep: lastUpdateStep.current })

    // Add new candle using update() for smooth real-time effect
    if (currentStep < data.length) {
      const newCandle = data[currentStep]
      const candleData = {
        time: Math.floor(new Date(newCandle.time).getTime() / 1000),
        open: newCandle.open,
        high: newCandle.high,
        low: newCandle.low,
        close: newCandle.close,
      }

      seriesRef.current.update(candleData)
      lastUpdateStep.current = currentStep

      console.log('Candle added successfully, scrolling to latest')

      // Auto-scroll to latest candle with controlled zoom
      setTimeout(() => {
        if (chartRef.current) {
          const timeScale = chartRef.current.timeScale()

          // Use a more controlled scroll that maintains reasonable zoom level
          try {
            // Instead of scrollToRealTime which can zoom too much,
            // set a reasonable visible range that shows recent candles
            const candlesOnScreen = Math.min(50, Math.max(10, data.length))
            const latestTime = Math.floor(new Date(data[currentStep].time).getTime() / 1000)
            const earliestTime = Math.floor(new Date(data[Math.max(0, currentStep - candlesOnScreen + 1)].time).getTime() / 1000)

            timeScale.setVisibleRange({
              from: earliestTime,
              to: latestTime + (latestTime - earliestTime) * 0.1 // Add 10% padding on the right
            })
          } catch (e) {
            // Fallback to fit content if visible range fails
            console.log('Using fitContent as fallback for scroll')
            timeScale.fitContent()
          }
        }
      }, 50)
    }

  }, [currentStep, data])

  // Handle reset when currentStep goes back to 0 or new simulation starts
  useEffect(() => {
    if (!seriesRef.current || !data.length) {
      return
    }

    // Reset when currentStep is 0 and we previously had progress
    if (currentStep === 0 && (lastUpdateStep.current > 0 || !isInitialized.current)) {
      console.log('Resetting chart to first candle due to currentStep=0')

      const firstCandle = data[0]
      const initialData = [{
        time: Math.floor(new Date(firstCandle.time).getTime() / 1000),
        open: firstCandle.open,
        high: firstCandle.high,
        low: firstCandle.low,
        close: firstCandle.close,
      }]

      seriesRef.current.setData(initialData)
      lastUpdateStep.current = 0
      isInitialized.current = true

      // Clear markers when resetting
      try {
        if (typeof seriesRef.current.setMarkers === 'function') {
          seriesRef.current.setMarkers([])
        }
      } catch (e) {
        console.log('Could not clear markers on reset')
      }
      lastMarkersCount.current = 0

      console.log('Chart reset complete, showing first candle only')

      // Reset zoom level completely
      setTimeout(() => {
        if (chartRef.current) {
          const timeScale = chartRef.current.timeScale()

          // Try to reset time scale if method exists
          if (typeof timeScale.resetTimeScale === 'function') {
            timeScale.resetTimeScale()
          }

          // Clear any existing visible range to reset zoom
          if (typeof timeScale.setVisibleRange === 'function') {
            timeScale.setVisibleRange(null)
          }

          // Fit content to show the first candle properly
          setTimeout(() => {
            timeScale.fitContent()
          }, 10)
        }
      }, 50)
    }
  }, [currentStep, data])

  // Update markers when actions or currentStep changes (optimized)
  useEffect(() => {
    if (!seriesRef.current || !isInitialized.current) {
      return
    }

    // Filter actions that should be visible at current step
    const visibleActions = actions.filter(action => action.step <= currentStep)

    // Only update markers if the count changed
    if (visibleActions.length === lastMarkersCount.current && visibleActions.length > 0) {
      return
    }

    console.log('Updating markers:', { visibleActionsCount: visibleActions.length, currentStep })

    // Create markers for visible actions
    const markers = visibleActions.map(action => {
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

    try {
      if (typeof seriesRef.current.setMarkers === 'function') {
        seriesRef.current.setMarkers(markers)
        console.log('Markers updated successfully via setMarkers:', markers.length)
      } else {
        console.log('setMarkers not available, checking alternative methods...')
        console.log('Available series methods:', Object.getOwnPropertyNames(seriesRef.current))

        // Check for alternative marker methods
        const markerMethods = Object.getOwnPropertyNames(seriesRef.current).filter(name =>
          name.toLowerCase().includes('marker') ||
          name.toLowerCase().includes('annotation') ||
          name.toLowerCase().includes('primitive')
        )
        console.log('Potential marker methods:', markerMethods)

        // For now, just log that markers would be shown
        console.log('Would show markers:', markers)
      }
      lastMarkersCount.current = visibleActions.length
    } catch (error) {
      console.error('Error setting markers:', error)
    }
  }, [actions, currentStep])

  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <div className="mb-4">
        <h3 className="text-lg font-semibold">{symbol} - Working Chart Test</h3>
        <p className="text-sm text-muted-foreground">
          Data: {data.length} candles | Step: {currentStep + 1}
        </p>
      </div>

      <div
        ref={chartContainerRef}
        style={{ width: '100%', height: '400px', backgroundColor: '#1a1a1a' }}
        className="border rounded"
      />

      {data.length > 0 && (
        <div className="mt-4 text-xs text-muted-foreground">
          Current Price: ₹{data[Math.min(currentStep, data.length - 1)]?.close.toFixed(2)}
        </div>
      )}
    </div>
  )
}