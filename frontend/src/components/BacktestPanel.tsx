import { useState } from 'react'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  TestTube,
  Play,
  BarChart3,
  TrendingUp,
  Target,
  Activity
} from 'lucide-react'
import { cn, formatCurrency, formatPercentage, formatNumber } from '@/lib/utils'
import type { BacktestConfig, BacktestResult, TradingData, TradingAction } from '@/types/trading'
import { WorkingTradingChart } from './WorkingTradingChart'

const backtestSchema = z.object({
  symbol: z.string().min(1, 'Symbol is required'),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().min(1, 'End date is required'),
  timeframe: z.string().min(1, 'Timeframe is required'),
  initial_balance: z.number().min(1000, 'Minimum balance is ₹1,000'),
  strategy: z.string().min(1, 'Strategy is required')
})

const strategies = [
  { value: 'dqn', label: 'Deep Q-Network (DQN)' },
  { value: 'ppo', label: 'Proximal Policy Optimization (PPO)' },
  { value: 'a2c', label: 'Advantage Actor-Critic (A2C)' },
  { value: 'sma', label: 'Simple Moving Average' },
  { value: 'rsi', label: 'RSI Strategy' },
  { value: 'macd', label: 'MACD Strategy' }
]

export function BacktestPanel() {
  const [isRunning, setIsRunning] = useState(false)
  const [results, setResults] = useState<BacktestResult | null>(null)
  const [backtestHistory, setBacktestHistory] = useState<BacktestResult[]>([])
  const [chartData, setChartData] = useState<TradingData[]>([])
  const [actions, setActions] = useState<TradingAction[]>([])
  const [currentStep, setCurrentStep] = useState(0)

  const form = useForm<BacktestConfig>({
    resolver: zodResolver(backtestSchema),
    defaultValues: {
      symbol: 'RELIANCE.BSE',
      start_date: '2024-01-01',
      end_date: '2024-06-30',
      timeframe: '5m',
      initial_balance: 10000,
      strategy: 'dqn'
    }
  })

  const generateMockData = (symbol: string, startDate: string, endDate: string) => {
    const start = new Date(startDate)
    const end = new Date(endDate)
    const data: TradingData[] = []
    const tradingActions: TradingAction[] = []

    let basePrice = 1500 + Math.random() * 500
    let currentDate = new Date(start)
    let step = 0

    while (currentDate <= end && step < 100) { // Limit to 100 candles for backtest
      const open = basePrice
      const change = (Math.random() - 0.5) * 40
      const high = Math.max(open, open + change) + Math.random() * 15
      const low = Math.min(open, open + change) - Math.random() * 15
      const close = open + change

      data.push({
        datetime: currentDate.toISOString(),
        open,
        high,
        low,
        close,
        volume: Math.floor(Math.random() * 8000) + 2000
      })

      // Generate trading actions based on strategy (15% chance per step)
      if (Math.random() < 0.15) {
        const isBuy = Math.random() < 0.5
        tradingActions.push({
          step,
          datetime: currentDate.toISOString(),
          action: isBuy ? `buy_${symbol.split('.')[0]}` : `sell_${symbol.split('.')[0]}`,
          price: close
        })
      }

      basePrice = close
      currentDate = new Date(currentDate.getTime() + 15 * 60 * 1000) // Add 15 minutes
      step++
    }

    return { data, tradingActions }
  }

  const onSubmit = async (data: BacktestConfig) => {
    setIsRunning(true)
    setResults(null)
    setCurrentStep(0)

    // Generate mock chart data
    const { data: mockData, tradingActions } = generateMockData(data.symbol, data.start_date, data.end_date)
    console.log('Backtest generated mock data:', { mockData: mockData.slice(0, 3), tradingActions: tradingActions.slice(0, 3) })
    setChartData(mockData)
    setActions(tradingActions)

    try {
      // TODO: Implement actual backtest API call
      console.log('Starting backtest with config:', data)

      // Simulate step-by-step backtest
      for (let i = 0; i < mockData.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 50))
        setCurrentStep(i)
      }

      // Mock backtest results
      const mockResult: BacktestResult = {
        initial_balance: data.initial_balance,
        final_net_worth: data.initial_balance + (Math.random() * 10000 - 5000),
        total_return_pct: (Math.random() * 100 - 50),
        max_net_worth: data.initial_balance + Math.random() * 15000,
        final_balance: data.initial_balance * (0.3 + Math.random() * 0.7),
        final_shares: Math.floor(Math.random() * 100),
        total_trades: tradingActions.length,
        win_rate: Math.random() * 100,
        sharpe_ratio: Math.random() * 3 - 1,
        max_drawdown: Math.random() * 30
      }

      mockResult.total_return_pct = ((mockResult.final_net_worth - mockResult.initial_balance) / mockResult.initial_balance) * 100

      setResults(mockResult)
      setBacktestHistory(prev => [mockResult, ...prev.slice(0, 9)])
    } catch (error) {
      console.error('Backtest failed:', error)
    } finally {
      setIsRunning(false)
    }
  }

  const getReturnColor = (value: number) => {
    if (value > 0) return 'text-green-500'
    if (value < 0) return 'text-red-500'
    return 'text-gray-500'
  }

  const getReturnBg = (value: number) => {
    if (value > 0) return 'bg-green-500/10'
    if (value < 0) return 'bg-red-500/10'
    return 'bg-gray-500/10'
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-full flex flex-col space-y-6"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
        {/* Backtest Configuration */}
        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-card border border-border rounded-xl p-6 h-fit"
          >
            <div className="flex items-center space-x-2 mb-6">
              <TestTube className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold">Backtest Configuration</h3>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Symbol */}
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  Symbol
                </label>
                <select
                  {...form.register('symbol')}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="RELIANCE.BSE">RELIANCE</option>
                  <option value="TCS.BSE">TCS</option>
                  <option value="INFY.BSE">INFY</option>
                  <option value="HDFCBANK.BSE">HDFCBANK</option>
                </select>
              </div>

              {/* Strategy */}
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  Strategy
                </label>
                <select
                  {...form.register('strategy')}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {strategies.map(strategy => (
                    <option key={strategy.value} value={strategy.value}>
                      {strategy.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Range */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">
                    Start Date
                  </label>
                  <input
                    type="date"
                    {...form.register('start_date')}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">
                    End Date
                  </label>
                  <input
                    type="date"
                    {...form.register('end_date')}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Timeframe */}
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  Timeframe
                </label>
                <select
                  {...form.register('timeframe')}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="1m">1 Minute</option>
                  <option value="5m">5 Minutes</option>
                  <option value="15m">15 Minutes</option>
                  <option value="1h">1 Hour</option>
                  <option value="1d">1 Day</option>
                </select>
              </div>

              {/* Initial Balance */}
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  Initial Balance (₹)
                </label>
                <input
                  type="number"
                  {...form.register('initial_balance', { valueAsNumber: true })}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isRunning}
                  onClick={(e) => {
                    console.log('Backtest button clicked!', e)
                  }}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  style={{ position: 'relative', zIndex: 10 }}
                >
                  {isRunning ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-4 h-4 border-2 border-current border-t-transparent rounded-full"
                      />
                      <span>Running...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>Run Backtest</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>

        {/* Chart & Results */}
        <div className="lg:col-span-2 space-y-6">
          {/* Working Trading Chart */}
          {chartData.length > 0 && (
            <WorkingTradingChart
              data={chartData.map(d => ({
                time: d.datetime,
                open: d.open,
                high: d.high,
                low: d.low,
                close: d.close,
                volume: d.volume
              }))}
              currentStep={currentStep}
              symbol={form.watch('symbol')}
              actions={actions.map(a => ({
                step: a.step,
                action: a.action,
                price: 0, // We'll use the candlestick price at that step
                timestamp: a.datetime
              }))}
            />
          )}
        </div>
      </div>

      {/* Results Section - Moved to bottom */}
      <div className="space-y-6">
          {/* Main Results */}
          {results && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-card border border-border rounded-xl p-6"
            >
              <div className="flex items-center space-x-2 mb-6">
                <BarChart3 className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-semibold">Backtest Results</h3>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {/* Net Worth */}
                <div className={cn("p-4 rounded-lg", getReturnBg(results.total_return_pct))}>
                  <div className="flex items-center space-x-2 mb-2">
                    <Target className={cn("w-4 h-4", getReturnColor(results.total_return_pct))} />
                    <span className="text-sm font-medium text-muted-foreground">Final Net Worth</span>
                  </div>
                  <div className={cn("text-xl font-bold", getReturnColor(results.total_return_pct))}>
                    {formatCurrency(results.final_net_worth)}
                  </div>
                  <div className={cn("text-sm", getReturnColor(results.total_return_pct))}>
                    {formatPercentage(results.total_return_pct)}
                  </div>
                </div>

                {/* Max Net Worth */}
                <div className="p-4 rounded-lg bg-blue-500/10">
                  <div className="flex items-center space-x-2 mb-2">
                    <TrendingUp className="w-4 h-4 text-blue-500" />
                    <span className="text-sm font-medium text-muted-foreground">Max Net Worth</span>
                  </div>
                  <div className="text-xl font-bold text-blue-500">
                    {formatCurrency(results.max_net_worth)}
                  </div>
                </div>

                {/* Total Trades */}
                <div className="p-4 rounded-lg bg-purple-500/10">
                  <div className="flex items-center space-x-2 mb-2">
                    <Activity className="w-4 h-4 text-purple-500" />
                    <span className="text-sm font-medium text-muted-foreground">Total Trades</span>
                  </div>
                  <div className="text-xl font-bold text-purple-500">
                    {formatNumber(results.total_trades)}
                  </div>
                </div>

                {/* Win Rate */}
                <div className="p-4 rounded-lg bg-amber-500/10">
                  <div className="flex items-center space-x-2 mb-2">
                    <Target className="w-4 h-4 text-amber-500" />
                    <span className="text-sm font-medium text-muted-foreground">Win Rate</span>
                  </div>
                  <div className="text-xl font-bold text-amber-500">
                    {formatPercentage(results.win_rate)}
                  </div>
                </div>
              </div>

              {/* Additional Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-border">
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground mb-1">
                    {results.sharpe_ratio.toFixed(2)}
                  </div>
                  <div className="text-sm text-muted-foreground">Sharpe Ratio</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-500 mb-1">
                    {formatPercentage(results.max_drawdown)}
                  </div>
                  <div className="text-sm text-muted-foreground">Max Drawdown</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground mb-1">
                    {formatCurrency(results.final_balance)}
                  </div>
                  <div className="text-sm text-muted-foreground">Final Balance</div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Backtest History */}
          {backtestHistory.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card border border-border rounded-xl p-6"
            >
              <h3 className="text-lg font-semibold mb-4">Recent Backtests</h3>
              <div className="space-y-3">
                {backtestHistory.map((result, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className={cn("w-3 h-3 rounded-full", {
                        'bg-green-500': result.total_return_pct > 0,
                        'bg-red-500': result.total_return_pct < 0,
                        'bg-gray-500': result.total_return_pct === 0
                      })} />
                      <div>
                        <div className="font-medium">
                          {formatCurrency(result.final_net_worth)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {result.total_trades} trades • {formatPercentage(result.win_rate)} win rate
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={cn("font-semibold", getReturnColor(result.total_return_pct))}>
                        {formatPercentage(result.total_return_pct)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Sharpe: {result.sharpe_ratio.toFixed(2)}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Empty State */}
          {!results && !isRunning && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-card border border-border rounded-xl p-12 text-center"
            >
              <TestTube className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Ready to Backtest</h3>
              <p className="text-muted-foreground">
                Configure your backtest parameters and run a simulation to see how your strategy performs on historical data.
              </p>
            </motion.div>
          )}
        </div>
    </motion.div>
  )
}