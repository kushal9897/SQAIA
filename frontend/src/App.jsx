import React, { useState, useEffect, useRef } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  onAuthStateChanged 
} from 'firebase/auth';
import { auth } from './firebase';
import axios from 'axios';

function App() {
  // Auth state
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [authError, setAuthError] = useState('');
  
  // Chat state
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [livePrice, setLivePrice] = useState(null);
  
  // WebSocket ref
  const ws = useRef(null);
  const messagesEndRef = useRef(null);

  // Monitor auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      if (!user && ws.current) {
        ws.current.close();
      }
    });
    return unsubscribe;
  }, []);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle authentication
  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      setEmail('');
      setPassword('');
    } catch (error) {
      setAuthError(error.message);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setMessages([]);
      setLivePrice(null);
      if (ws.current) {
        ws.current.close();
      }
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Connect to WebSocket for live updates
  const connectWebSocket = (token) => {
    // Close existing connection if any
    if (ws.current) {
      ws.current.close();
    }

    // Connect to backend WebSocket (adjust URL for production)
    const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:3001';
    ws.current = new WebSocket(`${wsUrl}?token=${token}`);
    
    ws.current.onopen = () => {
      console.log('WebSocket connected');
    };
    
    ws.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'price_update') {
          setLivePrice(data);
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    };
    
    ws.current.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
    
    ws.current.onclose = () => {
      console.log('WebSocket disconnected');
    };
  };

  // Handle stock query
  const handleQuery = async (e) => {
    e.preventDefault();
    if (!query.trim() || !user) return;
    
    const userMessage = { role: 'user', content: query };
    setMessages(prev => [...prev, userMessage]);
    setQuery('');
    setLoading(true);
    setLivePrice(null);
    
    try {
      // Get fresh ID token
      const token = await user.getIdToken();
      
      // Connect WebSocket if not connected
      if (!ws.current || ws.current.readyState !== WebSocket.OPEN) {
        connectWebSocket(token);
      }
      
      // Send query to backend
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await axios.post(
        `${apiUrl}/query`,
        { query: userMessage.content },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      // Add AI response to messages
      const aiMessage = { 
        role: 'assistant', 
        content: response.data.response,
        ticker: response.data.ticker // If backend returns the ticker
      };
      setMessages(prev => [...prev, aiMessage]);
      
      // Subscribe to ticker updates if available
      if (response.data.ticker && ws.current?.readyState === WebSocket.OPEN) {
        ws.current.send(JSON.stringify({ 
          action: 'subscribe', 
          ticker: response.data.ticker 
        }));
      }
    } catch (error) {
      console.error('Query error:', error);
      const errorMessage = { 
        role: 'assistant', 
        content: `Error: ${error.response?.data?.message || error.message}` 
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  // Login/Signup form
  if (!user) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h1>SQAIA - Stock Query AI</h1>
          <h2>{isSignUp ? 'Sign Up' : 'Login'}</h2>
          
          <form onSubmit={handleAuth}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {authError && <div className="error">{authError}</div>}
            <button type="submit">
              {isSignUp ? 'Sign Up' : 'Login'}
            </button>
          </form>
          
          <p>
            {isSignUp ? 'Already have an account?' : "Don't have an account?"}
            <button 
              className="link-button"
              onClick={() => setIsSignUp(!isSignUp)}
            >
              {isSignUp ? 'Login' : 'Sign Up'}
            </button>
          </p>
        </div>
      </div>
    );
  }

  // Main chat interface
  return (
    <div className="app-container">
      <div className="header">
        <h1>SQAIA - Stock Query AI</h1>
        <div className="user-info">
          <span>{user.email}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </div>
      
      <div className="chat-container">
        <div className="messages">
          {messages.map((msg, index) => (
            <div key={index} className={`message ${msg.role}`}>
              <div className="message-content">
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="message assistant">
              <div className="loading">Analyzing your query...</div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        
        {livePrice && (
          <div className="live-price">
            <span className="live-indicator">● LIVE</span>
            {livePrice.ticker}: ${livePrice.price} 
            <span className={livePrice.change >= 0 ? 'positive' : 'negative'}>
              ({livePrice.change >= 0 ? '+' : ''}{livePrice.change}%)
            </span>
          </div>
        )}
        
        <form onSubmit={handleQuery} className="input-form">
          <input
            type="text"
            placeholder="Ask about stocks (e.g., 'What's the price of AAPL?')"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={loading}
          />
          <button type="submit" disabled={loading || !query.trim()}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

export default App;