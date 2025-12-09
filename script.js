const vulnerabilities = [
    "Unsecured S3 Bucket containing customer data.",
    "Cross-Site Scripting (XSS) vulnerability on the login page.",
    "SQL Injection risk in the user profile update function.",
    "Outdated version of OpenSSL with a known critical vulnerability."
];

document.addEventListener('DOMContentLoaded', () => {
    const listContainer = document.getElementById('vulnerabilities-list');
    const analyzeButton = document.getElementById('analyzeButton');
    const userInput = document.getElementById('userInput');
    
    // 1. Populate the preset list
    vulnerabilities.forEach(vuln => {
        const div = document.createElement('div');
        div.textContent = vuln;
        div.classList.add('vulnerability-item');
        div.addEventListener('click', () => getAnalysis(vuln));
        listContainer.appendChild(div);
    });

    // 2. Add event listener for the new user input button
    analyzeButton.addEventListener('click', () => {
        const issue = userInput.value.trim();
        if (issue) {
            getAnalysis(issue);
        } else {
            alert("Please enter a security issue to analyze.");
        }
    });
});

async function getAnalysis(vulnerability) {
    const card = document.getElementById('analysis-card');
    const titleSpan = document.getElementById('vuln-title');
    const loadingStatus = document.getElementById('loading-status');
    
    // Spans for the 4 analysis fields
    const summarySpan = document.getElementById('ai-summary');
    const causeSpan = document.getElementById('ai-cause');
    const solutionSpan = document.getElementById('ai-solution');
    const preventionSpan = document.getElementById('ai-prevention');
    
    // 1. Show loading state and update title
    card.classList.remove('hidden');
    summarySpan.textContent = '...';
    causeSpan.textContent = '...';
    solutionSpan.textContent = '...';
    preventionSpan.textContent = '...';
    titleSpan.textContent = vulnerability;
    loadingStatus.classList.remove('hidden');

    try {
        const response = await fetch('http://localhost:3000/api/analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ vulnerability: vulnerability }),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        // 2. Update card with NEW AI data fields
        summarySpan.textContent = data.summary || "N/A - AI did not provide a summary.";
        causeSpan.textContent = data.cause || "N/A - AI did not provide a cause.";
        solutionSpan.textContent = data.solution || "N/A - AI did not provide a solution.";
        preventionSpan.textContent = data.prevention || "N/A - AI did not provide prevention steps.";

    } catch (error) {
        console.error('Fetch/Ollama Error:', error);
        summarySpan.textContent = 'ERROR: Could not connect to the AI service (Is the backend server and Ollama running?).';
        causeSpan.textContent = 'Check your terminal console for specific connection errors.';
        solutionSpan.textContent = 'N/A';
        preventionSpan.textContent = 'N/A';
    } finally {
        // 3. Hide loading status
        loadingStatus.classList.add('hidden');
    }
}
