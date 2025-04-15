import { 
  users, type User, type InsertUser,
  dataFiles, type DataFile, type InsertDataFile,
  savedViews, type SavedView, type InsertSavedView
} from "@shared/schema";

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
    const file: DataFile = { 
      ...insertFile, 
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
    const view: SavedView = { 
      ...insertView, 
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

export const storage = new MemStorage();
