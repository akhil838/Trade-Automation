export interface TradingData {
  datetime: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface TradingAction {
  step: number
  datetime: string
  action: string
  price: number
}

export interface PortfolioData {
  step: number
  datetime: string
  price: number
  action: string
  balance: number
  shares_held: number
  net_worth: number
}

export interface EnvironmentState {
  current_step: number
  balance: number
  shares_held: number
  net_worth: number
  max_net_worth: number
  symbol: string
  initial_balance: number
}

export interface TrainingConfig {
  symbol: string
  start_date: string
  end_date: string
  timeframe: string
  initial_balance: number
  episodes: number
  learning_rate: number
  batch_size: number
}

export interface BacktestConfig {
  symbol: string
  start_date: string
  end_date: string
  timeframe: string
  initial_balance: number
  strategy: string
}

export interface TrainingResult {
  episode: number
  total_reward: number
  final_net_worth: number
  total_return_pct: number
  max_drawdown: number
  sharpe_ratio: number
}

export interface BacktestResult {
  initial_balance: number
  final_net_worth: number
  total_return_pct: number
  max_net_worth: number
  final_balance: number
  final_shares: number
  total_trades: number
  win_rate: number
  sharpe_ratio: number
  max_drawdown: number
}