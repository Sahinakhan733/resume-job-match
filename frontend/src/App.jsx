// frontend/src/App.jsx

import React from 'react';
import './App.css'; 
import MatchFinder from './matchfinder'; // Import the new component

function App() {
  return (
    <div className="App">
      <h1>Job Match System: Find Your Dream Job</h1>
      <MatchFinder />
    </div>
  );
}

export default App;