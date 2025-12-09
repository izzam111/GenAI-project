const request = require('supertest');
const app = require('../backend/server'); 

// We mock the Ollama client so tests run fast without waiting for the actual AI model.
jest.mock('ollama', () => ({
  Ollama: jest.fn().mockImplementation(() => ({
    generate: jest.fn().mockResolvedValue({
      response: JSON.stringify({
        summary: "Mock Summary: The problem is a software bug that allows unauthorized access.",
        cause: "Mock Cause: Developer neglected to validate the input data.",
        solution: "Mock Solution: Implement input validation on the server-side.",
        prevention: "Mock Prevention: Enforce mandatory code review process."
      }),
    }),
  })),
}));


describe('API Security Dashboard Tests', () => {

  // Test Case 1: Successful AI Analysis (using the mocked data)
  it('should return a 200 and a mocked AI analysis object for a valid vulnerability', async () => {
    const vulnerability = "Cross-Site Scripting (XSS) in user comments.";
    
    const response = await request(app)
      .post('/api/analyze') 
      .send({ vulnerability: vulnerability }) 
      .expect('Content-Type', /json/) 
      .expect(200); 

    // Check the structure and content of the response body
    expect(response.body).toHaveProperty('summary');
    expect(response.body).toHaveProperty('cause');
    expect(response.body).toHaveProperty('solution');
    expect(response.body).toHaveProperty('prevention');
    expect(response.body.summary).toContain('Mock Summary');
  });

  // Test Case 2: Missing Vulnerability Data (Error Handling)
  it('should return a 400 status code when vulnerability data is missing', async () => {
    const response = await request(app)
      .post('/api/analyze')
      .send({}) 
      .expect('Content-Type', /json/)
      .expect(400); 

    expect(response.body).toHaveProperty('error', 'Missing vulnerability data.');
  });
  
  // Close the server instance after all tests
  afterAll(async () => {
    await app.close(); 
  });

});