// backend/server.js - CLEAN, CORRECT VERSION

const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config(); 

const app = express();
const PORT = process.env.PORT || 5000;

// =================================================================
// 1. MIDDLEWARE SETUP
// =================================================================

app.use(cors({ origin: 'http://localhost:5173' })); 
app.use(express.json()); // Essential for reading req.body in POST requests

// Status route for the base URL (only one definition needed)
app.get('/', (req, res) => {
    res.json({ 
        status: 'online', 
        message: 'Job Match API Backend is live. Use /api/jobs or /api/match.',
    });
});

// =================================================================
// 2. DATABASE CONNECTION POOL
// =================================================================

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

// Test Database Connection on startup
pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('❌ Database Connection Error: Check .env file', err.stack);
    } else {
        console.log('✅ PostgreSQL connected successfully!');
    }
});

// =================================================================
// 3. API ROUTES (Endpoints)
// =================================================================

// GET /api/jobs: Fetches all available jobs
// backend/server.js (Corrected Section 3)

// GET /api/jobs: Fetches all available jobs
// ❌ Error: The path should be /api/jobs, not /api/v1/match
app.get('/api/jobs', async (req, res) => { // <-- CORRECTED PATH HERE
    try {
        const result = await pool.query('SELECT job_id, title, company, location, skills FROM jobs');
        res.json(result.rows); 
    } catch (err) {
        console.error('Error fetching jobs:', err.message);
        res.status(500).json({ error: 'Server failed to fetch jobs' });
    }
});
// POST /api/match: Core job matching logic
app.post('/api/match', async (req, res) => { 
    // Expects JSON body: { "candidate_skills": ["React", "PostgreSQL"] }
    const { candidate_skills } = req.body; 

    if (!candidate_skills || !Array.isArray(candidate_skills) || candidate_skills.length === 0) {
        return res.status(400).json({ error: 'A list of candidate_skills is required for matching.' });
    }

    const query = `
        SELECT job_id, title, company, skills, location 
        FROM jobs 
        WHERE skills && $1
    `;

    try {
        const result = await pool.query(query, [candidate_skills]);
        res.json(result.rows);
    } catch (err) {
        console.error('Error during job match query:', err.message);
        res.status(500).json({ error: 'Failed to perform job matching.' });
    }
});

// =================================================================
// 4. START THE SERVER
// =================================================================
// backend/server.js (Add this at the bottom)

// ... (Your app.post('/api/match') block ends here)

// ⛔️ TEMPORARY CATCH-ALL ROUTE (MUST BE THE LAST THING)
app.use((req, res) => {
    console.log('-------------------------------------------');
    console.log(`❌ 404 CATCH: Path: ${req.url}, Method: ${req.method}`);
    console.log('-------------------------------------------');
    res.status(404).send('404 Not Found by Catch-All');
});

// =================================================================
// 4. START THE SERVER
// ...
app.listen(PORT, () => {
    console.log(`🚀 Server started on http://localhost:${PORT}`);
});

// backend/server.js (Add this at the bottom)

// ... (Your app.post('/api/match') block ends here)

