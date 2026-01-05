import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css'; 
import ForgotPassword from './components/ForgotPassword';
import Register from './components/Register';
import Login from './components/Login';
import Home from './components/Home';
import FlashcardForm from './components/FlashcardForm';
import FlashcardStudy from './components/FlashcardStudy';

function App() {
  return (   
    <Router>
      <Routes>
        <Route path="/" element={<Login />} /> 
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/home" element={<Home />} />
        <Route path="/create" element={<FlashcardForm />} />
        <Route path="/study" element={<FlashcardStudy />} />   
        <Route path="/forgot-password" element={<ForgotPassword />} />   
      </Routes>
    </Router>
  );
}

export default App;