import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import Profile from './pages/Profile';
import CreateCourse from './pages/CreateCourse';
import './App.css';
import { WalletProvider } from './context/WalletContext'

const App: React.FC = () => {
  return (
    <WalletProvider>
      <Router>
        <div className="app">
          <Header />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/create-course" element={<CreateCourse />} />
            </Routes>
          </main>
        </div>
      </Router>
    </WalletProvider>
  );
};

export default App;