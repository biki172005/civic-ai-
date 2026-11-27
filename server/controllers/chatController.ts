import { Request, Response, NextFunction } from "express";
import { AiEngine } from "../ai/gemini";
import { AIOrchestrator } from "../ai/orchestrator";
import { AuthenticatedRequest } from "../middleware/auth";
import { chatRepo } from "../repositories/factory";
import { Logger } from "../logs/index";

export class ChatController {
  /**
   * LEGACY COMPATIBILITY: /api/suggest-category-priority
   * Auto-suggests priority level and category from text input before grievance submission
   */
  static async suggestCategoryPriority(req: Request, res: Response, next: NextFunction) {
    try {
      const { text, description } = req.body;
      const input = text || description;
      if (!input || typeof input !== "string" || !input.trim()) {
        return res.status(400).json({ error: "Text or description is required for AI suggestion." });
      }

      const suggestion = await AiEngine.suggestCategoryAndPriority(input);
      return res.status(200).json({
        success: true,
        data: suggestion,
        ...suggestion // Flattened for backward compatibility
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * LEGACY COMPATIBILITY: /api/analyze-issue
   * Supports existing frontend AiAssistant.tsx out-of-the-box
   */
  static async legacyAnalyzeIssue(req: Request, res: Response, next: NextFunction) {
    try {
      const { title, description, category, language, userId } = req.body;
      if (!description) {
        return res.status(400).json({ error: "Description is required for AI analysis." });
      }

      const safeTitle = title || description.split(" ").slice(0, 5).join(" ") + "...";

      const analysis = await AIOrchestrator.analyze({
        title: safeTitle,
        description,
        category: category || "Sanitation",
        language: language || "english",
        userId: userId || (req as any).user?.id
      });

      return res.status(200).json(analysis);
    } catch (error) {
      next(error);
    }
  }

  /**
   * LEGACY COMPATIBILITY: /api/chat
   * Supports existing frontend KnowledgeCenter.tsx out-of-the-box
   */
  static async legacyChat(req: Request, res: Response, next: NextFunction) {
    // Debug Log Step 11: Backend request payload
    Logger.info("ChatController", `Incoming legacyChat payload: ${JSON.stringify(req.body, null, 2)}`);

    try {
      const { message, history, userName } = req.body;
      if (!message) {
        return res.status(400).json({
          success: false,
          message: "Message is required.",
          data: {
            message: "Message is required."
          },
          timestamp: new Date().toISOString()
        });
      }

      // Format history safely: Support both frontend models containing msg.role and msg.sender (Step 9)
      const formattedHistory = Array.isArray(history)
        ? history.map((msg: any) => ({
            role: (msg.role === "user" || msg.sender === "user") ? ("user" as const) : ("model" as const),
            text: msg.text || ""
          }))
        : [];

      Logger.info("ChatController", `Formatted history count: ${formattedHistory.length}`);

      const reply = await AiEngine.chatAdvisor(formattedHistory, message, userName);

      // Debug Log Step 11: Backend response before sending
      Logger.info("ChatController", `LegacyChat generated reply length: ${reply.length}`);

      // Step 3: Ensure backend returns structured JSON
      return res.status(200).json({
        success: true,
        message: "Response generated successfully",
        data: {
          message: reply
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      Logger.error("ChatController", "Error in legacyChat", error);
      // Step 8: Error handling - never show blank or raw errors, return standardized error response
      return res.status(500).json({
        success: false,
        message: "Sorry, I couldn't process your request right now.",
        data: {
          message: "Sorry, I couldn't process your request right now."
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * SECURE ENTERPRISE ROUTE: POST /api/v1/chat
   * Links to authenticated user session and saves dialogue to chatHistory in DB
   */
  static async chatWithAdvisor(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    // Debug Log Step 11: Backend request payload
    Logger.info("ChatController", `Incoming secure chatWithAdvisor payload: ${JSON.stringify(req.body, null, 2)}`);

    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
          data: {
            message: "Unauthorized"
          },
          timestamp: new Date().toISOString()
        });
      }

      const { message, conversationId } = req.body;
      if (!message) {
        return res.status(400).json({
          success: false,
          message: "Message is required.",
          data: {
            message: "Message is required."
          },
          timestamp: new Date().toISOString()
        });
      }

      const activeConvId = conversationId || `conv_${Math.random().toString(36).substring(2, 11)}`;

      // Retrieve previous conversations for context from database (Step 9)
      const fullHistory = await chatRepo.findByUserId(req.user.id);
      const filteredHistory = fullHistory
        .filter((ch) => ch.conversation_id === activeConvId)
        .map((ch) => [
          { role: "user" as const, text: ch.user_prompt },
          { role: "model" as const, text: ch.ai_response }
        ])
        .flat();

      const userName = (req.user as any).displayName || "Shivam";
      const reply = await AiEngine.chatAdvisor(filteredHistory, message, userName);

      // Save this turn to database chatHistory
      await chatRepo.create({
        user_id: req.user.id,
        conversation_id: activeConvId,
        user_prompt: message,
        ai_response: reply,
        intent: "Advisor Consult",
        confidence: 95
      });

      // Debug Log Step 11: Backend response before sending
      Logger.info("ChatController", `Secure chatWithAdvisor generated reply length: ${reply.length}`);

      // Step 3: Ensure backend returns structured JSON
      return res.status(200).json({
        success: true,
        message: "Response generated successfully",
        data: {
          message: reply,
          conversationId: activeConvId
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      Logger.error("ChatController", "Error in chatWithAdvisor", error);
      // Step 8: Error handling - never show blank or raw errors, return standardized error response
      return res.status(500).json({
        success: false,
        message: "Sorry, I couldn't process your request right now.",
        data: {
          message: "Sorry, I couldn't process your request right now."
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * SECURE ENTERPRISE ROUTE: GET /api/v1/chat/history
   */
  static async getHistory(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized" });

      const history = await chatRepo.findByUserId(req.user.id);
      return res.status(200).json(history);
    } catch (error) {
      next(error);
    }
  }
}
