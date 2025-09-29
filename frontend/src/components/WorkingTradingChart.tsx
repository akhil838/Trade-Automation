import { useEffect, useRef } from 'react'
import * as LightweightCharts from 'lightweight-charts'

// Import the createChart and types
const { createChart, ColorType } = LightweightCharts

// Try to find the correct series constructor
console.log('LightweightCharts exports:', Object.keys(LightweightCharts))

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
}

export function WorkingTradingChart({ data, currentStep = 0, symbol = 'TEST' }: WorkingTradingChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<any>(null)
  const seriesRef = useRef<any>(null)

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
    })

    // Add candlestick series using correct v5 API
    try {
      console.log('Creating candlestick series...')

      const chartAny = chartRef.current as any

      // Use CandlestickSeries directly from the exports
      const CandlestickSeriesConstructor = (LightweightCharts as any).CandlestickSeries
      console.log('CandlestickSeries constructor:', CandlestickSeriesConstructor)

      if (CandlestickSeriesConstructor) {
        seriesRef.current = chartAny.addSeries(CandlestickSeriesConstructor, {
          upColor: '#26a69a',
          downColor: '#ef5350',
          borderVisible: false,
          wickUpColor: '#26a69a',
          wickDownColor: '#ef5350',
        })
        console.log('Candlestick series created successfully:', seriesRef.current)
      } else {
        console.error('CandlestickSeries constructor not found')
      }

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

  useEffect(() => {
    if (!seriesRef.current || !data.length) {
      console.log('No series or data available')
      return
    }

    console.log('Updating chart with data:', { dataLength: data.length, currentStep })

    // Create sample data if needed
    const chartData = data.slice(0, currentStep + 1).map((item, index) => ({
      time: Math.floor(new Date(item.time).getTime() / 1000),
      open: item.open,
      high: item.high,
      low: item.low,
      close: item.close,
    }))

    console.log('Chart data:', chartData)

    if (chartData.length > 0) {
      seriesRef.current.setData(chartData)
      chartRef.current?.timeScale()?.fitContent()
      console.log('Data set successfully')
    }
  }, [data, currentStep])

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