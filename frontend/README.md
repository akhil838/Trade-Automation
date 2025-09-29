# Trading Terminal - Modern React Frontend

A modern, feature-rich React frontend for algorithmic trading with real-time charts, model training, and backtesting capabilities.

## Features

- 🔥 **Modern UI/UX**: Built with React 18, TypeScript, and Tailwind CSS
- 📈 **Interactive Charts**: Real-time trading charts with buy/sell signals using Recharts
- 🤖 **AI Training**: Interface for training reinforcement learning models
- 📊 **Backtesting**: Comprehensive strategy backtesting with detailed analytics
- 🎨 **Dark Theme**: Professional dark theme with smooth animations
- 📱 **Responsive**: Works on desktop, tablet, and mobile devices
- ⚡ **Real-time Updates**: Live data updates using React Query
- 🔧 **Settings Panel**: Configurable trading parameters and notifications

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, Framer Motion
- **Charts**: Recharts
- **State Management**: React Query (TanStack Query)
- **Forms**: React Hook Form with Zod validation
- **Icons**: Lucide React
- **Backend API**: FastAPI (Python)

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Python 3.8+ (for backend)

### Frontend Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```

3. **Access the application**:
   Open [http://localhost:3000](http://localhost:3000)

### Backend Setup

1. **Install Python dependencies**:
   ```bash
   pip install fastapi uvicorn pandas numpy
   ```

2. **Start the backend API**:
   ```bash
   python backend-api.py
   ```

   Or using uvicorn directly:
   ```bash
   uvicorn backend-api:app --host 0.0.0.0 --port 8000 --reload
   ```

3. **API Documentation**:
   Visit [http://localhost:8000/docs](http://localhost:8000/docs)

## Project Structure

```
frontend/
├── src/
│   ├── components/           # React components
│   │   ├── TradingDashboard.tsx
│   │   ├── TradingChart.tsx
│   │   ├── TrainingPanel.tsx
│   │   ├── BacktestPanel.tsx
│   │   └── ...
│   ├── hooks/               # Custom React hooks
│   │   └── useTradingData.ts
│   ├── lib/                 # Utilities and API
│   │   ├── api.ts
│   │   └── utils.ts
│   ├── types/               # TypeScript type definitions
│   │   └── trading.ts
│   └── App.tsx              # Main app component
├── backend-api.py           # FastAPI backend interface
└── package.json
```

## Usage

### 1. Trading Dashboard

The main dashboard provides:
- Real-time price charts with candlesticks
- Buy/sell signal markers
- Portfolio statistics and performance
- Action history and recent trades
- Market overview

### 2. Model Training

Train reinforcement learning models:
- Configure training parameters
- Monitor training progress in real-time
- View episode results and performance metrics
- Save and manage trained models

### 3. Strategy Backtesting

Test trading strategies:
- Select symbols and time ranges
- Choose from multiple strategy types
- Generate detailed performance reports
- Compare backtest results

### 4. Settings

Configure:
- API keys and backend connections
- Default trading parameters
- Notification preferences
- Theme and appearance

## API Endpoints

### Trading Endpoints

- `GET /api/trading/data` - Get current trading data
- `POST /api/trading/start` - Start trading session
- `POST /api/trading/stop` - Stop trading session
- `GET /api/trading/status` - Get trading status
- `POST /api/trading/action` - Execute manual action

### Training Endpoints

- `POST /api/training/start` - Start model training
- `GET /api/training/status` - Get training status
- `POST /api/training/stop` - Stop training

### Backtesting Endpoints

- `POST /api/backtest/run` - Run backtest
- `GET /api/backtest/history` - Get backtest history

### Data Endpoints

- `GET /api/data/market-overview` - Get market overview
- `GET /api/data/symbols` - Get available symbols

## Configuration

### Environment Variables

Create a `.env` file:

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_ALPHA_VANTAGE_API_KEY=your_api_key_here
```

### Backend Configuration

The backend can be configured by modifying the `backend-api.py` file:

```python
# Update CORS origins for production
allow_origins=["http://localhost:3000", "https://yourdomain.com"]

# Update API base URL
baseURL = "http://localhost:8000/api"
```

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Adding New Components

1. Create component in `src/components/`
2. Add TypeScript types in `src/types/`
3. Create API hooks in `src/hooks/`
4. Update routing in `App.tsx`

### Customizing Charts

Charts are built with Recharts. To customize:

1. Modify `TradingChart.tsx` for price charts
2. Update chart colors in `tailwind.config.js`
3. Add new chart types as needed

## Deployment

### Frontend (Vercel/Netlify)

1. Build the project:
   ```bash
   npm run build
   ```

2. Deploy the `dist/` folder to your hosting provider

### Backend (Heroku/Railway)

1. Add `requirements.txt`:
   ```
   fastapi==0.104.1
   uvicorn[standard]==0.24.0
   pandas==2.1.3
   numpy==1.25.2
   ```

2. Add `Procfile`:
   ```
   web: uvicorn backend-api:app --host=0.0.0.0 --port=${PORT:-5000}
   ```

3. Deploy to your platform

## Connecting to Your Trading Environment

To integrate with your existing trading environment:

1. **Import your modules** in `backend-api.py`:
   ```python
   from your_trading_env import TradingEnvironment
   from your_data_fetcher import DataFetcher
   ```

2. **Update the API endpoints** to use your classes:
   ```python
   @app.post("/api/trading/start")
   async def start_trading(config: TradingConfig):
       trading_env = TradingEnvironment(
           symbol=config.symbol,
           # ... your parameters
       )
   ```

3. **Modify data conversion** to match your data formats

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support and questions:
- Open an issue on GitHub
- Check the API documentation at `/docs`
- Review the component documentation