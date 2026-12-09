import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Nav from './components/Nav';
import Home from './pages/Home';
import Query from './pages/Query';

const App: React.FC = () => (
  <BrowserRouter>
    <div className="px">
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/query" element={<Query />} />
      </Routes>
    </div>
  </BrowserRouter>
);

export default App;
