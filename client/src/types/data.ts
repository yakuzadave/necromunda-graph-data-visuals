import { NecromundaGraph, NecromundaNode, NecromundaEdge } from "@shared/schema";

// File upload types
export type UploadedFile = {
  id: string;
  name: string;
  type: string;
  size: number;
  data: any;
};

// View settings for graph visualization
export type GraphViewMode = "network" | "hierarchical" | "radial";

export type NodeSizeBy = "membersCount" | "territorySize" | "victoryPoints";

export type LinkThicknessBy = "battleCount" | "allianceStrength" | "tradeVolume";

export type ViewSettings = {
  viewMode: GraphViewMode;
  nodeSizeBy: NodeSizeBy;
  linkThicknessBy: LinkThicknessBy;
  showLabels: boolean;
  forcePhysics: boolean;
  zoomLevel: number;
};

// Filter types
export type GangType = {
  id: string;
  name: string;
  selected: boolean;
};

export type TimelineFilter = {
  startYear: string;
  endYear: string;
  currentValue: number;
};

export type BattleOutcomeFilter = "all" | "victories" | "defeats" | "draws";

export type Filters = {
  gangTypes: GangType[];
  timeline: TimelineFilter;
  battleOutcome: BattleOutcomeFilter;
};

// Saved view type
export type SavedView = {
  id: string;
  name: string;
  description: string;
  timestamp: string;
  viewSettings: ViewSettings;
  filters: Filters;
};

// Stats and charts data
export type BattleTimeline = {
  period: string;
  battles: number;
}[];

export type ResourceDistribution = {
  gang: string;
  percentage: number;
  color: string;
}[];

// Selected entity connection
export type Connection = {
  id: string;
  name: string;
  code: string;
  type: string;
  color: string;
  stats: string;
  relationship: number; // Positive or negative percentage
};

// Selected entity in graph
export type SelectedEntity = {
  id: string;
  name: string;
  type: string;
  power: number;
  description: string;
  territory: {
    sectors: number;
    percentage: number;
  };
  battles: {
    victories: number;
    defeats: number;
    draws: number;
  };
  connections: Connection[];
} | null;
