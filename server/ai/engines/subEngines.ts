import { ComplaintPriority } from "../../constants/index";
import { Complaint } from "../../models/index";

// Types for SubEngines
export interface DepartmentPrediction {
  department: string;
  alternativeDepartment: string;
  confidence: number;
  reason: string;
  contactType: string;
  emergencyNumber: string;
  nearbyOffice: string;
}

export interface PriorityRiskResult {
  priority: "Low" | "Medium" | "High" | "Emergency";
  severity: number;
  riskLevel: "Low" | "Medium" | "High" | "Critical";
  affectedPeople: string;
  immediateAction: string;
  recommendedSafetySteps: string[];
}

export interface LegalGuideDetails {
  act: string;
  description: string;
  citizenRights: string;
}

export interface ActionStep {
  title: string;
  timeframe: string;
  desc: string;
}

export interface EscalationTimelineStep {
  level: string;
  authority: string;
  timeframe: string;
  desc: string;
}

export interface SchemeRecommendation {
  name: string;
  desc: string;
}

export class SubEngines {
  /**
   * AI CLARIFICATION ENGINE
   * Checks if critical details are missing from description
   */
  static getClarifyingQuestions(description: string, category: string): string[] {
    const descLower = description.toLowerCase();
    const questions: string[] = [];

    if (descLower.length < 50) {
      questions.push("Could you specify the exact location or closest landmark where the issue is occurring?");
      questions.push("For how long has this issue been persisting or when did it first start?");
    }

    if (!descLower.includes("street") && !descLower.includes("road") && !descLower.includes("sector") && !descLower.includes("near") && !descLower.includes("house") && !descLower.includes("ward")) {
      questions.push("Can you provide the name of the street, ward, sector, or nearby public landmark to assist site inspectors?");
    }

    const isSewageOrLeak = descLower.includes("water") || descLower.includes("leak") || descLower.includes("sewage") || descLower.includes("drain");
    if (isSewageOrLeak && !descLower.includes("foul") && !descLower.includes("smell") && !descLower.includes("drinking")) {
      questions.push("Is the water leakage contaminating the municipal drinking water supply, or causing a foul odour in residential quarters?");
    }

    const isElectricity = descLower.includes("electricity") || descLower.includes("power") || descLower.includes("cable") || descLower.includes("shock") || descLower.includes("pole");
    if (isElectricity && !descLower.includes("spark") && !descLower.includes("wire") && !descLower.includes("loose")) {
      questions.push("Are there any loose, bare, or actively sparking electrical lines hanging within reach of pedestrians?");
    }

    return questions;
  }

  static inferCategory(description: string, fallbackCategory: string): string {
    if (/\b(cyber|upi|otp|phishing|scam|fraud)\b|bank fraud/i.test(description)) {
      return "Cyber Crime";
    }
    if (/\b(electricity|wire|transformer|streetlight|voltage|pole)\b|street light|power cut/i.test(description)) {
      return "Electricity";
    }
    if (/\b(water|pipe|valve|drain|sewer|sewage|leak|leakage)\b/i.test(description)) {
      return "Water Supply & Drainage";
    }
    if (/\b(garbage|litter|waste|dump|sanitation|odor|trash)\b/i.test(description)) {
      return "Sanitation";
    }
    if (/\b(loudspeaker|noise|decibel|sound|music)\b|high-decibel/i.test(description)) {
      return "Noise Pollution";
    }
    if (/\b(refund|defective|merchant|consumer|warranty|seller)\b/i.test(description)) {
      return "Consumer Dispute";
    }
    if (/\b(pothole|asphalt|highway|footpath|bridge|road)\b/i.test(description)) {
      return "Roads & Infrastructure";
    }
    return fallbackCategory || "Sanitation";
  }

