import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import { Logger } from "../logs/index";

// On Vercel serverless functions, process.cwd() is read-only; use os.tmpdir() when VERCEL is set.
const DB_FILE = process.env.VERCEL
  ? path.join(os.tmpdir(), "civicai-db.json")
  : path.join(process.cwd(), "server", "database", "db.json");

interface LocalSchema {
  users: any[];
  complaints: any[];
  complaintTimeline: any[];
  chatHistory: any[];
  departments: any[];
  notifications: any[];
  feedback: any[];
  auditLogs: any[];
  savedDrafts: any[];
}

const initialDb: LocalSchema = {
  users: [],
  complaints: [],
  complaintTimeline: [],
  chatHistory: [],
  departments: [
    {
      id: "dept-1",
      department_name: "Municipal Corporation Sanitation Division",
      description: "Responsible for waste collection, public cleaning, sewage clearance and sanitation.",
      email: "sanitation@civicai.gov",
      phone: "+91-11-23456789",
      address: "Civic Centre, Minto Road, New Delhi",
      office_hours: "9:30 AM to 5:00 PM, Monday to Saturday",
      latitude: 28.6219,
      longitude: 77.2289
    },
    {
      id: "dept-2",
      department_name: "Public Works Department (PWD) Roads & Infrastructure",
      description: "Handles road construction, potholes patching, street furniture, and flyovers maintenance.",
      email: "roads@civicai.gov",
      phone: "+91-11-98765432",
      address: "PWD Headquarters, ITO, New Delhi",
      office_hours: "9:00 AM to 5:30 PM, Monday to Friday",
      latitude: 28.6289,
      longitude: 77.2422
    },
    {
      id: "dept-3",
      department_name: "State Electricity Distribution Board",
      description: "Responsible for electric grids, live wires, street lights repair, and domestic supply safety.",
      email: "power@civicai.gov",
      phone: "+91-11-55667788",
      address: "Shakti Bhawan, Nehru Place, New Delhi",
      office_hours: "24/7 Helpline, Counter: 10:00 AM to 4:00 PM",
      latitude: 28.5494,
      longitude: 77.2520
    }
  ],
  notifications: [],
  feedback: [],
  auditLogs: [],
  savedDrafts: []
};

export class LocalDb {
  private static data: LocalSchema | null = null;

  private static init() {
    if (this.data) return;

    try {
      const dir = path.dirname(DB_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      if (!fs.existsSync(DB_FILE)) {
        fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), "utf-8");
        this.data = JSON.parse(JSON.stringify(initialDb));
        Logger.info("LocalDb", "Initialized fresh db.json database file.");
      } else {
        const fileContent = fs.readFileSync(DB_FILE, "utf-8");
        this.data = JSON.parse(fileContent);
        Logger.info("LocalDb", "Loaded existing db.json database.");
      }
    } catch (error) {
      Logger.error("LocalDb", "Failed to initialize db.json database", error);
      this.data = JSON.parse(JSON.stringify(initialDb));
    }
  }

  private static save() {
    if (!this.data) return;
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), "utf-8");
    } catch (error) {
      Logger.error("LocalDb", "Failed to write database updates to disk", error);
    }
  }

  static getCollection<T extends keyof LocalSchema>(collectionName: T): LocalSchema[T] {
    this.init();
    return this.data ? this.data[collectionName] : [];
  }

  static saveCollection<T extends keyof LocalSchema>(collectionName: T, items: any[]) {
    this.init();
    if (this.data) {
      this.data[collectionName] = items;
      this.save();
    }
  }

  static generateUuid(): string {
    return crypto.randomUUID();
  }
}
