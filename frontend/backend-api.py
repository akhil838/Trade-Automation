"""
Simple FastAPI backend to interface with the trading environment
Run with: uvicorn backend-api:app --host 0.0.0.0 --port 8000 --reload
"""
import sys
import os
sys.path.append('../backend')

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import asyncio
import threading
from datetime import datetime
import json

# Import your existing trading environment
try:
    from trading_env import TradingEnvironment
    from data_fetcher import StockDataFetcher
except ImportError as e:
    print(f"Warning: Could not import trading modules: {e}")
    TradingEnvironment = None
    StockDataFetcher = None

app = FastAPI(title="Trading API", version="1.0.0")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global state
trading_env = None
training_status = {"is_running": False, "progress": 0, "episode": 0}
backtest_results = []

# Pydantic models
class TradingConfig(BaseModel):
    symbol: str
    start_date: str
    end_date: str
    timeframe: str = "5m"
    initial_balance: float = 10000

class TrainingConfig(BaseModel):
    symbol: str
    start_date: str
    end_date: str
    timeframe: str = "5m"
    initial_balance: float = 10000
    episodes: int = 1000
    learning_rate: float = 0.001
    batch_size: int = 32

class BacktestConfig(BaseModel):
    symbol: str
    start_date: str
    end_date: str
    timeframe: str = "5m"
    initial_balance: float = 10000
    strategy: str = "dqn"

@app.get("/")
async def root():
    return {"message": "Trading API is running", "status": "healthy"}

