// frontend/src/MatchFinder.jsx

import React, { useState } from 'react';
import './MatchFinder.css';

// 💡 Define BASE_URL: This handles switching between development and production URLs.
// In development, it defaults to an empty string, allowing the fetch to use the 
// proxy defined in vite.config.js (e.g., /api/match).
// In production, Vercel/Netlify sets VITE_API_URL to the live backend domain.
const BASE_URL = import.meta.env.VITE_API_URL || '';

const MatchFinder = () => {
  const [skillsInput, setSkillsInput] = useState('');
  const [matchedJobs, setMatchedJobs] = useState([]);
  const [message, setMessage] = useState('Enter skills (e.g., React, Node.js, SQL) to find matches.');
  const [loading, setLoading] = useState(false);

  const handleMatch = async () => {
    setLoading(true);
    setMessage('');
    setMatchedJobs([]);
    
    // 1. Clean and format skills for the API
    const skillsArray = skillsInput
      .split(',')
      .map(skill => skill.trim().toLowerCase()) // Lowercase for PostgreSQL array matching
      .filter(skill => skill.length > 0);

    if (skillsArray.length === 0) {
      setMessage('Please enter at least one skill.');
      setLoading(false);
      return;
    }

    try {
      // 2. Send the skills array to the backend endpoint
      // The fetch path is correctly constructed using BASE_URL + the endpoint
      const response = await fetch(`${BASE_URL}/api/match`, { 
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ candidate_skills: skillsArray }),
      });

      if (!response.ok) {
        // Log the error status to the console for easier debugging
        console.error('API Response Error:', response.status); 
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      setMatchedJobs(data);
      setMessage(`Found ${data.length} job(s) matching your skills.`);

    } catch (error) {
      console.error('Matching Error:', error);
      // Display the specific error message to the user
      setMessage(`Matching failed: ${error.message}. Check console for details.`); 
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="match-finder-container">
      <h2>1. Find Your Job Match</h2>
      
      <div className="input-group">
        <input
          type="text"
          value={skillsInput}
          onChange={(e) => setSkillsInput(e.target.value)}
          placeholder="Enter your skills separated by commas (e.g., React, PostgreSQL, Python)"
          disabled={loading}
        />
        <button onClick={handleMatch} disabled={loading}>
          {loading ? 'Matching...' : 'Find Jobs'}
        </button>
      </div>

      <p className="status-message">{message}</p>

      {/* Display Matched Jobs */}
      <div className="matched-job-list">
        {matchedJobs.map(job => (
          <div key={job.job_id} className="job-card matched-card">
            <h3>{job.title} at {job.company}</h3>
            <p>Location: {job.location}</p>
            {/* Note: The skills displayed here are the job's required skills, 
            not necessarily only the ones that matched. */}
            <p className="skills-matched">Required Skills: {job.skills.join(', ')}</p>
          </div>
        ))}
        {/* Fallback message if no jobs are matched */}
        {!loading && matchedJobs.length === 0 && skillsInput.length > 0 && message.startsWith('Found 0') && (
            <p className="no-match">No jobs matched your current skill set. Try different skills!</p>
        )}
      </div>
    </div>
  );
};

export default MatchFinder;