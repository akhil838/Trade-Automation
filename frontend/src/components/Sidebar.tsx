import React from 'react'
import { motion } from 'framer-motion'
import {
  BarChart3,
  Brain,
  TestTube,
  Settings,
  Menu,
  TrendingUp
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ActivePanel } from '../App'

interface SidebarProps {
  activePanel: ActivePanel
  setActivePanel: (panel: ActivePanel) => void
  collapsed: boolean
  setCollapsed: (collapsed: boolean) => void
}

const navigation = [
  { id: 'dashboard' as const, label: 'Dashboard', icon: BarChart3 },
  { id: 'training' as const, label: 'Training', icon: Brain },
  { id: 'backtest' as const, label: 'Backtest', icon: TestTube },
  { id: 'settings' as const, label: 'Settings', icon: Settings },
]

export function Sidebar({ activePanel, setActivePanel, collapsed, setCollapsed }: SidebarProps) {
  return (
    <motion.aside
      animate={{ width: collapsed ? 64 : 256 }}
      transition={{ duration: 0.3 }}
      className="bg-card border-r border-border flex flex-col"
    >
      {/* Logo and Toggle */}
      <div className="p-4 border-b border-border">
        <div className={cn(
          "flex items-center",
          collapsed ? "justify-center" : "justify-between"
        )}>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center space-x-2"
            >
              <TrendingUp className="w-6 h-6 text-primary" />
              <span className="font-semibold text-lg">Trading Agent</span>
            </motion.div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg hover:bg-accent transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <div className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon
            const isActive = activePanel === item.id

            return (
              <motion.button
                key={item.id}
                onClick={() => setActivePanel(item.id)}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "w-full flex items-center rounded-lg py-2.5 text-sm font-medium transition-all duration-200",
                  "hover:bg-accent hover:text-accent-foreground",
                  collapsed ? "justify-center px-0" : "px-3",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground"
                )}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="ml-3"
                  >
                    {item.label}
                  </motion.span>
                )}
              </motion.button>
            )
          })}
        </div>
      </nav>

      {/* Status Indicator */}
      {!collapsed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="p-4 border-t border-border"
        >
          <div className="bg-muted rounded-lg p-3">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs text-muted-foreground">System Online</span>
            </div>
          </div>
        </motion.div>
      )}
    </motion.aside>
  )
}