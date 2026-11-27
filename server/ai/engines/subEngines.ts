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

  /**
   * AI DEPARTMENT ENGINE
   * Predicts primary and secondary departments
   */
  static predictDepartment(description: string, category: string): DepartmentPrediction {
    const descLower = description.toLowerCase();
    
    if (descLower.includes("garbage") || descLower.includes("litter") || descLower.includes("waste") || descLower.includes("dump") || category.includes("Sanitation")) {
      return {
        department: "Solid Waste Management & Sanitation Division",
        alternativeDepartment: "Health & Public Hygiene Department",
        confidence: 96,
        reason: "The issue describes solid waste buildup, littering, or organic garbage accumulation, falling under standard municipal sanitation guidelines.",
        contactType: "Sanitation Supervisor",
        emergencyNumber: "1800-444-2344",
        nearbyOffice: "Sector-B Municipal Administrative Block, Ground Floor"
      };
    }

    if (descLower.includes("water") || descLower.includes("leak") || descLower.includes("sewage") || descLower.includes("drain") || category.includes("Water")) {
      return {
        department: "Municipal Water Supply & Sewerage Board",
        alternativeDepartment: "Public Health Engineering Department",
        confidence: 95,
        reason: "Grievances regarding water leakage, burst piping, drainage congestion, or sewage overflow belong to the local hydraulic engineering body.",
        contactType: "Water Board Engineer",
        emergencyNumber: "1800-222-1100",
        nearbyOffice: "Main Hydro Works Office, Ward No. 12"
      };
    }

    if (descLower.includes("electricity") || descLower.includes("power") || descLower.includes("transformer") || descLower.includes("cable") || descLower.includes("pole") || category.includes("Electricity")) {
      return {
        department: "State Electricity Distribution Corporation",
        alternativeDepartment: "Municipal Streetlights Division",
        confidence: 98,
        reason: "Electricity faults, active high-voltage cable hazards, and transformer sparks fall under the electrical board's scope for public safety.",
        contactType: "Division Electrical Substation",
        emergencyNumber: "1912",
        nearbyOffice: "Sub-Station House, Civil Lines Block"
      };
    }

    if (descLower.includes("pothole") || descLower.includes("road") || descLower.includes("tar") || descLower.includes("bridge") || category.includes("Road")) {
      return {
        department: "Public Works Department (PWD)",
        alternativeDepartment: "Municipal Corporation Roads Division",
        confidence: 94,
        reason: "Tarring, repair, and layout maintenance of arterial roads and public flyovers are administered directly by the local Public Works division.",
        contactType: "Executive Engineer, PWD",
        emergencyNumber: "1800-PWD-ROAD",
        nearbyOffice: "PWD Divisional Secretariat, K.G. Marg"
      };
    }

    // Default Fallback
    return {
      department: "Municipal Public Grievances Cell",
      alternativeDepartment: "District Collectorate Secretariat",
      confidence: 88,
      reason: "General infrastructural issue routed to the municipal ombudsman for initial review and department dispatch.",
      contactType: "Grievance Redressal Officer",
      emergencyNumber: "112",
      nearbyOffice: "Civic Centre HQ, Main Atrium Desk"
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
    const list: string[] = [];
    if (category.includes("Sanitation") || category.includes("Garbage")) {
      return ["Clear wide-angle photograph of the garbage pile", "GPS location snapshot", "Close-up of hazardous/organic waste if present"];
    }
    if (category.includes("Water") || category.includes("Sewage")) {
      return ["Photograph of leaking/overflowing pipe", "Short video showing water flow rate", "Brief note of duration of leak"];
    }
    if (category.includes("Electricity")) {
      return ["Photograph of malfunctioning pole or wires (taken from a safe distance)", "Identification tag number of the electrical post or transformer"];
    }
    return ["Standard on-site photograph", "Current digital GPS coordinates"];
  }

  /**
   * AI LEGAL ENGINE
   */
  static getLegalGuide(category: string): LegalGuideDetails {
    if (category.includes("Sanitation") || category.includes("Garbage")) {
      return {
        act: "Municipal Corporation Act (Section 290)",
        description: "Mandates the local civic administration to clean public streets, remove solid waste, and maintain healthy hygienic ecosystems for citizens.",
        citizenRights: "Right to Clean Public Spaces and Hygienic Environment under Article 21 (Right to Life) of the Constitution."
      };
    }
    if (category.includes("Water") || category.includes("Sewage")) {
      return {
        act: "Water Supply and Drainage Acts (Section 45)",
        description: "Establishes civic liability to supply clean domestic water and prevent sewage contamination inside urban communities.",
        citizenRights: "Right to Safe Drinking Water under public health bylaws and human rights covenants."
      };
    }
    if (category.includes("Electricity")) {
      return {
        act: "Electricity Act, 2003 (Section 57)",
        description: "Binds the power distributing body to strict standards of performance, infrastructure safety, and minimum power interruptions.",
        citizenRights: "Right to uninterrupted power and strict safety safeguards against active electrical failures."
      };
    }
    return {
      act: "Local Municipal Administration Bylaws",
      description: "Provides procedural framework to report general civic infrastructure grievances and enforce municipal maintenance accountability.",
      citizenRights: "Right to efficient administration and clean municipal public infrastructure."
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
        { name: "Swachh Bharat Abhiyan (Urban)", desc: "National cleanliness campaign funding solid waste processing, public toilet construction, and community waste awareness." },
        { name: "Clean Neighbourhood Cooperative Scheme", desc: "Grants matching community funding to build local vermicomposting and decentralized waste sorting centres." }
      ];
    }
    if (category.includes("Water") || category.includes("Sewage")) {
      return [
        { name: "Atal Mission for Rejuvenation (AMRUT)", desc: "Government infrastructure upgrade funding water pipe installations, rainwater harvesting, and drainage modernization." }
      ];
    }
    return [
      { name: "Srinivasa Ramanujan Citizen Digital Empower Fund", desc: "Subsidies for digitized local community reporting and local administrative transparency portals." }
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
