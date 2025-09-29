import React from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Activity, DollarSign } from 'lucide-react'
import { formatCurrency, formatPercentage } from '@/lib/utils'

const marketData = [
  {
    symbol: 'NIFTY 50',
    price: 19674.25,
    change: 145.30,
    changePercent: 0.74,
    icon: TrendingUp,
    color: 'text-green-500'
  },
  {
    symbol: 'SENSEX',
    price: 65953.48,
    change: 501.92,
    changePercent: 0.77,
    icon: TrendingUp,
    color: 'text-green-500'
  },
  {
    symbol: 'BANK NIFTY',
    price: 44289.15,
    change: -234.85,
    changePercent: -0.53,
    icon: TrendingDown,
    color: 'text-red-500'
  },
  {
    symbol: 'NIFTY IT',
    price: 30456.70,
    change: 187.40,
    changePercent: 0.62,
    icon: TrendingUp,
    color: 'text-green-500'
  }
]

export function MarketOverview() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-xl p-6"
    >
      <div className="flex items-center space-x-2 mb-4">
        <Activity className="w-5 h-5 text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Market Overview</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {marketData.map((market, index) => {
          const Icon = market.icon

          return (
            <motion.div
              key={market.symbol}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="bg-muted/50 rounded-lg p-4 hover:bg-muted transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-muted-foreground">
                  {market.symbol}
                </span>
                <Icon className={`w-4 h-4 ${market.color}`} />
              </div>

              <div className="space-y-1">
                <div className="text-xl font-bold text-foreground">
                  {formatCurrency(market.price)}
                </div>
                <div className={`text-sm flex items-center space-x-1 ${market.color}`}>
                  <span>{market.change >= 0 ? '+' : ''}{formatCurrency(market.change)}</span>
                  <span>({formatPercentage(market.changePercent)})</span>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Market Status */}
      <div className="mt-4 pt-4 border-t border-border">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-muted-foreground">Market Open</span>
          </div>
          <div className="text-muted-foreground">
            Last updated: {new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>
    </motion.div>
  )
}