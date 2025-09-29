import React from 'react'
import { motion } from 'framer-motion'
import { History, TrendingUp, TrendingDown, Minus, Clock } from 'lucide-react'
import { formatCurrency, cn } from '@/lib/utils'
import type { TradingAction } from '@/types/trading'

interface ActionHistoryProps {
  actions?: TradingAction[]
}

export function ActionHistory({ actions = [] }: ActionHistoryProps) {
  const recentActions = actions.slice(-10).reverse()

  const getActionIcon = (action: string) => {
    if (action.startsWith('buy')) return TrendingUp
    if (action.startsWith('sell')) return TrendingDown
    return Minus
  }

  const getActionColor = (action: string) => {
    if (action.startsWith('buy')) return 'text-green-500'
    if (action.startsWith('sell')) return 'text-red-500'
    return 'text-gray-500'
  }

  const getActionBg = (action: string) => {
    if (action.startsWith('buy')) return 'bg-green-500/10'
    if (action.startsWith('sell')) return 'bg-red-500/10'
    return 'bg-gray-500/10'
  }

  if (recentActions.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-card border border-border rounded-xl p-6"
      >
        <div className="flex items-center space-x-2 mb-6">
          <History className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold text-foreground">Action History</h3>
        </div>

        <div className="text-center py-8">
          <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <p className="text-muted-foreground">No actions taken yet</p>
          <p className="text-sm text-muted-foreground mt-1">
            Start trading to see your action history
          </p>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-card border border-border rounded-xl p-6"
    >
      <div className="flex items-center space-x-2 mb-6">
        <History className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-semibold text-foreground">Action History</h3>
        <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded-full">
          Last {recentActions.length}
        </span>
      </div>

      <div className="space-y-3">
        {recentActions.map((action, index) => {
          const Icon = getActionIcon(action.action)
          const actionColor = getActionColor(action.action)
          const actionBg = getActionBg(action.action)

          return (
            <motion.div
              key={`${action.step}-${action.datetime}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center space-x-3 p-3 rounded-lg hover:bg-muted/50 transition-colors"
            >
              <div className={cn("p-2 rounded-lg", actionBg)}>
                <Icon className={cn("w-4 h-4", actionColor)} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className={cn("font-medium capitalize", actionColor)}>
                    {action.action.replace('_', ' ')}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Step {action.step}
                  </span>
                </div>

                <div className="flex items-center justify-between mt-1">
                  <span className="text-sm font-mono text-foreground">
                    {formatCurrency(action.price)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(action.datetime).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {actions.length > 10 && (
        <div className="mt-4 pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground text-center">
            Showing last 10 of {actions.length} total actions
          </p>
        </div>
      )}
    </motion.div>
  )
}