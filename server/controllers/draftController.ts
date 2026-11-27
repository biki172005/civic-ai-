import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import { draftRepo } from "../repositories/factory";

export class DraftController {
  static async getDraft(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized" });

      const draft = await draftRepo.findByUserId(req.user.id);
      return res.status(200).json(draft || { draft_data: null });
    } catch (error) {
      next(error);
    }
  }

  static async saveDraft(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized" });

      const { draftData } = req.body;
      if (!draftData) {
        return res.status(400).json({ error: "Draft data is required." });
      }

      const draft = await draftRepo.upsert(req.user.id, draftData);
      return res.status(200).json(draft);
    } catch (error) {
      next(error);
    }
  }
}
