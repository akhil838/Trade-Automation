import axios from 'axios'

export const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor for adding auth headers
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor for handling errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle auth error
      localStorage.removeItem('auth_token')
      window.location.href = '/login'
    }

    console.error('API Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

// Trading API functions
export const tradingApi = {
  // Get trading data
  getTradingData: (symbol?: string, timeframe?: string) =>
    api.get('/trading/data', { params: { symbol, timeframe } }),

  // Start trading session
  startTrading: (config: {
    symbol: string
    start_date: string
    end_date: string
    timeframe: string
    initial_balance: number
  }) => api.post('/trading/start', config),

  // Stop trading session
  stopTrading: () => api.post('/trading/stop'),

  // Get environment status
  getStatus: () => api.get('/trading/status'),

  // Execute manual action
  executeAction: (action: 'buy' | 'sell' | 'hold') =>
    api.post('/trading/action', { action }),
}

// Training API functions
export const trainingApi = {
  // Start training
  startTraining: (config: {
    symbol: string
    start_date: string
    end_date: string
    timeframe: string
    initial_balance: number
    episodes: number
    learning_rate: number
    batch_size: number
  }) => api.post('/training/start', config),

  // Stop training
  stopTraining: () => api.post('/training/stop'),

  // Get training status
  getTrainingStatus: () => api.get('/training/status'),

  // Get training results
  getTrainingResults: () => api.get('/training/results'),
}

// Backtest API functions
export const backtestApi = {
  // Run backtest
  runBacktest: (config: {
    symbol: string
    start_date: string
    end_date: string
    timeframe: string
    initial_balance: number
    strategy: string
  }) => api.post('/backtest/run', config),

  // Get backtest results
  getBacktestResults: (backtestId: string) => api.get(`/backtest/results/${backtestId}`),

  // Get backtest history
  getBacktestHistory: () => api.get('/backtest/history'),
}

// Data API functions
export const dataApi = {
  // Get available symbols
  getSymbols: () => api.get('/data/symbols'),

  // Get market data
  getMarketData: (symbol: string, timeframe: string, start?: string, end?: string) =>
    api.get('/data/market', { params: { symbol, timeframe, start, end } }),

  // Get market overview
  getMarketOverview: () => api.get('/data/market-overview'),
}