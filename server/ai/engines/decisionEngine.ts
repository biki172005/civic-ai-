export interface DecisionResult {
  decision: "Government Complaint" | "Emergency" | "Private Issue" | "Legal Guidance" | "General Information" | "Government Scheme";
  isGovIssue: boolean;
  alternativeAdvisorResponse: string;
}

export class DecisionEngine {
  static evaluate(description: string, intent: string): DecisionResult {
    const descLower = description.toLowerCase();

    // Check for private corporate references
    const privateKeywords = [
      "wifi", "broadband", "netflix", "prime video", "spotify", "amazon delivery", "flipkart", 
      "swiggy", "zomato", "uber", "ola", "my phone screen is broken", "credit card limit", 
      "playstation", "xbox", "steam account", "youtube account", "instagram hacked", 
      "facebook login", "whatsapp status"
    ];

    const isPrivate = privateKeywords.some(keyword => descLower.includes(keyword));

    if (isPrivate) {
      let advice = "";
      if (descLower.includes("wifi") || descLower.includes("broadband")) {
        advice = "Slow internet speed is typically a contract issue with your private Internet Service Provider (ISP) such as Airtel, Jio, or ACT. Please contact their respective customer helpline. If they refuse to provide services despite payment, you can file a case with the Consumer Forum (National Consumer Helpline: 1915).";
      } else if (descLower.includes("uber") || descLower.includes("ola")) {
        advice = "Ride-hailing issues are managed directly by Uber or Ola support teams in-app. If there is a serious criminal action or safety threat, please lodge an emergency police report (Call 112) instead of a standard civic complaint.";
      } else if (descLower.includes("amazon") || descLower.includes("flipkart") || descLower.includes("swiggy") || descLower.includes("zomato")) {
        advice = "Issues with food or package delivery are handled by private company support lines. For unresolved disputes with retail giants, you can raise an administrative ticket at the National Consumer Helpline portal.";
      } else {
        advice = "This issue relates to a private service, commercial product, or personal account. Municipal corporation offices do not have jurisdiction over private contracts. We suggest reaching out directly to the company's customer support desk or escalating through Consumer Court channels if they breach service level agreements.";
      }

      return {
        decision: "Private Issue",
        isGovIssue: false,
        alternativeAdvisorResponse: advice
      };
    }

    if (intent === "Emergency") {
      return {
        decision: "Emergency",
        isGovIssue: true,
        alternativeAdvisorResponse: ""
      };
    }

    if (intent === "Government Scheme") {
      return {
        decision: "Government Scheme",
        isGovIssue: true,
        alternativeAdvisorResponse: ""
      };
    }

    if (intent === "Legal Advice" || intent === "RTI Help") {
      return {
        decision: "Legal Guidance",
        isGovIssue: true,
        alternativeAdvisorResponse: ""
      };
    }

    return {
      decision: "Government Complaint",
      isGovIssue: true,
      alternativeAdvisorResponse: ""
    };
  }
}
