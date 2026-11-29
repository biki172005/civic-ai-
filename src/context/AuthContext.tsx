import React, { createContext, useContext, useState, useEffect } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User as FirebaseUser
} from "firebase/auth";
import { auth, googleProvider } from "../lib/firebase";

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  phone: string;
  sector: string;
  role: string;
  loginCount: number;
  lastLogin: string;
  isGuest: boolean;
}

export interface AuthContextType {
  currentUser: UserProfile | null;
  loading: boolean;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, name: string) => Promise<void>;
  loginAsGuest: () => void;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Clear legacy/old hardcoded demo profile key
  useEffect(() => {
    try {
      localStorage.removeItem("civicai_profile");
    } catch (e) {
      console.error("Failed to clear old demo profile from localStorage:", e);
    }
  }, []);

  // Update localStorage helper
  const syncToLocalStorage = (user: UserProfile | null) => {
    try {
      if (user) {
        localStorage.setItem("civicai_uid", user.uid);
        localStorage.setItem("civicai_displayName", user.displayName);
        localStorage.setItem("civicai_email", user.email);
        localStorage.setItem("civicai_photoURL", user.photoURL);
        localStorage.setItem("civicai_phone", user.phone);
        localStorage.setItem("civicai_sector", user.sector);
        localStorage.setItem("civicai_is_guest", user.isGuest ? "true" : "false");
        localStorage.setItem("civicai_role", user.role);
        localStorage.setItem("civicai_login_count", String(user.loginCount));
        localStorage.setItem("civicai_last_login", user.lastLogin);
      } else {
        localStorage.removeItem("civicai_uid");
        localStorage.removeItem("civicai_displayName");
        localStorage.removeItem("civicai_email");
        localStorage.removeItem("civicai_photoURL");
        localStorage.removeItem("civicai_phone");
        localStorage.removeItem("civicai_sector");
        localStorage.removeItem("civicai_is_guest");
        localStorage.removeItem("civicai_role");
        localStorage.removeItem("civicai_login_count");
        localStorage.removeItem("civicai_last_login");
      }
    } catch (e) {
      console.error("localStorage sync error:", e);
    }
  };

  // Restore user session from localStorage if Firebase is still loading/offline
  useEffect(() => {
    try {
      const uid = localStorage.getItem("civicai_uid");
      const displayName = localStorage.getItem("civicai_displayName");
      const email = localStorage.getItem("civicai_email");
      const photoURL = localStorage.getItem("civicai_photoURL") || "";
      const phone = localStorage.getItem("civicai_phone") || "";
      const sector = localStorage.getItem("civicai_sector") || "Central Civil Lines";
      const isGuest = localStorage.getItem("civicai_is_guest") === "true";
      const role = localStorage.getItem("civicai_role") || (isGuest ? "Guest Citizen" : "Verified Citizen");
      const loginCount = Number(localStorage.getItem("civicai_login_count") || "1");
      const lastLogin = localStorage.getItem("civicai_last_login") || new Date().toISOString();

      if (uid && email) {
        const restoredProfile: UserProfile = {
          uid,
          displayName: displayName || email.split("@")[0],
          email,
          photoURL,
          phone,
          sector,
          role,
          loginCount,
          lastLogin,
          isGuest,
        };
        setCurrentUser(restoredProfile);
      }
    } catch (e) {
      console.error("Failed to restore session from localStorage:", e);
    }
  }, []);

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Retrieve or increment login metrics securely
        let count = 1;
        try {
          const storedUid = localStorage.getItem("civicai_uid");
          const storedCount = localStorage.getItem("civicai_login_count");
          if (storedUid === firebaseUser.uid && storedCount) {
            count = Number(storedCount);
          } else {
            // New login session
            count = Number(storedCount || "0") + 1;
          }
        } catch (e) {
          console.error(e);
        }

        const email = firebaseUser.email || "";
        const displayName = firebaseUser.displayName || email.split("@")[0] || "Verified Citizen";

        const profile: UserProfile = {
          uid: firebaseUser.uid,
          displayName,
          email,
          photoURL: firebaseUser.photoURL || "",
          phone: localStorage.getItem("civicai_phone") || "",
          sector: localStorage.getItem("civicai_sector") || "Central Civil Lines",
          role: "Verified Citizen",
          loginCount: count,
          lastLogin: new Date().toISOString(),
          isGuest: false,
        };

        setCurrentUser(profile);
        syncToLocalStorage(profile);
      } else {
        // Preserve guest and local simulated email sessions across reload
        const isGuest = localStorage.getItem("civicai_is_guest") === "true";
        const storedUid = localStorage.getItem("civicai_uid") || "";
        const isLocalEmailSession = storedUid.startsWith("custom_user_");
        if (!isGuest && !isLocalEmailSession) {
          setCurrentUser(null);
          syncToLocalStorage(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Google Sign-In Context Error:", error);
      throw error;
    }
  };

  const loginWithEmail = async (email: string, name: string) => {
    // Standard credential matching user profile
    const count = Number(localStorage.getItem("civicai_login_count") || "0") + 1;
    const profile: UserProfile = {
      uid: `custom_user_${Date.now()}`,
      displayName: name || email.split("@")[0],
      email,
      photoURL: "",
      phone: "",
      sector: "Central Civil Lines",
      role: "Verified Citizen",
      loginCount: count,
      lastLogin: new Date().toISOString(),
      isGuest: false,
    };
    setCurrentUser(profile);
    syncToLocalStorage(profile);
  };

  const loginAsGuest = () => {
    const count = Number(localStorage.getItem("civicai_login_count") || "0") + 1;
    const profile: UserProfile = {
      uid: "guest_sandbox_session",
      displayName: "Guest Citizen",
      email: "guest@civicai.org",
      photoURL: "",
      phone: "",
      sector: "Central Civil Lines",
      role: "Guest Citizen",
      loginCount: count,
      lastLogin: new Date().toISOString(),
      isGuest: true,
    };
    setCurrentUser(profile);
    syncToLocalStorage(profile);
  };

  const logout = async () => {
    await signOut(auth);
    setCurrentUser(null);
    syncToLocalStorage(null);
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setCurrentUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...updates };
      syncToLocalStorage(updated);
      return updated;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        loading,
        loginWithGoogle,
        loginWithEmail,
        loginAsGuest,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
