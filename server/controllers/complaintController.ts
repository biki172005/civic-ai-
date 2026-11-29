import { Response, NextFunction } from "express";
import { ComplaintService } from "../services/complaintService";
import { AuthenticatedRequest } from "../middleware/auth";
import { complaintRepo } from "../repositories/factory";

export class ComplaintController {
  static async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized" });

      const { title, description, category, department, priority, severity, score, language, pdfUrl } = req.body;
      if (!title || !description || !category || !department) {
        return res.status(400).json({ error: "Title, description, category, and department are required." });
      }

      const complaint = await ComplaintService.createComplaint(req.user.id, {
        title,
        description,
        category,
        department,
        priority,
        severity: Number(severity) || 5,
        complaint_score: Number(score) || 50,
        language: language || "english",
        generated_pdf_url: pdfUrl
      });

      return res.status(201).json(complaint);
    } catch (error) {
      next(error);
    }
  }

  static async list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized" });

      const complaints = await complaintRepo.findByUserId(req.user.id);
      return res.status(200).json(complaints);
    } catch (error) {
      next(error);
    }
  }

  static async getDetails(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized" });

      const complaint = await complaintRepo.findById(req.params.id);
      if (!complaint) {
        return res.status(404).json({ error: "Complaint not found." });
      }

      // Check authorization (Must be owner)
      if (complaint.user_id !== req.user.id) {
        return res.status(403).json({ error: "Forbidden. Access to this complaint is restricted." });
      }

      return res.status(200).json(complaint);
    } catch (error) {
      next(error);
    }
  }

  static async getTimeline(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized" });

      const complaint = await complaintRepo.findById(req.params.id);
      if (!complaint) {
        return res.status(404).json({ error: "Complaint not found." });
      }

      if (complaint.user_id !== req.user.id) {
        return res.status(403).json({ error: "Forbidden" });
      }

      const timeline = await ComplaintService.getComplaintTimeline(req.params.id);
      return res.status(200).json(timeline);
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized" });

      const existing = await complaintRepo.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({ error: "Complaint not found." });
      }
      if (existing.user_id !== req.user.id) {
        return res.status(403).json({ error: "Forbidden. You do not own this complaint." });
      }

      const { status, description } = req.body;
      if (!status || !description) {
        return res.status(400).json({ error: "Status and description are required." });
      }

      const updated = await ComplaintService.updateComplaintStatus(
        req.params.id,
        req.user.id,
        status,
        description
      );

      return res.status(200).json(updated);
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) return res.status(401).json({ error: "Unauthorized" });

      const complaint = await complaintRepo.findById(req.params.id);
      if (!complaint) return res.status(404).json({ error: "Complaint not found." });

      if (complaint.user_id !== req.user.id) return res.status(403).json({ error: "Forbidden" });

      await complaintRepo.delete(req.params.id);
      return res.status(200).json({ message: "Complaint successfully deleted." });
    } catch (error) {
      next(error);
    }
  }
}