@app.get("/api/trading/data")
async def get_trading_data(symbol: Optional[str] = None, timeframe: Optional[str] = None):
    """Get current trading data"""
    global trading_env

    if not trading_env:
        # Return mock data if no environment is running
        return {
            "prices": [],
            "actions": [],
            "portfolio": [],
            "environment": {
                "current_step": 0,
                "balance": 10000,
                "shares_held": 0,
                "net_worth": 10000,
                "max_net_worth": 10000,
                "symbol": symbol or "RELIANCE.BSE",
                "initial_balance": 10000
            }
        }

    try:
        # Convert trading environment data to API format
        prices = []
        for i, row in trading_env.data.iterrows():
            prices.append({
                "datetime": row['Datetime'].isoformat() if hasattr(row['Datetime'], 'isoformat') else str(row['Datetime']),
                "open": float(row['Open']),
                "high": float(row['High']),
                "low": float(row['Low']),
                "close": float(row['Close']),
                "volume": int(row['Volume'])
            })

        actions = []
        for action in trading_env.action_history:
            actions.append({
                "step": action['step'],
                "datetime": action['datetime'].isoformat() if hasattr(action['datetime'], 'isoformat') else str(action['datetime']),
                "action": action['action'],
                "price": float(action['price'])
            })

        portfolio = []
        for trade in trading_env.trading_history:
            portfolio.append({
                "step": trade['step'],
                "datetime": trade['datetime'].isoformat() if hasattr(trade['datetime'], 'isoformat') else str(trade['datetime']),
                "price": float(trade['price']),
                "action": trade['action'],
                "balance": float(trade['balance']),
                "shares_held": int(trade['shares_held']),
                "net_worth": float(trade['net_worth'])
            })

        return {
            "prices": prices,
            "actions": actions,
            "portfolio": portfolio,
            "environment": {
                "current_step": trading_env.current_step,
                "balance": float(trading_env.balance),
                "shares_held": int(trading_env.shares_held),
                "net_worth": float(trading_env.net_worth),
                "max_net_worth": float(trading_env.max_net_worth),
                "symbol": trading_env.symbol,
                "initial_balance": float(trading_env.initial_balance)
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting trading data: {str(e)}")

@app.post("/api/trading/start")
async def start_trading(config: TradingConfig):
    """Start a new trading session"""
    global trading_env

    if not TradingEnvironment:
        raise HTTPException(status_code=500, detail="Trading environment not available")

    try:
        trading_env = TradingEnvironment(
            symbol=config.symbol,
            start_date=config.start_date,
            end_date=config.end_date,
            timeframe=config.timeframe,
            initial_balance=config.initial_balance
        )

        # Reset environment
        trading_env.reset()

        return {"message": "Trading session started", "status": "success"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error starting trading: {str(e)}")

@app.post("/api/trading/stop")
async def stop_trading():
    """Stop the current trading session"""
    global trading_env

    if trading_env:
        summary = trading_env.get_portfolio_summary()
        trading_env = None
        return {"message": "Trading session stopped", "summary": summary}
    else:
        return {"message": "No active trading session"}

@app.get("/api/trading/status")
async def get_trading_status():
    """Get current trading status"""
    global trading_env

    if not trading_env:
        return {"is_running": False, "message": "No active trading session"}

    return {
        "is_running": True,
        "current_step": trading_env.current_step,
        "total_steps": len(trading_env.data),
        "symbol": trading_env.symbol,
        "net_worth": float(trading_env.net_worth)
    }

@app.post("/api/trading/action")
async def execute_action(action_data: Dict[str, Any]):
    """Execute a manual trading action"""
    global trading_env

    if not trading_env:
        raise HTTPException(status_code=400, detail="No active trading session")

    action_map = {"buy": 1, "sell": 2, "hold": 0}
    action = action_map.get(action_data.get("action"))

    if action is None:
        raise HTTPException(status_code=400, detail="Invalid action")

    try:
        obs, reward, terminated, truncated, info = trading_env.step(action)
        return {
            "message": "Action executed",
            "action": action_data["action"],
            "reward": float(reward),
            "terminated": terminated,
            "info": info
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error executing action: {str(e)}")

# Mock endpoints for training and backtesting
@app.post("/api/training/start")
async def start_training(config: TrainingConfig):
    """Start model training"""
    global training_status

    training_status = {
        "is_running": True,
        "progress": 0,
        "episode": 0,
        "config": config.dict()
    }

    return {"message": "Training started", "status": "success"}

@app.get("/api/training/status")
async def get_training_status():
    """Get training status"""
    return training_status

@app.post("/api/backtest/run")
async def run_backtest(config: BacktestConfig):
    """Run backtest"""
    # Mock backtest result
    result = {
        "id": f"backtest_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
        "config": config.dict(),
        "results": {
            "initial_balance": config.initial_balance,
            "final_net_worth": config.initial_balance * (0.8 + 0.4 * hash(config.symbol) % 100 / 100),
            "total_return_pct": -20 + 40 * (hash(config.symbol) % 100 / 100),
            "max_net_worth": config.initial_balance * 1.2,
            "final_balance": config.initial_balance * 0.6,
            "final_shares": 25,
            "total_trades": 150,
            "win_rate": 45.5,
            "sharpe_ratio": 0.85,
            "max_drawdown": 15.3
        },
        "timestamp": datetime.now().isoformat()
    }

    backtest_results.append(result)
    return result

@app.get("/api/backtest/history")
async def get_backtest_history():
    """Get backtest history"""
    return {"results": backtest_results[-10:]}  # Last 10 results

@app.get("/api/data/market-overview")
async def get_market_overview():
    """Get market overview data"""
    return {
        "indices": [
            {"symbol": "NIFTY 50", "price": 19674.25, "change": 145.30, "change_percent": 0.74},
            {"symbol": "SENSEX", "price": 65953.48, "change": 501.92, "change_percent": 0.77},
            {"symbol": "BANK NIFTY", "price": 44289.15, "change": -234.85, "change_percent": -0.53},
            {"symbol": "NIFTY IT", "price": 30456.70, "change": 187.40, "change_percent": 0.62}
        ],
        "status": "open",
        "last_updated": datetime.now().isoformat()
    }

if __name__ == "__main__":
    import uvicorn
    print("Starting Trading API server...")
    print("Access the API at: http://localhost:8000")
    print("API documentation at: http://localhost:8000/docs")
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)