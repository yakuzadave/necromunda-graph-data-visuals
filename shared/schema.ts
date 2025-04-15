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
  type: z.string(), // Ganger, Gang, Weapon, Scenario, etc.
  name: z.string(),
  category: z.string().optional(), // For categorization within type (e.g., Leader, Champion)
  faction: z.string().optional(), // House Escher, Cawdor, Delaque, Van Saar, etc.
  properties: z.record(z.unknown()).optional(), // Additional properties like stats
});

export const necromundaEdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  type: z.string(), // BELONGS_TO, EQUIPPED_WITH, FOUGHT_IN, etc.
  weight: z.number().optional(), // For relationship strength visualization
  properties: z.record(z.unknown()).optional(),
});

export const necromundaGraphSchema = z.object({
  nodes: z.array(necromundaNodeSchema),
  edges: z.array(necromundaEdgeSchema),
});

// Specific schemas for different node types
export const gangerSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.literal("Ganger"),
  faction: z.string(),
  ganger_type: z.string(),
  weapon_skill: z.number().optional(),
  ballistic_skill: z.number().optional(),
  strength: z.number().optional(),
  toughness: z.number().optional(),
  wounds: z.number().optional(),
  initiative: z.number().optional(),
  attacks: z.number().optional(),
  leadership: z.number().optional(),
  cool: z.number().optional(),
  willpower: z.number().optional(),
  intelligence: z.number().optional(),
  skills: z.array(z.string()).optional(),
  abilities: z.array(z.string()).optional(),
  equipment: z.array(z.string()).optional(),
  experience: z.number().optional(),
  credits: z.number().optional(),
  status: z.enum(['Active', 'Injured', 'Dead', 'Captured']).optional(),
  description: z.string().optional(),
});

export const gangSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.literal("Gang"),
  faction: z.string(),
  territory_size: z.number().optional(),
  reputation: z.number().optional(),
  wealth: z.number().optional(),
  member_count: z.number().optional(),
  victory_points: z.number().optional(),
  resources: z.number().optional(),
  influence: z.number().optional(),
  allies: z.array(z.string()).optional(),
  enemies: z.array(z.string()).optional(),
  description: z.string().optional(),
  founded: z.string().optional(),
});

export const weaponSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.literal("Weapon"),
  category: z.string().optional(),
  range_short: z.number().optional(),
  range_long: z.number().optional(),
  accuracy_short: z.number().optional(),
  accuracy_long: z.number().optional(),
  strength: z.number().optional(),
  damage: z.number().optional(),
  ap: z.number().optional(),
  traits: z.array(z.string()).optional(),
  ammo_type: z.string().optional(),
  cost: z.number().optional(),
  rarity: z.string().optional(),
  description: z.string().optional(),
});

export const scenarioSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.literal("Scenario"),
  battle_type: z.string().optional(),
  source: z.string().optional(),
  tags: z.array(z.string()).optional(),
  victory_conditions: z.array(z.string()).optional(),
  setup: z.string().optional(),
  rewards: z.string().optional(),
  description: z.string().optional(),
  duration: z.string().optional(),
});

export const territorySchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.literal("Territory"),
  sector: z.string().optional(),
  level: z.number().optional(),
  resource_type: z.string().optional(),
  resource_quantity: z.number().optional(),
  controlled_by: z.string().optional(),
  special_rules: z.array(z.string()).optional(),
  description: z.string().optional(),
  hazards: z.array(z.string()).optional(),
});

export type NecromundaNode = z.infer<typeof necromundaNodeSchema>;
export type NecromundaEdge = z.infer<typeof necromundaEdgeSchema>;
export type NecromundaGraph = z.infer<typeof necromundaGraphSchema>;
export type Ganger = z.infer<typeof gangerSchema>;
export type Gang = z.infer<typeof gangSchema>;
export type Weapon = z.infer<typeof weaponSchema>;
export type Scenario = z.infer<typeof scenarioSchema>;
export type Territory = z.infer<typeof territorySchema>;
