import { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/authService";
import { AuthenticatedRequest } from "../middleware/auth";
import { userRepo } from "../repositories/factory";
import { Logger } from "../logs/index";

export class AuthController {
  static async syncFirebaseUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { firebaseUid, email, name, profilePhoto, phone, location } = req.body;
      if (!firebaseUid || !email) {
        return res.status(400).json({ error: "Missing required fields: firebaseUid and email are mandatory." });
      }

      const ip = (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress;
      const userAgent = req.headers["user-agent"] || "";

      // Simple OS / Browser parsing for welcome alerts
      const isMobile = /Mobile|Android|iPhone/i.test(userAgent);
      const browser = /Chrome/i.test(userAgent) ? "Google Chrome" : /Safari/i.test(userAgent) ? "Safari" : "Web Browser";
      const os = isMobile ? "Mobile Device" : /Windows/i.test(userAgent) ? "Windows OS" : /Macintosh/i.test(userAgent) ? "macOS" : "Linux / Desktop";

      const session = await AuthService.loginWithFirebase(
        firebaseUid,
        email,
        name,
        profilePhoto,
        phone,
        ip,
        browser,
        os,
        location
      );

      return res.status(200).json(session);
    } catch (error) {
      next(error);
    }
  }

  static async loginAsGuest(req: Request, res: Response, next: NextFunction) {
    try {
      const ip = (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress;
      const userAgent = req.headers["user-agent"] || "";
      const isMobile = /Mobile|Android|iPhone/i.test(userAgent);
      const os = isMobile ? "Mobile Guest" : "Desktop Guest";

      const session = await AuthService.loginAsGuest(ip, "Guest Browser", os);
      return res.status(200).json(session);
    } catch (error) {
      next(error);
    }
  }

  static async getCurrentUser(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const user = await userRepo.findById(req.user.id);
      if (!user) {
        return res.status(404).json({ error: "User profile not found in database." });
      }

      return res.status(200).json(user);
    } catch (error) {
      next(error);
    }
  }
}
