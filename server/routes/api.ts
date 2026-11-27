import { Router } from "express";
import { AuthController } from "../controllers/authController";
import { ComplaintController } from "../controllers/complaintController";
import { ChatController } from "../controllers/chatController";
import { NotificationController } from "../controllers/notificationController";
import { DraftController } from "../controllers/draftController";
import { AnalyticsController } from "../controllers/analyticsController";
import { authenticateJwt } from "../middleware/auth";

const router = Router();

// ==========================================
// LEGACY COMPATIBILITY ENDPOINTS (No Auth)
// ==========================================
router.post("/analyze-issue", ChatController.legacyAnalyzeIssue);
router.post("/chat", ChatController.legacyChat);
router.post("/suggest-category-priority", ChatController.suggestCategoryPriority);
router.post("/v1/complaints/suggest", ChatController.suggestCategoryPriority);

// ==========================================
// SECURE REST API v1 ROUTES (JWT Auth)
// ==========================================

// --- Authentication & Users ---
router.post("/v1/auth/sync", AuthController.syncFirebaseUser);
router.post("/v1/auth/guest", AuthController.loginAsGuest);
router.get("/v1/auth/me", authenticateJwt, AuthController.getCurrentUser);

// --- Complaints & Tracking ---
router.post("/v1/complaints", authenticateJwt, ComplaintController.create);
router.get("/v1/complaints", authenticateJwt, ComplaintController.list);
router.get("/v1/complaints/:id", authenticateJwt, ComplaintController.getDetails);
router.put("/v1/complaints/:id/status", authenticateJwt, ComplaintController.updateStatus);
router.delete("/v1/complaints/:id", authenticateJwt, ComplaintController.delete);
router.get("/v1/complaints/:id/timeline", authenticateJwt, ComplaintController.getTimeline);

// --- Secure AI Advisors ---
router.post("/v1/chat", authenticateJwt, ChatController.chatWithAdvisor);
router.get("/v1/chat/history", authenticateJwt, ChatController.getHistory);

// --- Notifications ---
router.get("/v1/notifications", authenticateJwt, NotificationController.list);
router.put("/v1/notifications/:id/read", authenticateJwt, NotificationController.markAsRead);
router.get("/v1/notifications/unread-count", authenticateJwt, NotificationController.getUnreadCount);

// --- Work-in-Progress Saved Drafts ---
router.get("/v1/drafts", authenticateJwt, DraftController.getDraft);
router.post("/v1/drafts", authenticateJwt, DraftController.saveDraft);

// --- Real-time Activity Logs & Performance ---
router.get("/v1/analytics/overview", authenticateJwt, AnalyticsController.getOverview);

export default router;