  /**
   * AI DEPARTMENT ENGINE
   * Predicts primary and secondary departments using description signals before category fallback
   */
  static predictDepartment(description: string, category: string): DepartmentPrediction {
    const descLower = description.toLowerCase();
    const resolvedCategory = this.inferCategory(description, category);

    if (resolvedCategory === "Cyber Crime") {
      return {
        department: "Cyber Crime Investigation Cell (I4C / State Police)",
        alternativeDepartment: "Local Police Station & Bank Nodal Fraud Desk",
        confidence: 96,
        reason: "Financial cyber fraud, UPI/OTP scams, and unauthorized digital transfers fall under the Ministry of Home Affairs I4C / State Cyber Crime Cell jurisdiction.",
        contactType: "Cyber Crime Reporting Desk",
        emergencyNumber: "1930",
        nearbyOffice: "District Cyber Crime Police Station (Demo Record)"
      };
    }

    if (resolvedCategory === "Noise Pollution") {
      return {
        department: "Local Police & State Pollution Control Board",
        alternativeDepartment: "Municipal Enforcement Wing",
        confidence: 94,
        reason: "Nighttime loudspeaker violations and excessive ambient decibel levels are regulated under the Noise Pollution (Regulation and Control) Rules, 2000.",
        contactType: "Police Control Room / PCB Officer",
        emergencyNumber: "112",
        nearbyOffice: "District Police & Environmental Compliance Desk (Demo Record)"
      };
    }

    if (resolvedCategory === "Consumer Dispute") {
      return {
        department: "District Consumer Disputes Redressal Commission / NCH",
        alternativeDepartment: "Company Grievance & Nodal Officer Desk",
        confidence: 94,
        reason: "Defective products, denied refunds, and commercial service deficiencies fall under the Consumer Protection Act, 2019.",
        contactType: "National Consumer Helpline (NCH)",
        emergencyNumber: "1915",
        nearbyOffice: "District Consumer Commission & NCH Portal (consumerhelpline.gov.in)"
      };
    }

    if (resolvedCategory === "Water Supply & Drainage" || descLower.includes("water") || descLower.includes("leak") || descLower.includes("valve") || descLower.includes("sewage") || descLower.includes("drain")) {
      return {
        department: "Municipal Water Supply & Sewerage Board",
        alternativeDepartment: "Public Health Engineering Department",
        confidence: 95,
        reason: "Grievances regarding water pipeline leakage, broken supply valves, drainage congestion, or sewage overflow belong to the local water and sewerage engineering body.",
        contactType: "Water Board Assistant Engineer",
        emergencyNumber: "112 / Local Municipal Helpline",
        nearbyOffice: "Municipal Water Works & Sewerage Office (Demo Record)"
      };
    }

    if (resolvedCategory === "Electricity" || descLower.includes("electricity") || descLower.includes("power") || descLower.includes("transformer") || descLower.includes("cable") || descLower.includes("pole")) {
      return {
        department: "State Electricity Distribution Corporation (DISCOM)",
        alternativeDepartment: "Municipal Streetlights Division",
        confidence: 98,
        reason: "Electricity faults, sparking cable hazards, and streetlight outages fall under the local power distribution licensee (DISCOM) and Electricity Act, 2003 safety rules.",
        contactType: "Division Electrical Substation",
        emergencyNumber: "1912",
        nearbyOffice: "Central Electricity Distribution Substation (Demo Record)"
      };
    }

    if (resolvedCategory === "Sanitation" || descLower.includes("garbage") || descLower.includes("litter") || descLower.includes("waste") || descLower.includes("dump")) {
      return {
        department: "Solid Waste Management & Sanitation Division",
        alternativeDepartment: "Municipal Public Health & Hygiene Department",
        confidence: 96,
        reason: "Solid waste buildup, littering, and overflowing garbage bins fall under Urban Local Body responsibilities under the Solid Waste Management Rules, 2016.",
        contactType: "Sanitation Inspector",
        emergencyNumber: "Local Municipal Helpline",
        nearbyOffice: "Municipal Corporation Sanitation HQ (Demo Record)"
      };
    }

    if (resolvedCategory === "Roads & Infrastructure" || descLower.includes("pothole") || descLower.includes("tar") || descLower.includes("bridge") || descLower.includes("asphalt")) {
      return {
        department: "Public Works Department (PWD)",
        alternativeDepartment: "Municipal Corporation Roads Division",
        confidence: 94,
        reason: "Repair and maintenance of public roads, potholes, pavements, and flyovers are administered by the Public Works Department or Municipal Roads Division.",
        contactType: "Executive Engineer, PWD",
        emergencyNumber: "Local PWD Helpline",
        nearbyOffice: "PWD Divisional Roads & Highway Office (Demo Record)"
      };
    }

    // Default Fallback
    return {
      department: "Municipal Public Grievances Cell",
      alternativeDepartment: "District Collectorate Secretariat",
      confidence: 88,
      reason: "General infrastructural issue routed to the municipal grievance desk for initial review and department dispatch.",
      contactType: "Grievance Redressal Officer",
      emergencyNumber: "112",
      nearbyOffice: "Civic Centre Grievance Desk (Demo Record)"
    };
  }

