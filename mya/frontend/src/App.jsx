import React from 'react';
import Login from './components/Login';
import Register from './components/Register';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>Welcome to Mya</h1>
      </header>
      <main>
        <div className="auth-container">
          <Register />
          <Login />
        </div>
      </main>
    </div>
  );
}

export default App;
