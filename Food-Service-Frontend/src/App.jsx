import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Signup from './components/Signup';
import Navbar from './components/Navbar';
import AuthCallback from './components/AuthCallback';
import QueueDisplay from './components/QueueDisplay';
import HeroSection from './components/HeroSection';
import Menu from './components/Menu';
import BaristaDashboard from './components/BaristaDashboard';
import SimulationStats from './components/SimulationStats';
import SimulationDetails from './components/SimulationDetails';
import './index.css';

const App = () => {
  const user = JSON.parse(localStorage.getItem('user'));

  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={user ? <HeroSection /> : <Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/auth-callback" element={<AuthCallback />} />
        <Route path="/queue" element={<QueueDisplay />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/barista" element={<BaristaDashboard />} />
        <Route path="/simulation" element={<SimulationStats />} />
        <Route path="/simulation/:testCaseId" element={<SimulationDetails />} />
      </Routes>
    </Router>
  );
};

export default App;