  /**
   * AI PRIORITY & RISK ENGINE
   */
  static calculatePriorityAndRisk(description: string, category: string): PriorityRiskResult {
    const descLower = description.toLowerCase();

    const hasEmergencyKeywords = 
      descLower.includes("sparking") || 
      descLower.includes("loose electrical") ||
      descLower.includes("exposed wire") || 
      descLower.includes("fire") || 
      descLower.includes("explosion") ||
      descLower.includes("toxic gas") ||
      descLower.includes("hospital sewer overflow") ||
      descLower.includes("structural collapse");

    if (hasEmergencyKeywords) {
      return {
        priority: "Emergency",
        severity: 10,
        riskLevel: "Critical",
        affectedPeople: "50-200 local residents & transit commuters",
        immediateAction: "Cordon off the proximity immediately and notify the disaster response unit.",
        recommendedSafetySteps: [
          "Keep children and pets at least 30 meters away from the area.",
          "Do not touch or approach any damp surfaces nearby.",
          "Alert local emergency services and block standard footpaths."
        ]
      };
    }

    if (
      descLower.includes("drinking water") || 
      descLower.includes("contamination") || 
      descLower.includes("fever") || 
      descLower.includes("illness") ||
      descLower.includes("severe blockage") ||
      descLower.includes("accident hazard")
    ) {
      return {
        priority: "High",
        severity: 8,
        riskLevel: "High",
        affectedPeople: "20-50 local families",
        immediateAction: "Deploy water testing kits and warn local residents to boil municipal water.",
        recommendedSafetySteps: [
          "Consume boiled or packaged mineral water exclusively for the next 48 hours.",
          "Avoid direct skin contact with standing contaminated water.",
          "Inform your apartment association to flush the underground sumps."
        ]
      };
    }

    return {
      priority: "Medium",
      severity: 5,
      riskLevel: "Medium",
      affectedPeople: "Local immediate lane",
      immediateAction: "Schedule standard engineering inspection within 3 business days.",
      recommendedSafetySteps: [
        "Exercise general caution when commuting near the site.",
        "Report any progression of the deterioration to CivicAI."
      ]
    };
  }

  /**
   * AI EVIDENCE ENGINE
   */
  static getRequiredEvidence(category: string): string[] {
    if (category.includes("Sanitation") || category.includes("Garbage")) {
      return ["Clear wide-angle photograph of the garbage pile", "Location landmark details", "Close-up of hazardous/organic waste if present"];
    }
    if (category.includes("Water") || category.includes("Sewage")) {
      return ["Photograph of leaking/overflowing pipe or valve", "Short video showing water flow rate", "Brief note of duration of leak"];
    }
    if (category.includes("Electricity")) {
      return ["Photograph of malfunctioning pole or wires (taken from a safe distance)", "Identification tag number of the electrical post or transformer"];
    }
    if (category.includes("Cyber")) {
      return ["Transaction ID / UTR number and bank SMS alert", "Screenshots of fraudulent messages or caller ID", "Timestamp of unauthorized debit"];
    }
    if (category.includes("Consumer")) {
      return ["Tax invoice or payment receipt", "Order ID and seller communication logs", "Photograph/video of defective product"];
    }
    if (category.includes("Noise")) {
      return ["Timestamped audio/video recording", "Address of noise source and nearby landmarks"];
    }
    return ["Standard on-site photograph", "Exact street/ward address and landmark"];
  }

