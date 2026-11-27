export class IntentEngine {
  private static intents = [
    "Complaint",
    "Emergency",
    "Information Request",
    "Department Lookup",
    "Legal Advice",
    "Government Scheme",
    "RTI Help",
    "Consumer Rights",
    "Cyber Crime",
    "Women Safety",
    "Property Dispute",
    "Electricity",
    "Water",
    "Garbage",
    "Noise Pollution",
    "Traffic",
    "Environment",
    "General Conversation",
    "Unknown"
  ];

  static classify(description: string): {
    intent: string;
    confidence: number;
    reasoning: string;
    suggestedWorkflow: string;
  } {
    const descLower = description.toLowerCase();

    // Check for explicit emergency indicators
    if (
      descLower.includes("emergency") ||
      descLower.includes("sparking") ||
      descLower.includes("accident") ||
      descLower.includes("fire") ||
      descLower.includes("immediate threat") ||
      descLower.includes("life threatening")
    ) {
      return {
        intent: "Emergency",
        confidence: 98,
        reasoning: "Detected language containing critical or life-threatening warnings requiring immediate physical action.",
        suggestedWorkflow: "Immediate Dispatch & Emergency Hub Alert"
      };
    }

    if (descLower.includes("cyber") || descLower.includes("scam") || descLower.includes("phishing") || descLower.includes("online fraud")) {
      return {
        intent: "Cyber Crime",
        confidence: 95,
        reasoning: "Detected keywords relating to financial cyber crimes, internet fraud, and digital security breaches.",
        suggestedWorkflow: "Secure Cyber Grievance Filing"
      };
    }

    if (descLower.includes("rti") || descLower.includes("right to information")) {
      return {
        intent: "RTI Help",
        confidence: 96,
        reasoning: "Explicit reference to Right to Information (RTI) filing procedures and access to public documents.",
        suggestedWorkflow: "RTI Draft Generator"
      };
    }

    if (descLower.includes("scheme") || descLower.includes("yojana") || descLower.includes("subsidy") || descLower.includes("pension")) {
      return {
        intent: "Government Scheme",
        confidence: 92,
        reasoning: "Found terms relating to welfare benefits, public aid, subsidies, or government financial assistance schemes.",
        suggestedWorkflow: "Scheme Matcher & Application Guide"
      };
    }

    if (descLower.includes("consumer") || descLower.includes("refund") || descLower.includes("defective product") || descLower.includes("warranty")) {
      return {
        intent: "Consumer Rights",
        confidence: 94,
        reasoning: "References product quality, unfair trade practices, warranty issues, or requests for customer refund recourse.",
        suggestedWorkflow: "Consumer Forum Escalation Helper"
      };
    }

    // Default heuristics based on simple categories
    if (descLower.includes("electricity") || descLower.includes("power cut") || descLower.includes("voltage")) {
      return {
        intent: "Electricity",
        confidence: 95,
        reasoning: "Mentions power grid outages, meter issues, electrical lines, or transformer repairs.",
        suggestedWorkflow: "Power Board Direct Escalation"
      };
    }

    if (descLower.includes("water") || descLower.includes("sewage") || descLower.includes("leakage") || descLower.includes("drainage")) {
      return {
        intent: "Water",
        confidence: 93,
        reasoning: "Contains terms indicating clean water supply contamination, leaks, or wastewater plumbing failures.",
        suggestedWorkflow: "Hydro-Engineering Division Dispatch"
      };
    }

    if (descLower.includes("garbage") || descLower.includes("waste") || descLower.includes("dump") || descLower.includes("litter")) {
      return {
        intent: "Garbage",
        confidence: 95,
        reasoning: "Mentions debris, unsanitary trash dumps, municipal sweepers, or biological waste hazards.",
        suggestedWorkflow: "Solid Waste Management Task Force"
      };
    }

    // Default to general complaint
    return {
      intent: "Complaint",
      confidence: 85,
      reasoning: "Identified structured grievance detailing public infrastructure negligence or local services maintenance requests.",
      suggestedWorkflow: "Standard Public Grievance Filing"
    };
  }
}
