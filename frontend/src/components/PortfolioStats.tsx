import React from 'react'
import { motion } from 'framer-motion'
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  DollarSign,
  PieChart,
  Target
} from 'lucide-react'
import { formatCurrency, formatPercentage, cn } from '@/lib/utils'
import type { PortfolioData } from '@/types/trading'

interface PortfolioStatsProps {
  data?: PortfolioData[]
}

export function PortfolioStats({ data }: PortfolioStatsProps) {
  const stats = React.useMemo(() => {
    if (!data || data.length === 0) {
      return {
        netWorth: 10000,
        balance: 10000,
        sharesHeld: 0,
        totalReturn: 0,
        totalReturnPct: 0,
        maxNetWorth: 10000,
        totalTrades: 0
      }
    }

    const latest = data[data.length - 1]
    const initial = data[0]
    const initialBalance = initial?.balance || 10000

    return {
      netWorth: latest.net_worth,
      balance: latest.balance,
      sharesHeld: latest.shares_held,
      totalReturn: latest.net_worth - initialBalance,
      totalReturnPct: ((latest.net_worth - initialBalance) / initialBalance) * 100,
      maxNetWorth: Math.max(...data.map(d => d.net_worth)),
      totalTrades: data.filter(d => d.action !== 'hold').length
    }
  }, [data])

  const statsConfig = [
    {
      label: 'Net Worth',
      value: formatCurrency(stats.netWorth),
      icon: Wallet,
      trend: stats.totalReturnPct,
      color: stats.totalReturnPct >= 0 ? 'text-green-500' : 'text-red-500'
    },
    {
      label: 'Cash Balance',
      value: formatCurrency(stats.balance),
      icon: DollarSign,
      color: 'text-blue-500'
    },
    {
      label: 'Shares Held',
      value: stats.sharesHeld.toLocaleString(),
      icon: PieChart,
      color: 'text-purple-500'
    },
    {
      label: 'Total Return',
      value: formatCurrency(stats.totalReturn),
      percentage: formatPercentage(stats.totalReturnPct),
      icon: stats.totalReturn >= 0 ? TrendingUp : TrendingDown,
      color: stats.totalReturn >= 0 ? 'text-green-500' : 'text-red-500'
    },
    {
      label: 'Max Net Worth',
      value: formatCurrency(stats.maxNetWorth),
      icon: Target,
      color: 'text-amber-500'
    },
    {
      label: 'Total Trades',
      value: stats.totalTrades.toString(),
      icon: TrendingUp,
      color: 'text-indigo-500'
    }
  ]

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-card border border-border rounded-xl p-6"
    >
      <div className="flex items-center space-x-2 mb-6">
        <Wallet className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-semibold text-foreground">Portfolio</h3>
      </div>

      <div className="space-y-4">
        {statsConfig.map((stat, index) => {
          const Icon = stat.icon

          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
            >
              <div className="flex items-center space-x-3">
                <div className={cn("p-2 rounded-lg", stat.color, "bg-current/10")}>
                  <Icon className={cn("w-4 h-4", stat.color)} />
                </div>
                <span className="text-sm text-muted-foreground">{stat.label}</span>
              </div>

              <div className="text-right">
                <div className={cn("font-semibold", stat.color || 'text-foreground')}>
                  {stat.value}
                </div>
                {stat.percentage && (
                  <div className={cn("text-xs", stat.color)}>
                    {stat.percentage}
                  </div>
                )}
                {stat.trend !== undefined && (
                  <div className={cn("text-xs flex items-center justify-end space-x-1", stat.color)}>
                    {stat.trend >= 0 ? (
                      <TrendingUp className="w-3 h-3" />
                    ) : (
                      <TrendingDown className="w-3 h-3" />
                    )}
                    <span>{formatPercentage(Math.abs(stat.trend))}</span>
                  </div>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Performance Indicator */}
      <div className="mt-6 pt-4 border-t border-border">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Performance</span>
          <div className={cn(
            "flex items-center space-x-1 font-medium",
            stats.totalReturnPct >= 0 ? 'text-green-500' : 'text-red-500'
          )}>
            {stats.totalReturnPct >= 0 ? (
              <TrendingUp className="w-4 h-4" />
            ) : (
              <TrendingDown className="w-4 h-4" />
            )}
            <span>
              {stats.totalReturnPct >= 0 ? '+' : ''}{formatPercentage(stats.totalReturnPct)}
            </span>
          </div>
        </div>

        <div className="mt-2 w-full bg-muted rounded-full h-2">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(Math.abs(stats.totalReturnPct), 100)}%` }}
            transition={{ duration: 1, delay: 0.5 }}
            className={cn(
              "h-2 rounded-full",
              stats.totalReturnPct >= 0 ? 'bg-green-500' : 'bg-red-500'
            )}
          />
        </div>
      </div>
    </motion.div>
  )
}