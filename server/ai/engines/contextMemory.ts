import { userRepo, complaintRepo, chatRepo, draftRepo } from "../../repositories/factory";
import { User, Complaint, ChatHistory } from "../../models/index";
import { Logger } from "../../logs/index";

export interface UserContextData {
  userProfile: User | null;
  complaintHistory: Complaint[];
  chatHistory: ChatHistory[];
  savedDraftData: any;
  preferredLanguage: string;
  frequentlyUsedDepartments: string[];
}

export class ContextMemory {
  static async loadUserContext(userId?: string): Promise<UserContextData> {
    const defaultContext: UserContextData = {
      userProfile: null,
      complaintHistory: [],
      chatHistory: [],
      savedDraftData: null,
      preferredLanguage: "english",
      frequentlyUsedDepartments: []
    };

    if (!userId) {
      return defaultContext;
    }

    try {
      const [user, complaints, chats, draft] = await Promise.all([
        userRepo.findById(userId),
        complaintRepo.findByUserId(userId),
        chatRepo.findByUserId(userId),
        draftRepo.findByUserId(userId)
      ]);

      // Calculate frequently used departments
      const deptCounts: Record<string, number> = {};
      complaints.forEach((c) => {
        if (c.department) {
          deptCounts[c.department] = (deptCounts[c.department] || 0) + 1;
        }
      });

      const sortedDepts = Object.entries(deptCounts)
        .sort((a, b) => b[1] - a[1])
        .map(([dept]) => dept);

      return {
        userProfile: user,
        complaintHistory: complaints,
        chatHistory: chats || [],
        savedDraftData: draft ? draft.draft_data : null,
        preferredLanguage: user?.preferred_language || "english",
        frequentlyUsedDepartments: sortedDepts
      };
    } catch (error) {
      Logger.error("ContextMemory", `Failed loading user context for ID ${userId}`, error);
      return defaultContext;
    }
  }
}
