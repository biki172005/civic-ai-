import { GoogleGenAI, Type } from "@google/genai";
import { config } from "../config/index";
import { Logger } from "../logs/index";
import { ComplaintPriority } from "../constants/index";

// Initialize standard @google/genai SDK with AI Studio user-agent telemetry headers
const getGeminiClient = (): GoogleGenAI => {
  const apiKey = config.gemini.apiKey || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    Logger.warn("GeminiClient", "GEMINI_API_KEY is not defined. AI calls will fail.");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "dummy-key-for-build",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

export class AiEngine {
  /**
   * Fast Gemini classification to auto-suggest priority level and category from raw grievance text before submission
   */
  static async suggestCategoryAndPriority(
    text: string
  ): Promise<{
    category: string;
    priority: "Low" | "Medium" | "High" | "Emergency";
    reasoning: string;
    confidence: number;
  }> {
    try {
      const ai = getGeminiClient();
      const prompt = `
        Analyze the following grievance text input and suggest the most appropriate grievance category and priority level.
        Text: "${text}"

        Categories MUST be one of:
        - "Sanitation"
        - "Roads & Infrastructure"
        - "Electricity"
        - "Water Supply & Drainage"
        - "Cyber Crime"
        - "Consumer Dispute"
        - "Noise Pollution"

        Priority MUST be one of:
        - "Low" (Minor inconvenience, cosmetic issue, general query)
        - "Medium" (Standard maintenance issue, moderate public inconvenience)
        - "High" (Hazardous condition, major disruption, safety risk)
        - "Emergency" (Immediate danger to life/property, live wire, gas leak, active crime)

        Return JSON format.
      `;

      Logger.info("AiEngine", `Suggesting category & priority for text: "${text.substring(0, 60)}..."`);

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are CivicAI's instant grievance triage agent. Respond strictly with JSON.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              category: {
                type: Type.STRING,
                description: "One of the designated category names."
              },
              priority: {
                type: Type.STRING,
                description: "One of Low, Medium, High, Emergency."
              },
              reasoning: {
                type: Type.STRING,
                description: "Concise 1-sentence explanation of why this category and priority level were chosen."
              },
              confidence: {
                type: Type.INTEGER,
                description: "Confidence percentage score between 1 and 100."
              }
            },
            required: ["category", "priority", "reasoning", "confidence"]
          }
        }
      });

      const rawText = response.text || "{}";
      const result = JSON.parse(rawText);

      const validCategories = [
        "Sanitation",
        "Roads & Infrastructure",
        "Electricity",
        "Water Supply & Drainage",
        "Cyber Crime",
        "Consumer Dispute",
        "Noise Pollution"
      ];

      let matchedCategory = validCategories.find(c => c.toLowerCase() === (result.category || "").toLowerCase());
      if (!matchedCategory) {
        const catStr = (result.category || "").toLowerCase();
        if (catStr.includes("sanitat") || catStr.includes("garbage") || catStr.includes("trash")) matchedCategory = "Sanitation";
        else if (catStr.includes("road") || catStr.includes("pothole")) matchedCategory = "Roads & Infrastructure";
        else if (catStr.includes("electric") || catStr.includes("power") || catStr.includes("light")) matchedCategory = "Electricity";
        else if (catStr.includes("water") || catStr.includes("drain") || catStr.includes("sewer")) matchedCategory = "Water Supply & Drainage";
        else if (catStr.includes("cyber") || catStr.includes("scam") || catStr.includes("fraud")) matchedCategory = "Cyber Crime";
        else if (catStr.includes("consumer") || catStr.includes("product") || catStr.includes("dispute")) matchedCategory = "Consumer Dispute";
        else if (catStr.includes("noise") || catStr.includes("sound")) matchedCategory = "Noise Pollution";
        else matchedCategory = "Sanitation";
      }

      let matchedPriority: "Low" | "Medium" | "High" | "Emergency" = "Medium";
      const prioStr = (result.priority || "").toUpperCase();
      if (prioStr.includes("LOW")) matchedPriority = "Low";
      else if (prioStr.includes("HIGH")) matchedPriority = "High";
      else if (prioStr.includes("EMERGENCY") || prioStr.includes("CRITICAL")) matchedPriority = "Emergency";
      else if (prioStr.includes("MEDIUM")) matchedPriority = "Medium";

      return {
        category: matchedCategory,
        priority: matchedPriority,
        reasoning: result.reasoning || "Auto-classified based on grievance context.",
        confidence: Number(result.confidence) || 90
      };
    } catch (error) {
      Logger.warn("AiEngine", "Failed to generate Gemini category/priority suggestion. Using local heuristic classifier.", error);
      
      const lower = text.toLowerCase();
      let category = "Sanitation";
      let priority: "Low" | "Medium" | "High" | "Emergency" = "Medium";
      let reasoning = "Categorized based on key terms found in input description.";

      if (lower.includes("wire") || lower.includes("spark") || lower.includes("fire") || lower.includes("gas leak") || lower.includes("shock") || lower.includes("electrocution")) {
        priority = "Emergency";
        reasoning = "High risk parameters or critical safety hazards detected in complaint text.";
      } else if (lower.includes("pothole") || lower.includes("blocking") || lower.includes("overflow") || lower.includes("stolen") || lower.includes("cheated") || lower.includes("scam") || lower.includes("hazard") || lower.includes("flooding")) {
        priority = "High";
        reasoning = "Significant infrastructure defect, health hazard, or active public disruption identified.";
      } else if (lower.includes("clean") || lower.includes("light") || lower.includes("delay") || lower.includes("leak") || lower.includes("garbage") || lower.includes("waste")) {
        priority = "Medium";
        reasoning = "Standard civic amenity maintenance request.";
      } else {
        priority = "Low";
        reasoning = "Minor public inquiry or general maintenance grievance.";
      }

      // Check domain-specific keywords before generic address terms such as "road" or "street"
      if (/\b(scam|upi|otp|cyber|phishing)\b|bank fraud/i.test(lower)) {
        category = "Cyber Crime";
      } else if (/\b(electricity|wire|streetlight|transformer|pole|voltage)\b|street light|power cut/i.test(lower)) {
        category = "Electricity";
      } else if (/\b(water|pipe|valve|drain|sewer|sewage|leak|leakage)\b/i.test(lower)) {
        category = "Water Supply & Drainage";
      } else if (/\b(garbage|waste|trash|sanitation|litter|dump|odor)\b/i.test(lower)) {
        category = "Sanitation";
      } else if (/\b(loudspeaker|noise|decibel|sound|music)\b/i.test(lower)) {
        category = "Noise Pollution";
      } else if (/\b(refund|defective|seller|merchant|warranty|consumer)\b/i.test(lower)) {
        category = "Consumer Dispute";
      } else if (/\b(pothole|asphalt|bridge|footpath|highway|road)\b/i.test(lower)) {
        category = "Roads & Infrastructure";
      }

      return {
        category,
        priority,
        reasoning,
        confidence: 85
      };
    }
  }

  /**
   * Generates a fully classified municipal letter and draft package
   */
  static async analyzeIssue(
    title: string,
    description: string,
    category: string,
    language: "english" | "hindi" = "english"
  ): Promise<{
    officialLetter: string;
    actionPlan: string[];
    timeline: { status: string; description: string }[];
    department: string;
    priority: ComplaintPriority;
    severity: number;
    score: number;
  }> {
    try {
      const ai = getGeminiClient();
      const prompt = `
        Analyze the following citizen complaint and return a structured JSON response.
        Title: "${title}"
        Description: "${description}"
        Category: "${category}"
        Language: "${language}"

        Generate:
        1. An extremely formal, legally compliant public-grievance letter addressed to the appropriate division in ${language}.
        2. A step-by-step resolution action plan (as an array of strings).
        3. A sample progressive timeline of statuses and descriptions showing how this issue is typically resolved (3-4 steps).
        4. Categorize to the exact responsible Department.
        5. Assign a standard Priority ("Low", "Medium", "High", "Emergency").
        6. Determine a Severity rating (number from 1 to 10) and a comprehensive priority index score (0-100).
      `;

      Logger.info("AiEngine", `Generating AI analysis for complaint: "${title}"`);

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are CivicAI's senior public grievance officer and municipal legal expert. Respond strictly in valid JSON.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              officialLetter: {
                type: Type.STRING,
                description: "The full formal letter, using proper headings, formal salutations, beautifully drafted body, and closing markers."
              },
              actionPlan: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Sequential list of practical action items for the citizen and officials."
              },
              timeline: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    status: { type: Type.STRING, description: "Status name (e.g., 'Complaint Registered', 'Officer Appointed', 'Site Inspection', 'Resolution')" },
                    description: { type: Type.STRING, description: "Detailed summary of what occurs in this step." }
                  },
                  required: ["status", "description"]
                }
              },
              department: {
                type: Type.STRING,
                description: "Name of the government division or municipal department responsible."
              },
              priority: {
                type: Type.STRING,
                description: "Priority assigned: Low, Medium, High, or Emergency."
              },
              severity: {
                type: Type.INTEGER,
                description: "Scale from 1 (minor inconvenience) to 10 (critical danger or health emergency)."
              },
              score: {
                type: Type.INTEGER,
                description: "Priority score from 1 to 100 calculated based on severity and category."
              }
            },
            required: ["officialLetter", "actionPlan", "timeline", "department", "priority", "severity", "score"]
          }
        }
      });

      const text = response.text || "{}";
      const result = JSON.parse(text);

      // Map priority string safely to the enum
      let parsedPriority = ComplaintPriority.MEDIUM;
      const rawPriority = String(result.priority).toUpperCase();
      if (rawPriority.includes("LOW")) parsedPriority = ComplaintPriority.LOW;
      else if (rawPriority.includes("HIGH")) parsedPriority = ComplaintPriority.HIGH;
      else if (rawPriority.includes("EMERGENCY") || rawPriority.includes("CRITICAL")) parsedPriority = ComplaintPriority.EMERGENCY;

      return {
        officialLetter: result.officialLetter || "",
        actionPlan: result.actionPlan || [],
        timeline: result.timeline || [],
        department: result.department || "Municipal Grievance Cell",
        priority: parsedPriority,
        severity: Number(result.severity) || 5,
        score: Number(result.score) || 50
      };
    } catch (error) {
      Logger.error("AiEngine", "Failed to generate AI analysis for issue", error);
      
      // Standalone backup generator so the app stays functional if key/limits fail
      return {
        officialLetter: `To,\nThe Commissioner,\nMunicipal Grievance Cell\n\nSubject: Formal Complaint regarding ${title}\n\nRespected Sir/Madam,\n\nI am writing to formally log a grievance regarding "${title}". ${description}.\n\nThis issue falls under ${category} and is causing substantial inconvenience. I kindly request urgent inspection and redressal.\n\nSincerely,\nCitizen of CivicAI`,
        actionPlan: [
          "Submit formal letter to District Grievance Officer",
          "Conduct site verification with Department Inspector",
          "Initiate restoration and resolve within standard public service deadlines"
        ],
        timeline: [
          { status: "Complaint Registered", description: "Complaint received by the Municipal portal and unique reference number allocated." },
          { status: "Assigned to Department", description: "Routed automatically to the relevant field inspection team." },
          { status: "Redressal Ongoing", description: "Corrective physical repairs or inspections scheduled." }
        ],
        department: "General Municipal Administration Division",
        priority: ComplaintPriority.MEDIUM,
        severity: 5,
        score: 55
      };
    }
  }

  /**
   * AI Chat Advisor for Civic & Legal Q&A
   */
  static async chatAdvisor(
    history: { role: "user" | "model"; text: string }[],
    newMessage: string,
    userName?: string
  ): Promise<string> {
    const nameToUse = userName || "Shivam";
    try {
      const ai = getGeminiClient();
      
      const systemInstruction = `
You are CivicAI's citizen legal assistant and public policy counselor.
Your role is to help citizens understand and navigate their civic rights, resolve municipal issues, and handle corporate consumer disputes.

The current logged-in citizen you are chatting with is: ${nameToUse}.

Guidelines:
1. **Understand Civic Issues**: Analyze complaints about roads, water, sanitation, electricity, consumer rights, legal matters, RTI, theft, cyber crime, or administrative delays.
2. **Be Conversational & Helpful**: If the user says "hello" or greets you, greet them warmly by name (e.g., "Hello ${nameToUse}! I'm CivicAI. I can help you identify the correct government department, generate professional complaints, explain citizen rights, locate nearby public offices, and provide legal guidance. How can I assist you today?"). Offer clear, direct guidance on what you can do.
3. **Ask Follow-up Questions**: Always end with helpful, relevant follow-up questions to understand their specific context or guide them to next steps.
4. **Explain Reasoning & Provide Legal Guidance**: State the applicable laws/rules (e.g., Municipal Solid Waste Rules 2016, Consumer Protection Act 2019, Electricity Act 2003, RTI Act 2005). Explain the citizen's rights and recommended municipal department or corporate office.
5. **Generate Complaints**: Offer to draft professional complaints (bilingual English/Hindi) if they need one, and outline step-by-step procedures to submit or escalate them.
6. **Formatting**: Always structure your answers with elegant, readable markdown. Use bold highlights, clear bullet points, proper tables/lists, and headings. Keep answers professional and empathetic.
7. **Context Memory**: Rely on the conversation history to maintain context. Treat the discussion as a continuous stream of support.
`;

      const contents = history.map((h) => ({
        role: h.role === "user" ? "user" : "model",
        parts: [{ text: h.text }]
      }));
      contents.push({ role: "user", parts: [{ text: newMessage }] });

      Logger.info("AiEngine", `Calling Gemini chatAdvisor for user: "${nameToUse}"`);
      Logger.info("AiEngine", `Incoming Message: "${newMessage}"`);
      Logger.info("AiEngine", `Gemini contents payload count: ${contents.length}`);
      Logger.info("AiEngine", `Gemini payload contents: ${JSON.stringify(contents, null, 2)}`);

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });

      const reply = response.text || "I apologize, but I could not formulate a response at the moment.";
      Logger.info("AiEngine", `Raw Gemini chatAdvisor response text: ${reply}`);
      return reply;
    } catch (error) {
      Logger.warn("AiEngine", "Gemini Chat Advisor query failed. Engaging high-fidelity local advisor fallback system.", error);
      
      const msg = newMessage.toLowerCase();

      if (msg.includes("sanitation") || msg.includes("garbage") || msg.includes("waste") || msg.includes("कचरा") || msg.includes("सफाई") || msg.includes("clean")) {
        return `### 🧹 Sanitation & Waste Management Advisory

**Applicable Bylaws:** Municipal Solid Waste Management Rules, 2016.
**Standard Service Level (SLA):** 24–48 Hours for garbage clearing.

**Action Steps:**
1. **Document Evidence:** Take clear photographs of the garbage accumulation with landmark context.
2. **File Public Grievance:** File a complaint under the **Sanitation & Public Health** category in CivicAI to auto-generate your official letter.
3. **Primary Authority:** Contact the Sanitary Inspector of your local Ward Office.
4. **Escalation Path:** If unresolved in 48 hours, escalate to the Chief Sanitary Officer or Ward Commissioner.

*Tip: Including a landmark nearby and a precise timestamp dramatically improves response time.*`;
      }

      if (msg.includes("road") || msg.includes("pothole") || msg.includes("infrastructure") || msg.includes("street") || msg.includes("सड़क") || msg.includes("गड्ढा") || msg.includes("तार")) {
        return `### 🛣️ Roads & Infrastructure Advisory

**Applicable Bylaws:** Central/State Public Works Department (PWD) Maintenance Code.
**Standard Service Level (SLA):** 7–15 Days for minor pothole patching; 30 Days for road re-laying.

**Action Steps:**
1. **Safety First:** If a pothole poses immediate danger to traffic, list it as **High** or **Emergency** priority.
2. **File Complaint:** Use CivicAI's **Roads & Infrastructure** category to draft a formal grievance.
3. **Primary Authority:** Executive Engineer (PWD) or Municipal Assistant Engineer (Roads division).
4. **Escalation Path:** If neglected, file an appeal under the **Right to Service (RTS) Act** directly to the Superintending Engineer.`;
      }

      if (msg.includes("water") || msg.includes("drain") || msg.includes("sew") || msg.includes("leak") || msg.includes("पानी") || msg.includes("सीवर") || msg.includes("नल")) {
        return `### 🚰 Water Supply & Drainage Advisory

**Applicable Bylaws:** Water Supply and Sewerage Disposal Act / State Water Board Rules.
**Standard Service Level (SLA):** 24 Hours for water pipe leaks; 3–5 Days for sewage blockage resolution.

**Action Steps:**
1. **Track Duration:** Note when the water shortage or sewer backup began.
2. **File Complaint:** Choose the **Water Supply** category in CivicAI to create your bilingual notification letter.
3. **Primary Authority:** Assistant Engineer, Jal Board / Municipal Water Works Department.
4. **Escalation Path:** Escalate to the Executive Engineer (Water supply division) or lodge a direct complaint via State Public Grievance Portals (such as PGPORTAL).`;
      }

      if (msg.includes("electr") || msg.includes("power") || msg.includes("light") || msg.includes("blackout") || msg.includes("meter") || msg.includes("बिजली") || msg.includes("पावर")) {
        return `### ⚡ Electricity & Power Supply Advisory

**Applicable Bylaws:** Electricity Act, 2003 & Supply Code Regulations.
**Standard Service Level (SLA):** 4 Hours for fuse blown/local outages; 24 Hours for transformer repair.

**Action Steps:**
1. **Locate Identifiers:** Check your Customer Account (CA) Number or Meter ID on your latest electricity bill.
2. **File Complaint:** Log under the **Electricity & Power** category in CivicAI.
3. **Primary Authority:** Assistant Engineer / Sub-Divisional Officer (SDO) of the local Power Distribution licensee (Discom).
4. **Escalation Path:** If unresolved or in cases of voltage fluctuation, approach the Consumer Grievance Redressal Forum (CGRF) of your power utility.`;
      }

      if (msg.includes("consumer") || msg.includes("private") || msg.includes("bill") || msg.includes("refund") || msg.includes("shop") || msg.includes("brand") || msg.includes("ग्राहक") || msg.includes("दुकान")) {
        return `### 🛒 Consumer Rights & Private Dispute Advisory

**Applicable Bylaws:** Consumer Protection Act, 2019.
**Standard Service Level (SLA):** Private companies typically resolve tickets within 3–7 business days.

**Action Steps:**
1. **Store Proof of Purchase:** Keep your tax invoice, warranty card, receipt, or email communication ready.
2. **File Complaint:** Use the **Consumer Disputes** category. CivicAI will auto-detect this as a private commercial issue and generate a tailored Customer Support letter.
3. **Primary Authority:** Corporate Nodal Officer or customer grievance helpdesk of the company.
4. **Escalation Path:** If the company ignores your request, file an official grievance on the **National Consumer Helpline (NCH)** by calling **1915** or visiting the online portal.`;
      }

      if (msg.includes("how to file") || msg.includes("draft") || msg.includes("write") || msg.includes("complaint") || msg.includes("लिखें") || msg.includes("शिकायत") || msg.includes("पत्र")) {
        return `### 📝 Public Grievance Filing Advisor

CivicAI makes filing a public complaint extremely simple:
1. **Identify the Issue:** Choose the relevant category (e.g., Sanitation, Roads, Water) on your Dashboard.
2. **Provide Description:** Write a brief summary of the issue (location, duration, severity).
3. **Generate Grievance:** Click **Analyze with AI** to create a highly professional bilingual (English & Hindi) letter conforming to municipal regulations.
4. **Download & Dispatch:** Use the draft in the Dashboard to send to the local municipal office, or copy and submit it on your state's online portal (e.g., PGPORTAL, Samadhan).`;
      }

      if (msg.includes("escalat") || msg.includes("delay") || msg.includes("authority") || msg.includes("officer") || msg.includes("अपील")) {
        return `### 🚀 Escalation & Delayed Response Advisor

If a department fails to respond to your registered public grievance within the Standard SLA:

**Escalation Protocol:**
1. **First Appeal (Day 7–15):** Submit a follow-up letter referencing the original Complaint ID directly to the Assistant/Joint Commissioner of your municipal ward.
2. **Second Appeal (Day 15–30):** Present your grievance to the Municipal Commissioner or District Magistrate (DM) during their weekly public grievance hearing (Jan Sunwai).
3. **Right to Information (RTI):** File an RTI request asking for the "Daily Progress Report" on your complaint reference number. This legally forces accountability within 30 days.
4. **State Grievance Portals:** Escalate directly to your Chief Minister's Grievance Cell or the central PGPORTAL.`;
      }

      // Default rich response
      return `### 👋 Welcome to CivicAI Decision Support & Advisor

I'm CivicAI's senior public policy and legal advisory agent. I'm currently operating in **High-Fidelity Offline Mode** to ensure instant, uninterrupted support.

**I can assist you with comprehensive advisory guides on:**
* 🧹 **Sanitation & Garbage Management** (SWM Rules, 2016)
* 🛣️ **Roads & Pothole Repair** (PWD Standards & maintenance)
* 🚰 **Water Shortage & Drainage Blockages** (Water Board bylaws)
* ⚡ **Electricity Fluctuations & Power Outages** (Electricity Act, 2003)
* 🛒 **Consumer Disputes with Private Companies** (Consumer Protection Act, 2019)
* 🚀 **How to escalate delayed complaints** (RTI Act & Right to Service)

*Ask me about any of these areas, or describe a civic problem to get immediate regulatory guidelines, responsible departments, and actionable step-by-step resolution plans!*`;
    }
  }
}
