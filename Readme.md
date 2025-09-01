# SQAIA - Simple Stock Query AI App

A minimal training project demonstrating AI-powered stock queries using Anthropic's tool calling, real-time WebSocket updates, and Firebase authentication.

## 🎯 Project Overview

SQAIA is a chat-like interface where users can ask natural language questions about stocks (e.g., "What's the current price of AAPL?"). The system uses:
- **Anthropic Claude** for natural language understanding with tool calling
- **Polygon.io** for real-time stock market data
- **Firebase** for user authentication
- **WebSockets** for live price updates
- **NestJS** backend (deployable to Vercel)
- **React** frontend with Vite

## 📋 Prerequisites

- Node.js 18+ and npm
- Firebase project with Authentication enabled
- Anthropic API key
- Polygon.io API key (free tier works)
- Vercel account (for deployment)

## 🚀 Quick Start

### 1. Clone and Install

```bash
# Clone the repository
git clone <your-repo-url>
cd sqaia

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install