  /**
   * AI LEGAL ENGINE
   */
  static getLegalGuide(category: string): LegalGuideDetails {
    if (category.includes("Sanitation") || category.includes("Garbage")) {
      return {
        act: "Solid Waste Management Rules, 2016 (MoEFCC Notification S.O. 1357(E))",
        description: "Informational summary: Mandates Urban Local Bodies to organize door-to-door segregated waste collection, street cleaning, and sanitary waste disposal under the Environment (Protection) Act, 1986.",
        citizenRights: "Right to a clean and healthy environment recognized by Indian courts under Article 21 of the Constitution (informational guidance, not formal legal advice)."
      };
    }
    if (category.includes("Water") || category.includes("Sewage")) {
      return {
        act: "State Municipal / Water Supply & Sewerage Board Regulations",
        description: "Informational summary: Establishes local utility responsibility for maintaining potable water pipelines, repairing leakages, and preventing sewage overflow in urban areas.",
        citizenRights: "Right to safe drinking water and sanitary living conditions under public health bylaws and Article 21 jurisprudence (informational guidance only)."
      };
    }
    if (category.includes("Electricity")) {
      return {
        act: "The Electricity Act, 2003 (Section 57) & Rights of Consumers Rules, 2020",
        description: "Informational summary: Empowers Electricity Regulatory Commissions to set Standards of Performance for distribution licensees (DISCOMs), with compensation provisions for service defaults.",
        citizenRights: "Right to reliable electricity supply and safety safeguards against exposed or sparking distribution lines (informational guidance only)."
      };
    }
    if (category.includes("Cyber")) {
      return {
        act: "Information Technology Act, 2000 & MHA I4C Financial Cyber Fraud Framework",
        description: "Informational summary: Covers unauthorized electronic fund transfers, phishing, and digital identity theft; immediate reporting via 1930 helps freeze siphoned funds.",
        citizenRights: "Right to prompt cybercrime complaint registration at cybercrime.gov.in and bank dispute escalation under RBI zero-liability guidelines (informational guidance only)."
      };
    }
    if (category.includes("Consumer")) {
      return {
        act: "Consumer Protection Act, 2019",
        description: "Informational summary: Protects buyers against defective goods, deficient services, e-commerce unfair trade practices, and provides pre-litigation support via NCH (1915).",
        citizenRights: "Right to be informed, right to seek redressal before Consumer Disputes Redressal Commissions, and right to fair refund/replacement terms (informational guidance only)."
      };
    }
    if (category.includes("Noise")) {
      return {
        act: "Noise Pollution (Regulation and Control) Rules, 2000",
        description: "Informational summary: Framed under the Environment (Protection) Act, 1986; restricts loudspeaker/public address system use between 10:00 PM and 6:00 AM unless specifically permitted.",
        citizenRights: "Right to peaceful residential living and police intervention against unlawful nighttime loudspeaker noise (informational guidance only)."
      };
    }
    return {
      act: "State Municipal & Public Works Maintenance Bylaws",
      description: "Informational summary: Provides administrative procedures to report road defects, potholes, and civic infrastructure maintenance issues to local authorities.",
      citizenRights: "Right to safe public infrastructure and timely grievance redressal under applicable State Citizen Charters / Right to Service laws (informational guidance only)."
    };
  }

  /**
   * AI RECOMMENDATION & ESCALATION ENGINE
   */
  static getTimelineSteps(priority: string): ActionStep[] {
    if (priority === "Emergency") {
      return [
        { title: "SLA Registered", timeframe: "Within 1 Hour", desc: "Ticket assigned high emergency priority, bypassing standard general queues." },
        { title: "Team Dispatched", timeframe: "1 - 3 Hours", desc: "Emergency field engineers on-site to secure and neutralise the threat." },
        { title: "Redressal Resolved", timeframe: "Within 12 Hours", desc: "Physical repairs completed, safety clearance signed." }
      ];
    }
    return [
      { title: "Grievance Lodged", timeframe: "Day 0", desc: "Grievance registered and sent to the ward engineer desk." },
      { title: "Site Assessment", timeframe: "Day 3 - 5", desc: "Verification inspector visits the location and catalogs technical requirements." },
      { title: "Physical Redressal", timeframe: "Day 7 - 14", desc: "Procurement of materials and execution of civic repair work." }
    ];
  }

