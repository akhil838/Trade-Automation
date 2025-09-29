import { useState } from 'react'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Brain,
  Play,
  Square,
  BarChart3,
  Settings,
  TrendingUp,
  Zap,
  Clock,
  Target
} from 'lucide-react'
import { cn, formatCurrency, formatPercentage } from '@/lib/utils'
import type { TrainingConfig, TrainingResult, TradingData, TradingAction } from '@/types/trading'
import { WorkingTradingChart } from './WorkingTradingChart'

const trainingSchema = z.object({
  symbol: z.string().min(1, 'Symbol is required'),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().min(1, 'End date is required'),
  timeframe: z.string().min(1, 'Timeframe is required'),
  initial_balance: z.number().min(1000, 'Minimum balance is ₹1,000'),
  episodes: z.number().min(10, 'Minimum 10 episodes').max(10000, 'Maximum 10,000 episodes'),
  learning_rate: z.number().min(0.0001).max(1),
  batch_size: z.number().min(16).max(512)
})

export function TrainingPanel() {
  const [isTraining, setIsTraining] = useState(false)
  const [trainingProgress, setTrainingProgress] = useState(0)
  const [trainingResults, setTrainingResults] = useState<TrainingResult[]>([])
  const [currentEpisode, setCurrentEpisode] = useState(0)
  const [chartData, setChartData] = useState<TradingData[]>([])
  const [actions, setActions] = useState<TradingAction[]>([])
  const [currentStep, setCurrentStep] = useState(0)

  const form = useForm<TrainingConfig>({
    resolver: zodResolver(trainingSchema),
    defaultValues: {
      symbol: 'RELIANCE.BSE',
      start_date: '2024-01-01',
      end_date: '2024-06-30',
      timeframe: '5m',
      initial_balance: 10000,
      episodes: 1000,
      learning_rate: 0.001,
      batch_size: 32
    }
  })

  const generateMockData = (startDate: string, endDate: string) => {
    const start = new Date(startDate)
    const end = new Date(endDate)
    const data: TradingData[] = []
    const tradingActions: TradingAction[] = []

    let basePrice = 1500 + Math.random() * 500 // Random starting price between 1500-2000
    let currentDate = new Date(start)
    let step = 0

    while (currentDate <= end && step < 200) { // Limit to 200 candles for simulation
      const open = basePrice
      const change = (Math.random() - 0.5) * 50 // Random price change
      const high = Math.max(open, open + change) + Math.random() * 20
      const low = Math.min(open, open + change) - Math.random() * 20
      const close = open + change

      data.push({
        datetime: currentDate.toISOString(),
        open,
        high,
        low,
        close,
        volume: Math.floor(Math.random() * 10000) + 1000
      })

      // Generate random trading actions (10% chance per step)
      if (Math.random() < 0.1) {
        const isBuy = Math.random() < 0.5
        tradingActions.push({
          step,
          datetime: currentDate.toISOString(),
          action: isBuy ? 'buy' : 'sell',
          price: close
        })
      }

      basePrice = close
      currentDate = new Date(currentDate.getTime() + 5 * 60 * 1000) // Add 5 minutes
      step++
    }

    return { data, tradingActions }
  }

  const onSubmit = async (data: TrainingConfig) => {
    setIsTraining(true)
    setTrainingProgress(0)
    setCurrentEpisode(0)
    setTrainingResults([])
    setCurrentStep(0)

    // Generate mock chart data
    const { data: mockData, tradingActions } = generateMockData(data.start_date, data.end_date)
    console.log('Generated mock data:', { mockData: mockData.slice(0, 3), tradingActions })
    setChartData(mockData)
    setActions(tradingActions)

    try {
      // TODO: Implement actual training API call
      console.log('Starting training with config:', data)

      // Simulate training progress
      for (let i = 1; i <= data.episodes; i++) {
        await new Promise(resolve => setTimeout(resolve, 50))
        setCurrentEpisode(i)
        setTrainingProgress((i / data.episodes) * 100)

        // Update chart step during training
        if (mockData.length > 0) {
          const stepIndex = Math.floor((i / data.episodes) * (mockData.length - 1))
          setCurrentStep(stepIndex)
        }

        // Simulate training results every 100 episodes
        if (i % 100 === 0) {
          const mockResult: TrainingResult = {
            episode: i,
            total_reward: Math.random() * 1000 - 500,
            final_net_worth: data.initial_balance + (Math.random() * 5000 - 2500),
            total_return_pct: (Math.random() * 50 - 25),
            max_drawdown: Math.random() * 20,
            sharpe_ratio: Math.random() * 2 - 0.5
          }
          setTrainingResults(prev => [...prev, mockResult])
        }
      }
    } catch (error) {
      console.error('Training failed:', error)
    } finally {
      setIsTraining(false)
    }
  }

  const handleStop = () => {
    setIsTraining(false)
  }

  const latestResult = trainingResults[trainingResults.length - 1]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-full flex flex-col space-y-6"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        {/* Training Configuration */}
        <div className="lg:col-span-1 flex flex-col">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-card border border-border rounded-xl p-6 flex-1 flex flex-col"
          >
            <div className="flex items-center space-x-2 mb-6">
              <Settings className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold">Training Configuration</h3>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 flex-1 flex flex-col">
              {/* Form Fields Container */}
              <div className="space-y-4 flex-1">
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

              {/* Episodes */}
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  Episodes
                </label>
                <input
                  type="number"
                  {...form.register('episodes', { valueAsNumber: true })}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Learning Rate */}
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  Learning Rate
                </label>
                <input
                  type="number"
                  step="0.0001"
                  {...form.register('learning_rate', { valueAsNumber: true })}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Batch Size */}
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">
                  Batch Size
                </label>
                <input
                  type="number"
                  {...form.register('batch_size', { valueAsNumber: true })}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              </div>

              {/* Actions */}
              <div className="pt-4 flex-shrink-0">
                {!isTraining ? (
                  <button
                    type="submit"
                    onClick={(e) => {
                      console.log('Training button clicked!', e)
                    }}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Play className="w-4 h-4" />
                    <span>Start Training</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStop}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 transition-colors"
                  >
                    <Square className="w-4 h-4" />
                    <span>Stop Training</span>
                  </button>
                )}
              </div>
            </form>
          </motion.div>
        </div>

        {/* Training Progress & Chart */}
        <div className="lg:col-span-2 space-y-6 flex flex-col">
          {/* TradingView Chart Test */}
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

      {/* Training Progress & Results - Moved to bottom */}
      <div className="grid grid-cols-1 gap-6 mt-6">
          {/* Progress */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-card border border-border rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Brain className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-semibold">Training Progress</h3>
              </div>
              {isTraining && (
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>Episode {currentEpisode}</span>
                </div>
              )}
            </div>

            {isTraining || trainingProgress > 0 ? (
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium">{trainingProgress.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-3">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${trainingProgress}%` }}
                    className="bg-primary h-3 rounded-full transition-all duration-300"
                  />
                </div>

                {/* Real-time stats */}
                {latestResult && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-center mb-1">
                        <Target className="w-4 h-4 text-green-500" />
                      </div>
                      <div className="text-sm font-medium">
                        {formatCurrency(latestResult.final_net_worth)}
                      </div>
                      <div className="text-xs text-muted-foreground">Net Worth</div>
                    </div>
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-center mb-1">
                        <TrendingUp className={cn(
                          "w-4 h-4",
                          latestResult.total_return_pct >= 0 ? 'text-green-500' : 'text-red-500'
                        )} />
                      </div>
                      <div className="text-sm font-medium">
                        {formatPercentage(latestResult.total_return_pct)}
                      </div>
                      <div className="text-xs text-muted-foreground">Return</div>
                    </div>
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-center mb-1">
                        <Zap className="w-4 h-4 text-blue-500" />
                      </div>
                      <div className="text-sm font-medium">
                        {latestResult.sharpe_ratio.toFixed(2)}
                      </div>
                      <div className="text-xs text-muted-foreground">Sharpe</div>
                    </div>
                    <div className="text-center p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-center mb-1">
                        <BarChart3 className="w-4 h-4 text-red-500" />
                      </div>
                      <div className="text-sm font-medium">
                        {formatPercentage(latestResult.max_drawdown)}
                      </div>
                      <div className="text-xs text-muted-foreground">Drawdown</div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <Brain className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">No training in progress</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Configure your settings and start training
                </p>
              </div>
            )}
          </motion.div>

          {/* Training History/Results */}
          {trainingResults.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card border border-border rounded-xl p-6"
            >
              <h3 className="text-lg font-semibold mb-4">Training Results</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {trainingResults.slice(-10).reverse().map((result) => (
                  <div
                    key={result.episode}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <span className="text-sm font-medium">
                        Episode {result.episode}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {formatCurrency(result.final_net_worth)}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={cn(
                        "text-sm font-medium",
                        result.total_return_pct >= 0 ? 'text-green-500' : 'text-red-500'
                      )}>
                        {formatPercentage(result.total_return_pct)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
    </motion.div>
  )
}