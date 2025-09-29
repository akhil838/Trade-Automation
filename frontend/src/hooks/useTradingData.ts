import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { TradingData, TradingAction, PortfolioData } from '@/types/trading'

interface TradingDataResponse {
  prices: TradingData[]
  actions: TradingAction[]
  portfolio: PortfolioData[]
  environment: {
    current_step: number
    balance: number
    shares_held: number
    net_worth: number
    max_net_worth: number
    symbol: string
    initial_balance: number
  }
}

export function useTradingData(symbol?: string, timeframe?: string) {
  return useQuery({
    queryKey: ['trading-data', symbol, timeframe],
    queryFn: async (): Promise<TradingDataResponse> => {
      const response = await api.get('/trading/data', {
        params: { symbol, timeframe }
      })
      return response.data
    },
    refetchInterval: 5000, // Refetch every 5 seconds
    staleTime: 1000, // Consider data stale after 1 second
  })
}

export function useEnvironmentStatus() {
  return useQuery({
    queryKey: ['environment-status'],
    queryFn: async () => {
      const response = await api.get('/trading/status')
      return response.data
    },
    refetchInterval: 2000,
  })
}

export function useStartTrading() {
  const startTrading = async (config: {
    symbol: string
    start_date: string
    end_date: string
    timeframe: string
    initial_balance: number
  }) => {
    const response = await api.post('/trading/start', config)
    return response.data
  }

  return { startTrading }
}

export function useStopTrading() {
  const stopTrading = async () => {
    const response = await api.post('/trading/stop')
    return response.data
  }

  return { stopTrading }
}