import { 
  users, type User, type InsertUser,
  dataFiles, type DataFile, type InsertDataFile,
  savedViews, type SavedView, type InsertSavedView
} from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

// Storage interface for the application
export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Data file methods
  getDataFile(id: number): Promise<DataFile | undefined>;
  getDataFilesByUserId(userId: number): Promise<DataFile[]>;
  createDataFile(file: InsertDataFile): Promise<DataFile>;
  deleteDataFile(id: number): Promise<boolean>;
  
  // Saved view methods
  getSavedView(id: number): Promise<SavedView | undefined>;
  getSavedViewsByUserId(userId: number): Promise<SavedView[]>;
  createSavedView(view: InsertSavedView): Promise<SavedView>;
  updateSavedView(id: number, view: Partial<InsertSavedView>): Promise<SavedView | undefined>;
  deleteSavedView(id: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private dataFiles: Map<number, DataFile>;
  private savedViews: Map<number, SavedView>;
  
  private userIdCounter: number;
  private dataFileIdCounter: number;
  private savedViewIdCounter: number;

  constructor() {
    this.users = new Map();
    this.dataFiles = new Map();
    this.savedViews = new Map();
    
    this.userIdCounter = 1;
    this.dataFileIdCounter = 1;
    this.savedViewIdCounter = 1;
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userIdCounter++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }
  
  // Data file methods
  async getDataFile(id: number): Promise<DataFile | undefined> {
    return this.dataFiles.get(id);
  }
  
  async getDataFilesByUserId(userId: number): Promise<DataFile[]> {
    return Array.from(this.dataFiles.values()).filter(
      (file) => file.userId === userId,
    );
  }
  
  async createDataFile(insertFile: InsertDataFile): Promise<DataFile> {
    const id = this.dataFileIdCounter++;
    const now = new Date();
    
    // Ensure userId is never undefined
    const fileWithValidUserId = {
      ...insertFile,
      userId: insertFile.userId || null
    };
    
    const file: DataFile = { 
      ...fileWithValidUserId, 
      id, 
      uploadedAt: now 
    };
    
    this.dataFiles.set(id, file);
    return file;
  }
  
  async deleteDataFile(id: number): Promise<boolean> {
    return this.dataFiles.delete(id);
  }
  
  // Saved view methods
  async getSavedView(id: number): Promise<SavedView | undefined> {
    return this.savedViews.get(id);
  }
  
  async getSavedViewsByUserId(userId: number): Promise<SavedView[]> {
    return Array.from(this.savedViews.values()).filter(
      (view) => view.userId === userId,
    );
  }
  
  async createSavedView(insertView: InsertSavedView): Promise<SavedView> {
    const id = this.savedViewIdCounter++;
    const now = new Date();
    
    // Ensure userId and other nullable fields are never undefined
    const viewWithValidFields = {
      ...insertView,
      userId: insertView.userId || null,
      description: insertView.description || null,
      dataFileId: insertView.dataFileId || null
    };
    
    const view: SavedView = { 
      ...viewWithValidFields, 
      id, 
      createdAt: now 
    };
    
    this.savedViews.set(id, view);
    return view;
  }
  
  async updateSavedView(id: number, updateData: Partial<InsertSavedView>): Promise<SavedView | undefined> {
    const existingView = this.savedViews.get(id);
    
    if (!existingView) {
      return undefined;
    }
    
    const updatedView: SavedView = { 
      ...existingView, 
      ...updateData 
    };
    
    this.savedViews.set(id, updatedView);
    return updatedView;
  }
  
  async deleteSavedView(id: number): Promise<boolean> {
    return this.savedViews.delete(id);
  }
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }
  
  // Data file methods
  async getDataFile(id: number): Promise<DataFile | undefined> {
    const [file] = await db.select().from(dataFiles).where(eq(dataFiles.id, id));
    return file || undefined;
  }
  
  async getDataFilesByUserId(userId: number): Promise<DataFile[]> {
    return await db.select().from(dataFiles).where(eq(dataFiles.userId, userId));
  }
  
  async createDataFile(insertFile: InsertDataFile): Promise<DataFile> {
    // Ensure userId is never undefined
    const fileWithValidUserId = {
      ...insertFile,
      userId: insertFile.userId || null
    };
    
    const [file] = await db
      .insert(dataFiles)
      .values(fileWithValidUserId)
      .returning();
    return file;
  }
  
  async deleteDataFile(id: number): Promise<boolean> {
    const result = await db
      .delete(dataFiles)
      .where(eq(dataFiles.id, id))
      .returning({ id: dataFiles.id });
      
    return result.length > 0;
  }
  
  // Saved view methods
  async getSavedView(id: number): Promise<SavedView | undefined> {
    const [view] = await db.select().from(savedViews).where(eq(savedViews.id, id));
    return view || undefined;
  }
  
  async getSavedViewsByUserId(userId: number): Promise<SavedView[]> {
    return await db.select().from(savedViews).where(eq(savedViews.userId, userId));
  }
  
  async createSavedView(insertView: InsertSavedView): Promise<SavedView> {
    // Ensure userId and other nullable fields are never undefined
    const viewWithValidFields = {
      ...insertView,
      userId: insertView.userId || null,
      description: insertView.description || null,
      dataFileId: insertView.dataFileId || null
    };
    
    const [view] = await db
      .insert(savedViews)
      .values(viewWithValidFields)
      .returning();
    return view;
  }
  
  async updateSavedView(id: number, updateData: Partial<InsertSavedView>): Promise<SavedView | undefined> {
    const [updatedView] = await db
      .update(savedViews)
      .set(updateData)
      .where(eq(savedViews.id, id))
      .returning();
      
    return updatedView || undefined;
  }
  
  async deleteSavedView(id: number): Promise<boolean> {
    const result = await db
      .delete(savedViews)
      .where(eq(savedViews.id, id))
      .returning({ id: savedViews.id });
      
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();