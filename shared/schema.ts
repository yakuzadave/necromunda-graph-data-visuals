import { pgTable, text, serial, integer, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User table for authentication (if needed later)
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

// Data files uploaded by users
export const dataFiles = pgTable("data_files", {
  id: serial("id").primaryKey(),
  filename: text("filename").notNull(),
  fileType: text("file_type").notNull(), // json, csv, etc.
  userId: integer("user_id").references(() => users.id),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
  fileData: jsonb("file_data").notNull(), // The parsed JSON data
});

export const insertDataFileSchema = createInsertSchema(dataFiles).omit({
  id: true,
  uploadedAt: true,
});

// Saved views for users
export const savedViews = pgTable("saved_views", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  userId: integer("user_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  viewSettings: jsonb("view_settings").notNull(), // JSON with visualization settings
  dataFileId: integer("data_file_id").references(() => dataFiles.id),
});

export const insertSavedViewSchema = createInsertSchema(savedViews).omit({
  id: true,
  createdAt: true,
});

// Type definitions
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertDataFile = z.infer<typeof insertDataFileSchema>;
export type DataFile = typeof dataFiles.$inferSelect;

export type InsertSavedView = z.infer<typeof insertSavedViewSchema>;
export type SavedView = typeof savedViews.$inferSelect;

// Data models for Necromunda entities
export const necromundaNodeSchema = z.object({
  id: z.string(),
  type: z.string(), // gang, character, territory, etc.
  name: z.string(),
  properties: z.record(z.unknown()).optional(),
});

export const necromundaEdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  type: z.string(), // alliance, conflict, trade, etc.
  properties: z.record(z.unknown()).optional(),
});

export const necromundaGraphSchema = z.object({
  nodes: z.array(necromundaNodeSchema),
  edges: z.array(necromundaEdgeSchema),
});

export type NecromundaNode = z.infer<typeof necromundaNodeSchema>;
export type NecromundaEdge = z.infer<typeof necromundaEdgeSchema>;
export type NecromundaGraph = z.infer<typeof necromundaGraphSchema>;
