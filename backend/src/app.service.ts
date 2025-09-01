import { Injectable } from '@nestjs/common';
import Anthropic from '@anthropic-ai/sdk';
import axios from 'axios';

@Injectable()
export class AppService {
  private anthropic: Anthropic;
  
  constructor() {
    // Initialize Anthropic client
    this.anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY || '',
    });
  }
  
  async processQuery(query: string): Promise<{ response: string; ticker?: string }> {
    try {
      // Extract ticker from query using simple pattern matching
      const ticker = this.extractTicker(query);
      
      if (ticker) {
        // Fetch stock data directly
        const stockData = await this.getStockData(ticker);
        const stockInfo = JSON.parse(stockData);
        
        if (!stockInfo.error) {
          const enhancedResponse = `${ticker} is currently trading at $${stockInfo.price}. ` +
            `The stock is ${stockInfo.changePercent >= 0 ? 'up' : 'down'} ` +
            `${Math.abs(stockInfo.changePercent)}% today. ` +
            `Volume: ${stockInfo.volume} shares.`;
          
          return {
            response: enhancedResponse,
            ticker: ticker
          };
        } else {
          return {
            response: `I couldn't find stock data for "${ticker}". Please check the ticker symbol and try again.`,
            ticker: ticker
          };
        }
      } else {
        return {
          response: 'Please specify a stock ticker symbol (e.g., "What is the price of AAPL?" or "Show me TSLA stock").',
          ticker: undefined
        };
      }
      
    } catch (error) {
      console.error('Query processing error:', error);
      return {
        response: 'Sorry, I encountered an error processing your request. Please try again.'
      };
    }
  }
  
  private extractTicker(query: string): string | null {
    const queryLower = query.toLowerCase();
    
    // Common stock name to ticker mappings
    const stockMappings: { [key: string]: string } = {
      'apple': 'AAPL',
      'microsoft': 'MSFT',
      'google': 'GOOGL',
      'alphabet': 'GOOGL',
      'amazon': 'AMZN',
      'tesla': 'TSLA',
      'meta': 'META',
      'facebook': 'META',
      'netflix': 'NFLX',
      'nvidia': 'NVDA',
      'mrf': 'MRF',
      'reliance': 'RELIANCE.NS',
      'tcs': 'TCS.NS',
      'infosys': 'INFY',
      'wipro': 'WIPRO.NS',
      'hdfc': 'HDFCBANK.NS',
      'icici': 'ICICIBANK.NS',
      'sbi': 'SBIN.NS',
      'bharti': 'BHARTIARTL.NS',
      'airtel': 'BHARTIARTL.NS',
      'itc': 'ITC.NS',
      'hindunilvr': 'HINDUNILVR.NS',
      'unilever': 'HINDUNILVR.NS',
      'bajaj': 'BAJFINANCE.NS',
      'maruti': 'MARUTI.NS',
      'suzuki': 'MARUTI.NS'
    };
    
    // Check for company names
    for (const [name, ticker] of Object.entries(stockMappings)) {
      if (queryLower.includes(name)) {
        return ticker;
      }
    }
    
    // Look for ticker patterns (3-5 uppercase letters)
    const tickerMatch = query.match(/\b[A-Z]{2,5}\b/);
    if (tickerMatch) {
      return tickerMatch[0];
    }
    
    // Look for ticker patterns with .NS suffix (Indian stocks)
    const indianTickerMatch = query.match(/\b[A-Z]{2,10}\.NS\b/);
    if (indianTickerMatch) {
      return indianTickerMatch[0];
    }
    
    return null;
  }
  
  private async getStockData(ticker: string): Promise<string> {
    try {
      // Call Polygon.io API for stock data
      const url = `https://api.polygon.io/v2/last/trade/${ticker}`;
      const response = await axios.get(url, {
        params: { apiKey: process.env.POLYGON_API_KEY }
      });
      
      if (response.data.status === 'OK' && response.data.results) {
        const { p: price, s: size, t: timestamp } = response.data.results;
        
        // Get previous close for change calculation
        const prevCloseUrl = `https://api.polygon.io/v2/aggs/ticker/${ticker}/prev`;
        const prevResponse = await axios.get(prevCloseUrl, {
          params: { apiKey: process.env.POLYGON_API_KEY }
        });
        
        let changePercent = 0;
        let changeAmount = 0;
        
        if (prevResponse.data.status === 'OK' && prevResponse.data.results?.[0]) {
          const prevClose = prevResponse.data.results[0].c;
          changeAmount = price - prevClose;
          changePercent = (changeAmount / prevClose) * 100;
        }
        
        return JSON.stringify({
          ticker: ticker.toUpperCase(),
          price: price.toFixed(2),
          change: changeAmount.toFixed(2),
          changePercent: parseFloat(changePercent.toFixed(2)),
          volume: size,
          timestamp: new Date(timestamp).toISOString()
        });
      } else {
        return JSON.stringify({ 
          error: `No data found for ticker ${ticker}` 
        });
      }
    } catch (error: any) {
      console.error('Polygon API error:', error);
      return JSON.stringify({ 
        error: `Failed to fetch data for ${ticker}: ${error.message}` 
      });
    }
  }
}