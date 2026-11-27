export enum ComplaintStatus {
  DRAFT = "Draft",
  PENDING = "Pending",
  IN_PROGRESS = "In Progress",
  RESOLVED = "Resolved",
  REJECTED = "Rejected"
}

export enum ComplaintPriority {
  LOW = "Low",
  MEDIUM = "Medium",
  HIGH = "High",
  EMERGENCY = "Emergency"
}

export enum NotificationType {
  SYSTEM = "system",
  ALERT = "alert",
  UPDATE = "update",
  SUCCESS = "success"
}

export enum DeliveryChannel {
  IN_APP = "in-app",
  EMAIL = "email",
  BOTH = "both"
}

export const CATEGORIES = [
  "Sanitation",
  "Electricity",
  "Water Supply & Drainage",
  "Roads & Infrastructure",
  "Cyber Crime",
  "Noise Pollution",
  "Consumer Dispute",
  "Other"
];
