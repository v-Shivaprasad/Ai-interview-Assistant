import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || 'demo-key';
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

export const extractResumeInfo = async (file) => {
  try {

    const fulltext = await extract(file);
    const prompt = `
      You are an AI recruiter. Analyze this PDF resume (base64 encoded) and extract:
      - Full name
      - Email
      - Phone number
      - Skills with proficiency score (0-100) for each skill
      - Projects with title, description, and technologies used

      Respond ONLY in JSON format like this:
      {
        "name": "John Doe",
        "email": "john@example.com",
        "phone": "+1234567890",
        "skills": {
          "UI & UX": 80,
          "Backend Development": 70,
          "API Management": 60,
          "DevOps": 50
        },
        "projects": [
          {
            "title": "E-commerce Web App",
            "description": "Built a full-stack e-commerce platform with React and Node.js",
            "technologies": ["React", "Node.js", "MongoDB"]
          }
        ]
      }

      Resume: ${fulltext}
    `;
    if(fulltext==""){
    return {
      name: '',
      email: '',
      phone: '',
      skills: {},
      projects: []
    };
    }
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    try {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON found in response");
    return JSON.parse(match[0]);

    } catch (err) {
      console.error('Failed to parse Gemini JSON:', err, text);
      return {
        name: '',
        email: '',
        phone: '',
        skills: {},
        projects: []
      };
    }

  } catch (error) {
    console.error('Error sending PDF to Gemini:', error);
    return {
      name: '',
      email: '',
      phone: '',
      skills: {},
      projects: []
    };
  }
};


// export const extractResumeInfo = (file)=>{
//   return {
//         "name": "John Snow",
//         "email": "jaibabu@example.com",
//         "phone": "+1234567890",
//         "skills": {
//           "UI & UX": 80,
//           "Backend Development": 70,
//           "API Management": 60,
//           "DevOps": 50
//         },
//         "projects": [
//           {
//             "title": "E-commerce Web App",
//             "description": "Built a full-stack e-commerce platform with React and Node.js",
//             "technologies": ["React", "Node.js", "MongoDB"]
//           }
//         ]
//       }
// }
export const extract = async (file) => {
  try {
    // Step 1: prepare form data
    const formData = new FormData();
    formData.append("file", file);

    // Step 2: send POST request to Streamlit server
    const response = await fetch("https://shhhhhsmaaauto.onrender.com/upload", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Failed to extract PDF text from server");
    }

    // Step 3: parse JSON response
    const data = await response.json();
    console.log(data)
    if (data.text == ""){
      console.log("null");
      return;
    }
    // Step 4: return full text
    return data.text || "";

  } catch (err) {
    console.error("Error extracting PDF text:", err);
    return "";
  }
};
