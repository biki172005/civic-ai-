import dotenv from "dotenv";
import path from "path";

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "3000", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  jwtSecret: process.env.JWT_SECRET || "civicai-enterprise-jwt-super-secret-key-2026",
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || "civicai-enterprise-refresh-token-super-secret-key-2026",
  
  supabase: {
    url: process.env.SUPABASE_URL || "",
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  },
  
  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID || "",
    privateKey: (process.env.FIREBASE_PRIVATE_KEY || "").replace(/\\n/g, "\n"),
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL || "",
  },
  
  gemini: {
    apiKey: process.env.GEMINI_API_KEY || "",
  },
  
  adminEmail: process.env.ADMIN_EMAIL || "admin@civicai.gov",
  resendApiKey: process.env.RESEND_API_KEY || "",
  
  mapApiConfig: process.env.MAP_API_CONFIG || "",
  logLevel: process.env.LOG_LEVEL || "info",
  appUrl: process.env.APP_URL || "http://localhost:3000",
  awsRegion: process.env.AWS_REGION || "us-east-1"
};

// Check if critical configurations exist
export const hasSupabase = (): boolean => {
  return !!(config.supabase.url && config.supabase.serviceRoleKey);
};

export const hasFirebaseAdmin = (): boolean => {
  return !!(config.firebase.projectId && config.firebase.privateKey && config.firebase.clientEmail);
};