  static getEscalationTimeline(category: string): EscalationTimelineStep[] {
    return [
      { level: "Level 1 (Immediate)", authority: "Ward Sanitation / Water Junior Engineer", timeframe: "Day 0 - 5", desc: "Responsible for primary technical inspection and immediate team mobilization." },
      { level: "Level 2 (Unresolved)", authority: "Assistant Executive Engineer of Division", timeframe: "Day 7 - 10", desc: "Holds budget and administrative authority over unresolved ward grievances." },
      { level: "Level 3 (Ultimate Appeal)", authority: "Municipal Joint Commissioner / Grievance Chief", timeframe: "Day 15 - 30", desc: "Review cell holding audit power over ward performance under Citizen Charter standards." }
    ];
  }

  static getRecommendedSchemes(category: string): SchemeRecommendation[] {
    if (category.includes("Sanitation") || category.includes("Garbage")) {
      return [
        { name: "Swachh Bharat Mission – Urban (SBM-U 2.0)", desc: "Ministry of Housing and Urban Affairs (MoHUA) mission supporting Garbage-Free Cities, source segregation, and scientific municipal solid waste processing." },
        { name: "CPGRAMS (PGPORTAL) Central Grievance Portal", desc: "Official Government of India portal (pgportal.gov.in) for escalating unresolved public service grievances to central/state authorities." }
      ];
    }
    if (category.includes("Water") || category.includes("Sewage")) {
      return [
        { name: "Atal Mission for Rejuvenation and Urban Transformation (AMRUT 2.0)", desc: "MoHUA mission aimed at universal urban tap water coverage, piped sewerage networks, and water body rejuvenation." }
      ];
    }
    if (category.includes("Cyber")) {
      return [
        { name: "National Cyber Crime Reporting Portal (1930 / cybercrime.gov.in)", desc: "Ministry of Home Affairs (I4C) system to report financial cyber frauds during the golden hour and request mule-account freezes." }
      ];
    }
    if (category.includes("Consumer")) {
      return [
        { name: "National Consumer Helpline (NCH - 1915 / consumerhelpline.gov.in)", desc: "Department of Consumer Affairs convergence portal connecting citizens with companies for pre-litigation dispute resolution." }
      ];
    }
    return [
      { name: "CPGRAMS / State Public Grievance Redressal Portal", desc: "Official online public grievance mechanism for tracking escalated civic and administrative complaints." }
    ];
  }

  /**
   * AI DUPLICATE ENGINE
   */
  static checkDuplicate(description: string, pastComplaints: Complaint[]): {
    duplicateProbability: number;
    similarComplaintIds: string[];
    recommendation: string;
  } {
    if (!pastComplaints || pastComplaints.length === 0) {
      return {
        duplicateProbability: 0,
        similarComplaintIds: [],
        recommendation: "Create New: No similar tickets exist in your filing history."
      };
    }

    const descLower = description.toLowerCase();
    const similarIds: string[] = [];
    let maxSimilarity = 0;

    for (const c of pastComplaints) {
      let score = 0;
      const cDescLower = c.description.toLowerCase();

      // Simple common word or keyword match ratio
      const keywords = ["water", "sewage", "garbage", "wire", "spark", "pothole", "street", "road"];
      let checkedKeywords = 0;
      let matchedKeywords = 0;

      for (const kw of keywords) {
        if (descLower.includes(kw) || cDescLower.includes(kw)) {
          checkedKeywords++;
          if (descLower.includes(kw) && cDescLower.includes(kw)) {
            matchedKeywords++;
          }
        }
      }

      if (checkedKeywords > 0) {
        score = (matchedKeywords / checkedKeywords) * 100;
      }

      if (score > maxSimilarity) {
        maxSimilarity = score;
      }

      if (score > 60) {
        similarIds.push(c.id);
      }
    }

    return {
      duplicateProbability: Math.round(maxSimilarity),
      similarComplaintIds: similarIds,
      recommendation: maxSimilarity > 75 
        ? "Update Existing: This looks extremely similar to a ticket you lodged. We suggest updating your existing active ticket with fresh comments."
        : "Create New: The details seem sufficiently distinct to file a fresh administrative complaint."
    };
  }
}
