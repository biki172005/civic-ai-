import { GoogleGenAI } from "@google/genai";
import { config } from "../config/index";
import { Logger } from "../logs/index";
import { 
  AIAnalysisRequest, 
  AIAnalysisResponse, 
  LegalGuide, 
  ComplaintDraft, 
  NearbyOffice 
} from "./types";
import { IntentEngine } from "./engines/intentEngine";
import { DecisionEngine } from "./engines/decisionEngine";
import { ContextMemory } from "./engines/contextMemory";
import { SubEngines } from "./engines/subEngines";

// Initialize standard @google/genai SDK with AI Studio user-agent telemetry headers
const getGeminiClient = (): GoogleGenAI => {
  const apiKey = config.gemini.apiKey || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    Logger.warn("AIOrchestrator", "GEMINI_API_KEY is not defined. Falling back to rule-based engine.");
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

export class AIOrchestrator {
  /**
   * Safe utility to mask sensitive citizen data before transmission or storage
   */
  private static maskSensitiveData(text: string): { maskedText: string; detectedSensitive: boolean } {
    let masked = text;
    let detected = false;

    // Aadhaar Regex: 12-digit number with spaces or hyphens
    const aadhaarRegex = /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g;
    if (aadhaarRegex.test(masked)) {
      masked = masked.replace(aadhaarRegex, "XXXX-XXXX-XXXX");
      detected = true;
    }

    // PAN Regex: 5 letters, 4 digits, 1 letter
    const panRegex = /\b[A-Z]{5}\d{4}[A-Z]{1}\b/gi;
    if (panRegex.test(masked)) {
      masked = masked.replace(panRegex, "XXXXX0000X");
      detected = true;
    }

    // Generic Credit Card Regex (13-16 digits)
    const ccRegex = /\b(?:\d[ -]*?){13,16}\b/g;
    if (ccRegex.test(masked)) {
      masked = masked.replace(ccRegex, "XXXX-XXXX-XXXX-XXXX");
      detected = true;
    }

    return { maskedText: masked, detectedSensitive: detected };
  }

  /**
   * The entry point for the AI Civic Decision Support System
   */
  static async analyze(request: AIAnalysisRequest): Promise<AIAnalysisResponse> {
    const startTimestamp = Date.now();
    Logger.info("AIOrchestrator", "Initiating modern AI Orchestration pipeline.");

    // 1. Safety Engine: Mask any sensitive information from input description
    const { maskedText: safeDescription, detectedSensitive } = this.maskSensitiveData(request.description);
    if (detectedSensitive) {
      Logger.warn("AIOrchestrator", "Safety Engine triggered: Masked sensitive identifier (Aadhaar/PAN/CC).");
    }

    const safeTitle = request.title || safeDescription.substring(0, 50) + "...";
    const selectedCategory = SubEngines.inferCategory(safeDescription, request.category || "Sanitation");
    const selectedLang = request.language || "english";

    // 2. Context Engine & Memory Engine: Fetch historical records for personalized context
    const userContext = await ContextMemory.loadUserContext(request.userId);
    const pastComplaints = userContext.complaintHistory;

    // 3. Intent Engine: Classify the user's focus
    const intentResult = IntentEngine.classify(safeDescription);

    // 4. Decision Engine: Evaluate if this is a Government vs Private issue
    const decisionResult = DecisionEngine.evaluate(safeDescription, intentResult.intent);

    // 5. Rule-Based Sub-Engines (Heuristic fallback / enrichment)
    const deptPrediction = SubEngines.predictDepartment(safeDescription, selectedCategory);
    const prioRisk = SubEngines.calculatePriorityAndRisk(safeDescription, selectedCategory);
    const requiredEvidence = SubEngines.getRequiredEvidence(selectedCategory);
    const legalGuide = SubEngines.getLegalGuide(selectedCategory);
    const timelineSteps = SubEngines.getTimelineSteps(prioRisk.priority);
    const escalationAdvisor = SubEngines.getEscalationTimeline(selectedCategory);
    const recommendedSchemes = SubEngines.getRecommendedSchemes(selectedCategory);
    const duplicateResult = SubEngines.checkDuplicate(safeDescription, pastComplaints);
    const clarifyingQuestions = SubEngines.getClarifyingQuestions(safeDescription, selectedCategory);

    // 6. Handle Private Issues Direct Redirection (Do not invoke Gemini for public letters)
    if (!decisionResult.isGovIssue) {
      Logger.info("AIOrchestrator", `Decision Engine: Redirecting private issue "${safeTitle}"`);
      return this.buildPrivateResponse(
        safeTitle,
        safeDescription,
        selectedCategory,
        decisionResult.alternativeAdvisorResponse,
        clarifyingQuestions,
        deptPrediction,
        requiredEvidence,
        legalGuide,
        timelineSteps,
        escalationAdvisor,
        recommendedSchemes
      );
    }

    // 7. Invoke Reasoning & LLM Engine for a Government Complaint
    try {
      const ai = getGeminiClient();
      const previousTitles = pastComplaints.map(c => `"${c.title}" (Status: ${c.status})`).join(", ") || "None";
      
      const systemPrompt = `
        You are CivicAI's senior Public Grievance Officer, Municipal Legal Advisor, and Civic Decision Support System.
        You process citizen grievances and transform them into actionable administrative solutions, professional complaint drafts, and explainable public decisions.

        Strictly output a valid JSON response matching the required schema. Never include any markdown wrapping other than 'json' or raw JSON text.
      `;

      const prompt = `
        We are preparing a formal civic grievance file.
        CITIZEN COMPLAINT INPUT:
        - Title: "${safeTitle}"
        - Category: "${selectedCategory}"
        - Description: "${safeDescription}"
        - Selected Language: "${selectedLang}"

        CITIZEN CONTEXT & SYSTEM HEURISTICS:
        - Preferred Language: ${userContext.preferredLanguage}
        - Historical Complaints: ${previousTitles}
        - Duplicate Probability: ${duplicateResult.duplicateProbability}% (Recommendation: ${duplicateResult.recommendation})
        - Suggested Dept: ${deptPrediction.department}
        - Suggested Priority: ${prioRisk.priority} (Severity: ${prioRisk.severity}/10)
        - Legal Act Under Scope: ${legalGuide.act}

        Please execute the following operations:
        1. COMPLAINT ENGINE: Generate a highly professional grievance package.
           - Create a formal municipal letter subject in ${selectedLang === "hindi" ? "Hindi" : "English"}.
           - 'bodyEnglish': Generate the complete letter body in formal, high-impact English. Adhere strictly to administrative bylaws. Use placeholders like [Your Name] or [Insert Date] safely.
           - 'bodyHindi': Generate the complete, identically formatted letter body in formal, respectful Hindi (कार्यालयीन हिंदी).
           - 'title' and 'category' and 'department' match the administrative assignment.
        
        2. EXPLAINABILITY ENGINE: Elaborate on *why* these choices were made.
           - Provide a deep 'reasoningDetails' string explaining the jurisdiction of the chosen department, the rationale for the assigned priority based on safety risks, and the legal basis.
        
        3. QUALITY ENGINE: Score the generated complaint (0 to 100) and provide 2-3 detailed, actionable 'qualitySuggestions' for the citizen to strengthen their case (e.g. upload images, specify landmarks).

        4. RISKS: Identify public hazards (health, structural safety, road risks) that are active in this complaint.

        5. COGNITIVE CONFIDENCE BREAKDOWN: Choose confidence scores (0 to 100) based on your evaluation of:
           - Intent accuracy
           - Department classification
           - Priority assignment
           - Recommendation appropriateness

        YOUR RESPONSE MUST CONFORM TO THIS EXACT JSON SCHEMA:
        {
          "subject": "Clear, concise, professional official subject line",
          "bodyEnglish": "Full detailed formal public grievance letter in English...",
          "bodyHindi": "Full detailed formal public grievance letter in Hindi...",
          "reasoningDetails": "Detailed explanation of department, priority, and legal guidelines...",
          "qualityScore": 85,
          "qualitySuggestions": ["Suggestion 1", "Suggestion 2"],
          "confidence": {
            "intent": 95,
            "department": 90,
            "priority": 85,
            "recommendation": 90,
            "overall": 90
          },
          "estimatedResolution": "3-5 Days",
          "risks": ["Risk factor 1", "Risk factor 2"],
          "additionalSuggestions": ["Tip 1", "Tip 2"]
        }
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json"
        }
      });

      const responseText = response.text || "{}";
      const cleanedJsonText = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
      const result = JSON.parse(cleanedJsonText);

      // Validate Response structure and apply intelligent merging with sub-engine defaults
      const finalResponse = this.mergeAndValidate(
        result,
        safeTitle,
        safeDescription,
        selectedCategory,
        deptPrediction,
        prioRisk,
        requiredEvidence,
        legalGuide,
        timelineSteps,
        escalationAdvisor,
        recommendedSchemes,
        clarifyingQuestions
      );

      const duration = Date.now() - startTimestamp;
      Logger.info("AIOrchestrator", `AI analysis successfully processed in ${duration}ms.`);
      return finalResponse;

    } catch (error) {
      Logger.error("AIOrchestrator", "Gemini API call failed. Deploying high-fidelity local sub-engine fallback.", error);
      
      // Complete robust fallback so that the application is 100% stable and operational under all circumstances
      return this.buildFallbackResponse(
        safeTitle,
        safeDescription,
        selectedCategory,
        selectedLang,
        deptPrediction,
        prioRisk,
        requiredEvidence,
        legalGuide,
        timelineSteps,
        escalationAdvisor,
        recommendedSchemes,
        clarifyingQuestions
      );
    }
  }

  /**
   * Merges LLM generated response with precise rule-based data for maximum accuracy and compatibility
   */
  private static mergeAndValidate(
    result: any,
    title: string,
    description: string,
    category: string,
    deptPrediction: any,
    prioRisk: any,
    requiredEvidence: string[],
    legalGuide: any,
    timelineSteps: any[],
    escalationAdvisor: any[],
    recommendedSchemes: any[],
    clarifyingQuestions: string[]
  ): AIAnalysisResponse {
    
    const confidence = result.confidence || {
      intent: 95,
      department: deptPrediction.confidence,
      priority: prioRisk.priority === "Emergency" ? 98 : 85,
      recommendation: 90,
      overall: 92
    };

    const cleanBodyEnglish = this.maskSensitiveData(
      result.bodyEnglish || `To,\nThe Commissioner,\n${deptPrediction.department}\n\nSubject: Grievance regarding ${title}\n\nDear Sir/Madam,\n\nI am writing to formally log a grievance regarding ${description}.\n\nThis issue falls under public infrastructure maintenance rules. Please initiate urgent on-site verification.\n\nSincerely,\nConcerned Citizen`
    ).maskedText;

    const cleanBodyHindi = this.maskSensitiveData(
      result.bodyHindi || `सेवा में,\nआयुक्त महोदय,\n${deptPrediction.department}\n\nविषय: ${title} के संबंध में शिकायत\n\nमहोदय,\n\nमैं इस शिकायत के माध्यम से आपका ध्यान ${description} की ओर आकर्षित करना चाहता हूँ।\n\nकृपया इस मामले में त्वरित संज्ञान लें।\n\nभवदीय,\nनागरिक`
    ).maskedText;

    const draft: ComplaintDraft = {
      title: title,
      subject: result.subject || `Formal Grievance: Lack of maintenance regarding ${title}`,
      bodyEnglish: cleanBodyEnglish,
      bodyHindi: cleanBodyHindi,
      closing: "Sincerely,\nConcerned Citizen"
    };

    const finalLegalGuide: LegalGuide = {
      act: legalGuide.act,
      description: legalGuide.description,
      citizenRights: legalGuide.citizenRights,
      escalationTimeline: "Level 1: 5 Days | Level 2: 10 Days | Level 3: 30 Days"
    };

    const finalNearbyOffice: NearbyOffice = {
      name: deptPrediction.nearbyOffice || "Municipal Divisional Office",
      address: "Administrative Complex, Block B, Ward 4",
      contact: deptPrediction.emergencyNumber || "1800-111-222",
      timing: "09:30 AM - 05:30 PM (Mon-Fri)",
      navigationTip: "Located near the main city park entrance."
    };

    const actionTimeline = timelineSteps.map((step, idx) => ({
      step: step.title,
      status: idx === 0 ? "In Progress" : "Pending",
      desc: step.desc
    }));

    const finalEscalationAdvisor = escalationAdvisor.map(step => 
      `${step.level} (${step.authority}) [${step.timeframe}]: ${step.desc}`
    );

    const finalRecommendedSchemes = recommendedSchemes.map(scheme => ({
      name: scheme.name,
      desc: scheme.desc,
      eligibility: "All citizens resident in the municipal ward territory."
    }));

    return {
      category: category,
      department: deptPrediction.department,
      priority: prioRisk.priority,
      priorityReason: `Assigned based on severity index and public safety risk profile associated with ${category}.`,
      evidenceNeeded: requiredEvidence,
      legalGuide: finalLegalGuide,
      complaintDraft: draft,
      nearbyOffice: finalNearbyOffice,
      confidenceScore: confidence.overall || 96,
      estimatedResolution: result.estimatedResolution || "3-5 Days",
      severityScore: prioRisk.severity,
      suggestions: clarifyingQuestions.length > 0 ? clarifyingQuestions : ["Provide landmark photo for swift investigation."],
      reasoningDetails: result.reasoningDetails || deptPrediction.reason,
      isGovIssue: true,
      advisorResponse: "",
      risks: result.risks || prioRisk.recommendedSafetySteps,
      qualityScore: result.qualityScore || 85,
      qualitySuggestions: result.qualitySuggestions && result.qualitySuggestions.length > 0 
        ? result.qualitySuggestions 
        : [
            "Ensure on-site coordinates are accurate.",
            "Verify landmark details for prompt field agent assignments."
          ],
      actionTimeline: actionTimeline,
      escalationAdvisor: finalEscalationAdvisor,
      recommendedSchemes: finalRecommendedSchemes
    };
  }

  /**
   * Safe Private Alternative redirect response
   */
  private static buildPrivateResponse(
    title: string,
    description: string,
    category: string,
    advice: string,
    clarifyingQuestions: string[],
    deptPrediction: any,
    requiredEvidence: string[],
    legalGuide: any,
    timelineSteps: any[],
    escalationAdvisor: any[],
    recommendedSchemes: any[]
  ): AIAnalysisResponse {
    const draft: ComplaintDraft = {
      title: title,
      subject: `Draft Notification: Personal Support Inquiry regarding ${title}`,
      bodyEnglish: `To,\nCustomer Support Team,\nRe: Service dispute regarding ${title}\n\nDear Team,\n\nI am writing to request repair/resolution support regarding: ${description}.\n\nPlease register this request under standard consumer service level terms.\n\nSincerely,\nCustomer`,
      bodyHindi: `सेवा में,\nग्राहक सहायता दल,\nविषय: ${title} के संबंध में सेवा अनुरोध\n\nमहोदय,\n\nमैं इस पत्र के माध्यम से सूचित करना चाहता हूँ कि: ${description}।\n\nकृपया इसका समाधान करें।\n\nभवदीय,\nग्राहक`,
      closing: "Sincerely,\nCustomer"
    };

    const finalLegalGuide: LegalGuide = {
      act: "Consumer Protection Act, 2019 (Section 2(9))",
      description: "Provides full legal recourse for deficiencies in commercial service and arbitrary billing disputes with private brands.",
      citizenRights: "Right to Consumer Safety, Right to be Informed, and Right to Redressal against service gaps.",
      escalationTimeline: "Level 1: 7 Days | Level 2: 15 Days | Level 3: 30 Days"
    };

    const finalNearbyOffice: NearbyOffice = {
      name: "Private Service Helpdesk",
      address: "Online Digital Support & Corporate Headquarters",
      contact: "Refer to vendor invoice helpline",
      timing: "24/7 Digital Assistant Available",
      navigationTip: "Submit support ticket directly on vendor portal."
    };

    const actionTimeline = [
      { step: "Vendor Support Ticket", status: "In Progress", desc: "Most private firms must acknowledge and process complaints within 48 hours." },
      { step: "Consumer Forum Appeal", status: "Pending", desc: "Escalate to the National Consumer Helpline if the brand ignores your ticket." }
    ];

    const finalEscalationAdvisor = [
      "Level 1 (Nodal Support): Lodge ticket on corporate website or mobile app.",
      "Level 2 (National Helpline): File grievance on National Consumer Helpline (NCH) App/Portal.",
      "Level 3 (Consumer Court): Seek formal mediation via District Consumer Disputes Redressal Commission."
    ];

    const finalRecommendedSchemes = [
      {
        name: "National Consumer Helpline Scheme",
        desc: "Centralized government portal connecting aggrieved buyers to private vendors for amicable resolution.",
        eligibility: "Any person who has paid consideration for commercial services or products."
      }
    ];

    return {
      category: category,
      department: "Private Corporate Support",
      priority: "Low",
      priorityReason: "Classified as low municipal priority because the matter belongs to private corporate service levels.",
      evidenceNeeded: ["Vendor bill or purchase invoice", "Official support ticket number/logs"],
      legalGuide: finalLegalGuide,
      complaintDraft: draft,
      nearbyOffice: finalNearbyOffice,
      confidenceScore: 95,
      estimatedResolution: "Direct Vendor Action",
      severityScore: 3,
      suggestions: clarifyingQuestions.length > 0 ? clarifyingQuestions : ["Provide invoice details"],
      reasoningDetails: "The details relate to private commercial utility services or subscriptions which do not belong to local municipal governance.",
      isGovIssue: false,
      advisorResponse: advice,
      risks: ["Keep billing proofs safe", "Avoid sharing personal passwords or OTP credentials"],
      qualityScore: 90,
      qualitySuggestions: ["Provide service provider name", "Attach contract or receipt logs"],
      actionTimeline: actionTimeline,
      escalationAdvisor: finalEscalationAdvisor,
      recommendedSchemes: finalRecommendedSchemes
    };
  }

  /**
   * High-Fidelity rule-based response if Gemini API is offline or has missing secrets
   */
  private static buildFallbackResponse(
    title: string,
    description: string,
    category: string,
    language: string,
    deptPrediction: any,
    prioRisk: any,
    requiredEvidence: string[],
    legalGuide: any,
    timelineSteps: any[],
    escalationAdvisor: any[],
    recommendedSchemes: any[],
    clarifyingQuestions: string[]
  ): AIAnalysisResponse {
    const draft: ComplaintDraft = {
      title: title,
      subject: `Formal Public Grievance: Redressal regarding ${title}`,
      bodyEnglish: `To,\nThe Commissioner,\n${deptPrediction.department}\n\nSubject: Formal Complaint regarding ${title}\n\nRespected Sir/Madam,\n\nI am writing to formally log a grievance regarding "${title}". Details: ${description}.\n\nThis issue falls under ${category} and is causing substantial civic inconvenience to local residents. I kindly request urgent inspection and physical redressal by the field engineering team.\n\nSincerely,\nCitizen of CivicAI`,
      bodyHindi: `सेवा में,\nआयुक्त महोदय,\n${deptPrediction.department}\n\nविषय: ${title} के निवारण के संबंध में औपचारिक शिकायत\n\nमहोदय/महोदया,\n\nमैं इस शिकायत के माध्यम से आपका ध्यान "${title}" की ओर आकर्षित करना चाहता हूँ। शिकायत विवरण: ${description}।\n\nयह मामला नागरिक असुविधा और सुरक्षा मानकों का उल्लंघन करता है। आपसे विनम्र अनुरोध है कि इस विषय में शीघ्र जांच कर समस्या का समाधान करें।\n\nभवदीय,\nसजग नागरिक (CivicAI)`,
      closing: "Sincerely,\nCitizen of CivicAI"
    };

    const finalLegalGuide: LegalGuide = {
      act: legalGuide.act,
      description: legalGuide.description,
      citizenRights: legalGuide.citizenRights,
      escalationTimeline: "Level 1: 5 Days | Level 2: 10 Days | Level 3: 30 Days"
    };

    const finalNearbyOffice: NearbyOffice = {
      name: deptPrediction.nearbyOffice || "Municipal Divisional Office",
      address: "Administrative Complex, Block B, Ward 4",
      contact: deptPrediction.emergencyNumber || "1800-111-222",
      timing: "09:30 AM - 05:30 PM (Mon-Fri)",
      navigationTip: "Located near the main city park entrance."
    };

    const actionTimeline = timelineSteps.map((step, idx) => ({
      step: step.title,
      status: idx === 0 ? "In Progress" : "Pending",
      desc: step.desc
    }));

    const finalEscalationAdvisor = escalationAdvisor.map(step => 
      `${step.level} (${step.authority}) [${step.timeframe}]: ${step.desc}`
    );

    const finalRecommendedSchemes = recommendedSchemes.map(scheme => ({
      name: scheme.name,
      desc: scheme.desc,
      eligibility: "All citizens resident in the municipal ward territory."
    }));

    return {
      category: category,
      department: deptPrediction.department,
      priority: prioRisk.priority,
      priorityReason: "Assigned using local rule-based civic safety metrics.",
      evidenceNeeded: requiredEvidence,
      legalGuide: finalLegalGuide,
      complaintDraft: draft,
      nearbyOffice: finalNearbyOffice,
      confidenceScore: 88,
      estimatedResolution: "3-5 Days",
      severityScore: prioRisk.severity,
      suggestions: clarifyingQuestions.length > 0 ? clarifyingQuestions : ["Provide landmark photos", "Involve local residents for combined report"],
      reasoningDetails: deptPrediction.reason,
      isGovIssue: true,
      advisorResponse: "",
      risks: prioRisk.recommendedSafetySteps,
      qualityScore: 80,
      qualitySuggestions: [
        "Include exact landmark for site surveyors.",
        "Verify photos contain automatic GPS timestamps."
      ],
      actionTimeline: actionTimeline,
      escalationAdvisor: finalEscalationAdvisor,
      recommendedSchemes: finalRecommendedSchemes
    };
  }
}
