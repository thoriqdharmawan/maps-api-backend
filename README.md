# Maps API Backend

A robust Node.js backend service that combines Google Maps Places API with local LLM (Large Language Model) capabilities to provide intelligent location search and natural language processing features.

## 🚀 Features

- **Intelligent Intent Recognition**: Uses local LLM (Mistral) to analyze user prompts and determine search intent
- **Google Maps Integration**: Seamless integration with Google Maps Places API for location searches
- **Natural Language Processing**: Converts casual language queries into structured location searches
- **Security-First Design**: Comprehensive security middleware with rate limiting, API key authentication, and request validation
- **Real-time Monitoring**: Built-in security monitoring and logging capabilities
- **CORS Support**: Configurable cross-origin resource sharing
- **TypeScript**: Full TypeScript implementation for type safety and better developer experience

## 🏗️ Architecture

The application follows a clean architecture pattern with the following structure:

```
src/
├── index.ts                    # Application entry point
├── services.ts                 # Service layer orchestration
├── types.ts                    # Global type definitions
├── constants/                  # Application constants and configuration
├── controllers/                # Request handlers and API endpoints
├── handlers/                   # Business logic handlers
├── middleware/                 # Security and validation middleware
├── services/                   # External service integrations
├── types/                      # Type definitions
└── utils/                      # Utility functions
```

## 🛠️ Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **LLM Integration**: Ollama (Mistral model)
- **Maps API**: Google Maps Places API
- **Security**: Helmet, CORS, Express Rate Limit
- **Development**: Nodemon, ts-node
- **Validation**: Express Validator

## 📋 Prerequisites

Before running this application, make sure you have:

1. **Node.js** (v16 or higher)
2. **npm** or **yarn**
3. **Ollama** installed locally with Mistral model
4. **Google Maps API Key** with Places API enabled

### Installing Ollama and Mistral

1. Install Ollama from [https://ollama.ai](https://ollama.ai)
2. Pull the Mistral model:
   ```bash
   ollama pull mistral
   ```

## ⚙️ Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/thoriqdharmawan/maps-api-backend
   cd maps-api-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**

   Create a `.env` file in the root directory:
   ```env
   # Google Maps API Configuration
   GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here

   # Security Configuration
   API_KEY=your_api_key_for_authentication
   ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com

   # Application Configuration
   PORT=3001
   NODE_ENV=development
   ```

4. **Build the application**
   ```bash
   npm run build
   ```

## 🚀 Running the Application

### Development Mode
```bash
npm run dev
```
This starts the server with hot reloading using nodemon.

### Production Mode
```bash
npm start
```
This runs the compiled JavaScript from the `dist` directory.

The server will start on `http://localhost:3001` (or the port specified in your environment variables).

## 📡 API Endpoints

### POST `/chat`
Process natural language queries for location searches.

**Headers:**
- `Content-Type: application/json`
- `X-API-Key: your_api_key`

**Request Body:**
```json
{
  "prompt": "Find good ramen restaurants near downtown Tokyo"
}
```

**Response:**
```json
{
  "intent": "search_place",
  "query": "ramen restaurants downtown Tokyo",
  "response": "I found some great ramen restaurants for you!",
  "places": [
    {
      "name": "Restaurant Name",
      "address": "Full Address",
      "rating": 4.5,
      "priceLevel": "PRICE_LEVEL_MODERATE",
      "photos": ["photo_url_1", "photo_url_2"],
      "editorialSummary": "Brief description"
    }
  ]
}
```

### GET `/health`
Health check endpoint to verify service status.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-08-07T10:30:00.000Z",
  "uptime": 3600,
  "memory": {
    "used": 50.5,
    "total": 512
  }
}
```

## 🔒 Security Features

- **API Key Authentication**: Protects endpoints with configurable API keys
- **Rate Limiting**: Prevents abuse with customizable rate limits
- **Request Validation**: Validates input data and request structure
- **Security Headers**: Implements security best practices with Helmet.js
- **CORS Protection**: Configurable cross-origin resource sharing
- **Request Size Limiting**: Prevents oversized requests
- **Security Monitoring**: Real-time monitoring and logging of security events

## 🎯 How It Works

1. **User Input**: Client sends a natural language query to `/chat` endpoint
2. **Intent Analysis**: Local LLM (Mistral) analyzes the prompt to determine intent
3. **Query Processing**: If location search is detected, extract relevant search terms
4. **Google Maps API**: Search for places using extracted terms
5. **Response Formatting**: Return structured data with places and AI-generated response
6. **Security**: All requests are monitored and rate-limited for security

## 🔧 Configuration

### Application Settings
Configure in `src/constants/index.ts`:

```typescript
export const APP_CONFIG = {
  PORT: 3001,
  LLM_MODEL: "mistral",
  MAX_PLACES_RESULT: 5,
  MAX_REQUEST_SIZE: "10kb",
  RATE_LIMIT_WINDOW: 15 * 60 * 1000, // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: 100,
  RATE_LIMIT_MAX_REQUESTS_UNAUTH: 10,
}
```

### Environment Variables
- `GOOGLE_MAPS_API_KEY`: Your Google Maps API key
- `API_KEY`: Authentication key for API access
- `ALLOWED_ORIGINS`: Comma-separated list of allowed origins
- `PORT`: Server port (default: 3001)
- `NODE_ENV`: Environment mode

## 🚨 Error Handling

The application includes comprehensive error handling for:
- Invalid API keys
- Malformed requests
- Google Maps API failures
- LLM processing errors
- Rate limit exceeded
- Network connectivity issues


## 📈 Monitoring

The application includes built-in security monitoring that tracks:
- Request patterns and anomalies
- Rate limit violations
- Authentication failures
- Performance metrics
- Error rates


## 🙏 Acknowledgments

- [Ollama](https://ollama.ai) for local LLM capabilities
- [Google Maps Platform](https://developers.google.com/maps) for location services
- [Express.js](https://expressjs.com) for the web framework
