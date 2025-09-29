import { useMemo } from 'react'
import {
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Scatter
} from 'recharts'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Activity } from 'lucide-react'
import { formatCurrency, formatPercentage } from '@/lib/utils'
import type { TradingData, TradingAction, PortfolioData } from '@/types/trading'

interface TradingChartProps {
  data?: {
    prices: TradingData[]
    actions: TradingAction[]
    portfolio: PortfolioData[]
  }
  symbol: string
  timeframe: string
}

interface ChartDataPoint extends TradingData {
  buyAction?: TradingAction
  sellAction?: TradingAction
  portfolio?: PortfolioData
}

export function TradingChart({ data, symbol, timeframe }: TradingChartProps) {
  const chartData = useMemo(() => {
    if (!data?.prices) return []

    return data.prices.map((price, index) => {
      const buyAction = data.actions?.find(
        action => action.step === index && action.action.startsWith('buy')
      )
      const sellAction = data.actions?.find(
        action => action.step === index && action.action.startsWith('sell')
      )
      const portfolio = data.portfolio?.find(p => p.step === index)

      return {
        ...price,
        buyAction,
        sellAction,
        portfolio,
        timestamp: new Date(price.datetime).getTime()
      }
    })
  }, [data])

  const stats = useMemo(() => {
    if (!data?.prices || data.prices.length === 0) return null

    const latest = data.prices[data.prices.length - 1]
    const first = data.prices[0]
    const change = latest.close - first.close
    const changePercent = (change / first.close) * 100

    return {
      latest,
      change,
      changePercent,
      high: Math.max(...data.prices.map(p => p.high)),
      low: Math.min(...data.prices.map(p => p.low)),
      volume: data.prices.reduce((sum, p) => sum + p.volume, 0)
    }
  }, [data])

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload || !payload.length) return null

    const data = payload[0].payload

    return (
      <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
        <p className="text-sm font-medium text-foreground">
          {new Date(label).toLocaleString()}
        </p>
        <div className="mt-2 space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Open:</span>
            <span className="font-mono">{formatCurrency(data.open)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">High:</span>
            <span className="font-mono text-green-500">{formatCurrency(data.high)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Low:</span>
            <span className="font-mono text-red-500">{formatCurrency(data.low)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Close:</span>
            <span className="font-mono font-semibold">{formatCurrency(data.close)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Volume:</span>
            <span className="font-mono">{data.volume.toLocaleString()}</span>
          </div>
          {data.buyAction && (
            <div className="pt-1 border-t border-border">
              <span className="text-green-500 font-medium">
                📈 {data.buyAction.action.replace('_', ' ')}
              </span>
            </div>
          )}
          {data.sellAction && (
            <div className="pt-1 border-t border-border">
              <span className="text-red-500 font-medium">
                📉 {data.sellAction.action.replace('_', ' ')}
              </span>
            </div>
          )}
        </div>
      </div>
    )
  }

  if (!data?.prices || data.prices.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-card border border-border rounded-xl p-8"
      >
        <div className="text-center">
          <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No Data Available</h3>
          <p className="text-muted-foreground">
            No trading data found for {symbol}. Start a trading session to see the chart.
          </p>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-xl overflow-hidden"
    >
      {/* Chart Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground flex items-center">
              {symbol}
              <span className="ml-2 text-sm text-muted-foreground font-normal">
                {timeframe}
              </span>
            </h2>
            {stats && (
              <div className="flex items-center space-x-4 mt-2">
                <span className="text-2xl font-bold text-foreground">
                  {formatCurrency(stats.latest.close)}
                </span>
                <div className={`flex items-center space-x-1 ${
                  stats.change >= 0 ? 'text-green-500' : 'text-red-500'
                }`}>
                  {stats.change >= 0 ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  <span className="font-medium">
                    {formatCurrency(Math.abs(stats.change))}
                    ({formatPercentage(stats.changePercent)})
                  </span>
                </div>
              </div>
            )}
          </div>

          {stats && (
            <div className="text-right text-sm text-muted-foreground">
              <div>High: {formatCurrency(stats.high)}</div>
              <div>Low: {formatCurrency(stats.low)}</div>
              <div>Volume: {stats.volume.toLocaleString()}</div>
            </div>
          )}
        </div>
      </div>

      {/* Chart */}
      <div className="p-6">
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="timestamp"
                domain={['dataMin', 'dataMax']}
                scale="time"
                type="number"
                tickFormatter={(value) => new Date(value).toLocaleDateString()}
                stroke="hsl(var(--muted-foreground))"
              />
              <YAxis
                domain={['dataMin', 'dataMax']}
                tickFormatter={(value: number) => formatCurrency(value)}
                stroke="hsl(var(--muted-foreground))"
              />
              <Tooltip content={<CustomTooltip />} />

              {/* Price area */}
              <Area
                type="monotone"
                dataKey="close"
                stroke="hsl(var(--chart-1))"
                fill="url(#colorPrice)"
                strokeWidth={2}
              />

              {/* High-Low line */}
              <Line
                type="monotone"
                dataKey="high"
                stroke="hsl(var(--chart-2))"
                strokeWidth={1}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="low"
                stroke="hsl(var(--chart-3))"
                strokeWidth={1}
                dot={false}
              />

              {/* Buy signals */}
              <Scatter
                dataKey={(entry: ChartDataPoint) => entry.buyAction ? entry.close : null}
                fill="#10b981"
                shape="triangle"
              />

              {/* Sell signals */}
              <Scatter
                dataKey={(entry: ChartDataPoint) => entry.sellAction ? entry.close : null}
                fill="#ef4444"
                shape="triangle"
              />

              {/* Gradient definitions */}
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0.05} />
                </linearGradient>
              </defs>
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  )
}