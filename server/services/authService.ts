import jwt from "jsonwebtoken";
import { config } from "../config/index";
import { userRepo, auditRepo } from "../repositories/factory";
import { User } from "../models/index";
import { EmailService } from "./emailService";
import { NotificationService } from "./notificationService";
import { NotificationType } from "../constants/index";
import { Logger } from "../logs/index";

export interface UserSession {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export class AuthService {
  /**
   * Generates JWT Access and Refresh tokens
   */
  static generateTokens(user: User): { accessToken: string; refreshToken: string } {
    const accessToken = jwt.sign(
      { id: user.id, firebaseUid: user.firebase_uid, email: user.email },
      config.jwtSecret,
      { expiresIn: "1d" } // 1 day access token
    );

    const refreshToken = jwt.sign(
      { id: user.id },
      config.jwtRefreshSecret,
      { expiresIn: "7d" } // 7 days refresh token
    );

    return { accessToken, refreshToken };
  }

  /**
   * Core User Onboarding and Login Sync Flow
   */
  static async loginWithFirebase(
    firebaseUid: string,
    email: string,
    name: string,
    profilePhoto?: string,
    phone?: string,
    ip?: string,
    browser?: string,
    os?: string,
    location?: string
  ): Promise<UserSession> {
    try {
      let user = await userRepo.findByFirebaseUid(firebaseUid);
      const isNewUser = !user;
      const now = new Date().toISOString();

      if (isNewUser) {
        // Core Onboarding Flow
        Logger.info("AuthService", `Starting onboarding flow for new citizen: ${email}`);
        
        user = await userRepo.create({
          firebase_uid: firebaseUid,
          name: name || "Civic AI Citizen",
          email,
          profile_photo: profilePhoto,
          phone,
          preferred_language: "english",
          theme: "slate",
          last_login: now,
          login_count: 1
        });

        // 1. Create settings / notification preferences welcome notification
        await NotificationService.triggerNotification(
          user.id,
          "Welcome to CivicAI!",
          "Grievance portal initialized. Go to settings to set your preferences, language, or theme.",
          NotificationType.SUCCESS
        );

        // 2. Dispatch Welcome email alert to user & admin
        await EmailService.sendWelcomeEmail(user.name, user.email, ip, browser, os);

      } else {
        // Existing User: Update profile/metadata, increment login counter
        user = await userRepo.update(user.id, {
          name: name || user.name,
          profile_photo: profilePhoto || user.profile_photo,
          phone: phone || user.phone,
          login_count: user.login_count + 1,
          last_login: now
        });

        // Dispatch login alert email
        await EmailService.sendLoginAlert(user.name, user.email, user.login_count, ip, browser, os);
      }

      // 3. Create Audit Log for this login action
      await auditRepo.create({
        user_id: user.id,
        action: `User Login (${isNewUser ? "Registered/Onboarded" : "Authenticated"})`,
        ip_address: ip,
        browser,
        device: os,
        location
      });

      // 4. Generate JWT sessions
      const { accessToken, refreshToken } = this.generateTokens(user);

      return {
        user,
        accessToken,
        refreshToken
      };
    } catch (error) {
      Logger.error("AuthService", "Firebase authentication mapping failed", error);
      throw error;
    }
  }

  /**
   * Guest Login Flow (Guest Mode)
   */
  static async loginAsGuest(ip?: string, browser?: string, os?: string): Promise<UserSession> {
    const guestUid = `guest_${Math.random().toString(36).substring(2, 11)}`;
    const guestEmail = `${guestUid}@civicai.guest`;
    
    const user = await userRepo.create({
      firebase_uid: guestUid,
      name: "Guest Citizen",
      email: guestEmail,
      preferred_language: "english",
      theme: "slate",
      last_login: new Date().toISOString(),
      login_count: 1
    });

    await auditRepo.create({
      user_id: user.id,
      action: "Guest Mode Access",
      ip_address: ip,
      browser,
      device: os
    });

    const { accessToken, refreshToken } = this.generateTokens(user);

    return {
      user,
      accessToken,
      refreshToken
    };
  }

  /**
   * Validate session access token
   */
  static verifyToken(token: string): any {
    try {
      return jwt.verify(token, config.jwtSecret);
    } catch (e) {
      return null;
    }
  }
}
