/**
 * Service for parsing resumes and calculating ATS scores
 * In a production environment, this would connect to a real resume parsing API
 */

const resumeParsingService = {
  /**
   * Parse a resume file and calculate ATS score
   * @param {File} resumeFile - The resume file to parse
   * @param {string} targetPosition - Optional position to evaluate against
   * @returns {Promise<Object>} - Resume parsing results with ATS score
   */
  parseResume: async (resumeFile, targetPosition) => {
    if (!resumeFile) {
      throw new Error('No resume file provided');
    }

    // In a real application, this would send the file to a resume parsing API
    // For this demo, we'll simulate the parsing process with a delay
    
    // Simulate API processing time
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Generate a somewhat random score but ensure it's reasonable
    const score = Math.floor(Math.random() * 35) + 60; // Scores between 60-95
    
    // Mock data - in a real app, this would come from the resume parsing API
    const mockParsingResult = {
      score: score,
      skills: [
        "JavaScript", "React", "Node.js", "TypeScript", "Git", 
        "RESTful APIs", "HTML/CSS", "SQL", "MongoDB"
      ],
      experience: [
        "Frontend Developer at Tech Solutions Inc. (2022-Present)",
        "Web Developer Intern at Digital Crafts (2021-2022)"
      ],
      education: [
        "Bachelor of Science in Computer Science, University of Technology (2021)"
      ],
      feedback: generateFeedback(score, targetPosition)
    };
    
    return mockParsingResult;
  }
};

/**
 * Generate feedback based on ATS score
 * @param {number} score - ATS score (0-100)
 * @param {string} position - Target position
 * @returns {string} - Feedback message
 */
function generateFeedback(score, position) {
  let feedback = [];
  
  if (score > 85) {
    feedback.push("Strong match for the position.");
    feedback.push("Excellent technical skill alignment.");
    feedback.push("Resume is well-formatted for ATS systems.");
  } else if (score > 70) {
    feedback.push("Good match for the position.");
    feedback.push("Has most of the required skills.");
    feedback.push("Resume format is generally ATS-friendly.");
  } else {
    feedback.push("Partial match for the position.");
    feedback.push("Some skills present but missing key requirements.");
    feedback.push("Resume may need formatting improvements for better ATS compatibility.");
  }
  
  if (position) {
    feedback.push(`Resume evaluated for: ${position} position.`);
  }
  
  return feedback.join(" ");
}

export default resumeParsingService;