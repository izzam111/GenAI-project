const express = require('express');
const cors = require('cors');
const { Ollama } = require('ollama');

// Initialize Ollama client (uses default http://localhost:11434)
const ollama = new Ollama(); 
const app = express();
const port = 3000;
const modelName = 'llama3.1:8b'; // <--- VERIFY THIS MODEL IS DOWNLOADED VIA 'ollama list'

// Middleware
app.use(cors()); 
app.use(express.json()); 

// Endpoint to serve the frontend files
app.use(express.static('../frontend'));

// AI Analysis Endpoint
app.post('/api/analyze', async (req, res) => {
    const { vulnerability } = req.body;

    if (!vulnerability) {
        return res.status(400).json({ error: 'Missing vulnerability data.' });
    }

    // --- UPDATED, DETAILED PROMPT FOR THE AI ---
    // In backend/server.js, inside app.post('/api/analyze', ...):
    const prompt = `You are a world-class cybersecurity expert. Analyze the following security issue: "${vulnerability}". You must only respond to security issues only no other responses. Provide a deep analysis covering all stages. You MUST respond with a single, valid JSON object where all values are plain strings, in the exact structure below. DO NOT use nested objects or arrays for the values.

    {
      "summary": "A concise explanation of the problem (What the Problem Is).",
      "cause": "The primary root cause(s) of this vulnerability (Why It Comes).",
      "solution": "Specific, immediate steps to solve the current problem and patch the vulnerability. Ensure this is one continuous string.",
      "prevention": "Long-term policy or architectural changes to prevent this type of issue from happening again. Ensure this is one continuous string."
    }`;
    // --- END UPDATED PROMPT ---

    try {
        const response = await ollama.generate({
            model: modelName,
            prompt: prompt,
            format: 'json' 
        });

        const jsonResponse = JSON.parse(response.response.trim());
        res.json(jsonResponse);

    } catch (error) {
        console.error('Ollama Error:', error);
        res.status(500).json({ error: 'Failed to get AI analysis. Is the Ollama app running and is the model downloaded?' });
    }
});

// Start the server and export the app instance for testing
const server = app.listen(port, () => {
    console.log(`✅ Backend server running at http://localhost:${port}`);
    console.log(`Model in use: ${modelName}`);
});

// Export the server instance for testing
module.exports = server;