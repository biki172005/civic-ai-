import { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/authService";
import { Logger } from "../logs/index";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    firebaseUid: string;
    email: string;
  };
}

export const authenticateJwt = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized. Missing or invalid Authorization header." });
  }

  const token = authHeader.split(" ")[1];
  const decoded = AuthService.verifyToken(token);
  if (!decoded) {
    return res.status(403).json({ error: "Forbidden. Access token expired or signature invalid." });
  }

  req.user = {
    id: decoded.id,
    firebaseUid: decoded.firebaseUid,
    email: decoded.email
  };
  
  next();
};
