import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import fs from "fs";
import path from "path";
import { z } from "zod";
import { insertDataFileSchema, necromundaGraphSchema } from "@shared/schema";
import { ZodError } from "zod";
import { parseCypherFile, extractGraphStats } from "./utils/cypherParser";

// Set up multer for file uploads
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // API endpoints
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });
  
  // File upload endpoint
  app.post("/api/files/upload", upload.single("file"), async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      const fileBuffer = req.file.buffer;
      const fileType = path.extname(req.file.originalname).toLowerCase();
      
      // Parse the file based on type
      let parsedData;
      let stats = null;
      
      if (fileType === ".json") {
        try {
          const jsonData = JSON.parse(fileBuffer.toString());
          
          // Validate with Zod schema
          const validatedData = necromundaGraphSchema.parse(jsonData);
          parsedData = validatedData;
          stats = extractGraphStats(parsedData);
        } catch (error) {
          if (error instanceof ZodError) {
            return res.status(400).json({ 
              message: "Invalid JSON graph format", 
              errors: error.errors 
            });
          } else {
            return res.status(400).json({ message: "Invalid JSON format" });
          }
        }
      } else if (fileType === ".cypherl" || fileType === ".cyp" || req.file.originalname.includes("memgraph-export")) {
        // Parse Cypher file
        try {
          const cypherContent = fileBuffer.toString();
          parsedData = parseCypherFile(cypherContent);
          stats = extractGraphStats(parsedData);
        } catch (error) {
          console.error("Error parsing Cypher file:", error);
          return res.status(400).json({ 
            message: "Error parsing Cypher file. Make sure it's a valid Memgraph export.",
            error: error instanceof Error ? error.message : "Unknown error"
          });
        }
      } else if (fileType === ".csv") {
        // Parse CSV file
        // This would be more complex in a real implementation
        return res.status(400).json({ message: "CSV parsing not implemented in this example" });
      } else {
        return res.status(400).json({ 
          message: "Unsupported file type. Please upload JSON, Cypher (.cypherl), or CSV files."
        });
      }
      
      // In a real app with authentication, we would store the file in the database
      // const userId = req.user?.id; // Would come from auth middleware
      
      // For this example, we'll just return the parsed data
      // const storedFile = await storage.createDataFile({
      //   filename: req.file.originalname,
      //   fileType: fileType.replace(".", ""),
      //   userId: userId,
      //   fileData: parsedData
      // });
      
      return res.status(200).json({ 
        message: "File uploaded and parsed successfully", 
        id: Date.now().toString(), // Mock ID
        parsedData 
      });
      
    } catch (error) {
      console.error("File upload error:", error);
      return res.status(500).json({ message: "File upload failed" });
    }
  });
  
  // Get all data files (would be restricted by user in a real app)
  app.get("/api/files", async (req, res) => {
    try {
      // In a real app with auth
      // const userId = req.user?.id;
      // const files = await storage.getDataFilesByUserId(userId);
      
      res.json({ files: [] });
    } catch (error) {
      console.error("Error fetching files:", error);
      res.status(500).json({ message: "Failed to fetch files" });
    }
  });
  
  // Delete a file
  app.delete("/api/files/:id", async (req, res) => {
    try {
      const fileId = parseInt(req.params.id);
      
      // Check if file exists and belongs to user
      // const file = await storage.getDataFile(fileId);
      // if (!file || file.userId !== req.user?.id) {
      //   return res.status(404).json({ message: "File not found" });
      // }
      
      // const deleted = await storage.deleteDataFile(fileId);
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting file:", error);
      res.status(500).json({ message: "Failed to delete file" });
    }
  });
  
  // Saved views endpoints
  app.get("/api/views", async (req, res) => {
    try {
      // const userId = req.user?.id;
      // const views = await storage.getSavedViewsByUserId(userId);
      
      res.json({ views: [] });
    } catch (error) {
      console.error("Error fetching views:", error);
      res.status(500).json({ message: "Failed to fetch saved views" });
    }
  });
  
  app.post("/api/views", async (req, res) => {
    try {
      // Validation would be handled with Zod schema
      // const userId = req.user?.id;
      // const newView = await storage.createSavedView({
      //   ...req.body,
      //   userId
      // });
      
      res.status(201).json({ id: Date.now().toString() });
    } catch (error) {
      console.error("Error creating view:", error);
      res.status(500).json({ message: "Failed to save view" });
    }
  });
  
  app.put("/api/views/:id", async (req, res) => {
    try {
      const viewId = parseInt(req.params.id);
      
      // Check ownership
      // const existingView = await storage.getSavedView(viewId);
      // if (!existingView || existingView.userId !== req.user?.id) {
      //   return res.status(404).json({ message: "View not found" });
      // }
      
      // const updatedView = await storage.updateSavedView(viewId, req.body);
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating view:", error);
      res.status(500).json({ message: "Failed to update view" });
    }
  });
  
  app.delete("/api/views/:id", async (req, res) => {
    try {
      const viewId = parseInt(req.params.id);
      
      // Check ownership
      // const existingView = await storage.getSavedView(viewId);
      // if (!existingView || existingView.userId !== req.user?.id) {
      //   return res.status(404).json({ message: "View not found" });
      // }
      
      // const deleted = await storage.deleteSavedView(viewId);
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting view:", error);
      res.status(500).json({ message: "Failed to delete view" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
