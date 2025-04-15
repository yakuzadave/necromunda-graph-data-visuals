import { useEffect, useRef, useState } from "react";
import { NecromundaGraph, NecromundaNode } from "@shared/schema";
import { GraphViewMode, NodeSizeBy, LinkThicknessBy, ViewSettings } from "@/types/data";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

// Define types for Orb library
type OrbNode = any;
type OrbEdge = any;
type OrbEvent = any;

interface GraphVisualizationProps {
  graphData: NecromundaGraph | null;
  viewSettings: ViewSettings;
  onViewSettingsChange: (settings: ViewSettings) => void;
  onNodeSelect: (node: NecromundaNode | null) => void;
}

export function GraphVisualization({ 
  graphData, 
  viewSettings,
  onViewSettingsChange,
  onNodeSelect
}: GraphVisualizationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [orbInstance, setOrbInstance] = useState<any>(null);
  const [orbView, setOrbView] = useState<any>(null);
  
  // Initialize Orb visualization when component mounts
  useEffect(() => {
    if (!containerRef.current) return;
    
    // Dynamically import the Orb library to avoid SSR issues
    const initOrb = async () => {
      try {
        const orbModule = await import('@memgraph/orb');
        const { Orb } = orbModule;
        
        // Initialize Orb instance
        const orb = new Orb({
          // @ts-ignore - The type definition is incorrect, container is a valid property
          container: containerRef.current,
          backgroundColor: "#0a0a10",
          defaultNodeColor: "#8a4baf", // Primary neon purple
          defaultEdgeColor: "#3a2066",
          theme: "dark"
        });
        
        // Create an empty view
        // @ts-ignore - The type definition is missing this method
        const view = orb.createView();
        
        setOrbInstance(orb);
        setOrbView(view);
      } catch (e) {
        console.error("Error initializing Orb:", e);
      }
    };
    
    initOrb();
    
    // Cleanup on unmount
    return () => {
      if (orbInstance) {
        try {
          orbInstance.destroy();
        } catch (e) {
          console.error("Error destroying Orb instance:", e);
        }
      }
    };
  }, []);
  
  // Update the graph data when it changes
  useEffect(() => {
    if (!orbView || !graphData) return;
    
    try {
      // Clear existing data
      orbView.clear();
      
      // Add nodes
      graphData.nodes.forEach(node => {
        try {
          // Create a node
          const orbNode = orbView.addNode({
            id: node.id,
            label: node.name,
            data: {
              ...node.properties,
              type: node.type,
              faction: node.faction
            }
          });
          
          // Apply CSS styling based on node type and faction
          let cssClass = `node-${node.type}`;
          if (node.faction) {
            cssClass += ` faction-${node.faction.replace(/\s+/g, '')}`;
          }
          
          try {
            orbNode.classList.add(...cssClass.split(' '));
          } catch (e) {
            console.error("Error adding CSS class to node:", e);
          }
        } catch (e) {
          console.error("Error adding node:", e);
        }
      });
      
      // Add edges
      graphData.edges.forEach(edge => {
        try {
          // Create an edge
          const orbEdge = orbView.addEdge({
            id: edge.id,
            source: edge.source,
            target: edge.target,
            label: edge.type,
            data: edge.properties
          });
          
          // Apply CSS styling based on edge type
          try {
            orbEdge.classList.add(`edge-${edge.type}`);
          } catch (e) {
            console.error("Error adding CSS class to edge:", e);
          }
        } catch (e) {
          console.error("Error adding edge:", e);
        }
      });
      
      // Apply layout and render
      applyLayout(viewSettings.viewMode);
      applyNodeSizing(viewSettings.nodeSizeBy);
      applyEdgeSizing(viewSettings.linkThicknessBy);
      
      // Set up event listeners for node selection
      orbView.on("nodeClick", (event: any) => {
        const nodeId = event.node.id;
        const selectedNode = graphData.nodes.find(n => n.id === nodeId) || null;
        onNodeSelect(selectedNode);
      });
      
      orbView.on("backgroundClick", () => {
        onNodeSelect(null);
      });
      
      // Center the graph
      try {
        orbView.recenter();
      } catch (e) {
        console.error("Error recentering graph:", e);
      }
    } catch (e) {
      console.error("Error updating graph data:", e);
    }
  }, [graphData, orbView, onNodeSelect]);
  
  // Update visualization when settings change
  useEffect(() => {
    if (!orbView) return;
    
    try {
      applyLayout(viewSettings.viewMode);
      applyNodeSizing(viewSettings.nodeSizeBy);
      applyEdgeSizing(viewSettings.linkThicknessBy);
      
      // Toggle node labels
      try {
        const nodes = orbView.getNodes();
        nodes.forEach((node: any) => {
          node.setLabelVisibility(viewSettings.showLabels);
        });
      } catch (e) {
        console.error("Error toggling labels:", e);
      }
      
      // Toggle force physics
      try {
        if (viewSettings.forcePhysics) {
          orbView.startSimulation();
        } else {
          orbView.stopSimulation();
        }
      } catch (e) {
        console.error("Error toggling physics:", e);
      }
      
      // Set zoom level
      try {
        orbView.setZoom(viewSettings.zoomLevel);
      } catch (e) {
        console.error("Error setting zoom:", e);
      }
    } catch (e) {
      console.error("Error updating view settings:", e);
    }
  }, [viewSettings, orbView]);
  
  const applyLayout = (layoutType: GraphViewMode) => {
    if (!orbView) return;
    
    try {
      // Apply different layout configurations based on the selected mode
      switch (layoutType) {
        case "network":
          // Standard force-directed layout
          orbView.setSimulationSettings({
            enabled: true,
            alphaTarget: 0,
            alphaDecay: 0.02,
            forces: {
              center: { strength: 0.05 },
              charge: { strength: -120, distanceMax: 500 },
              link: { distance: 100, strength: 0.2 }
            }
          });
          break;
        case "hierarchical":
          // Layout with stronger vertical positioning
          orbView.setSimulationSettings({
            enabled: true,
            alphaTarget: 0,
            alphaDecay: 0.02,
            forces: {
              center: { strength: 0.1 },
              charge: { strength: -80, distanceMax: 300 },
              link: { distance: 80, strength: 0.5 },
              y: { strength: 0.2, y: (d: any) => d.depth * 100 }
            }
          });
          break;
        case "radial":
          // Radial layout
          orbView.setSimulationSettings({
            enabled: true,
            alphaTarget: 0,
            alphaDecay: 0.02,
            forces: {
              center: { strength: 0.5 },
              charge: { strength: -50, distanceMax: 500 },
              collide: { radius: 30, strength: 0.7 },
              radial: { strength: 0.5, radius: 200 }
            }
          });
          break;
      }
      
      // Restart simulation
      orbView.restartSimulation();
      
      // Recenter the graph
      setTimeout(() => {
        try {
          orbView.recenter();
        } catch (e) {
          console.error("Error recentering after layout change:", e);
        }
      }, 100);
    } catch (e) {
      console.error("Error applying layout:", e);
    }
  };
  
  const applyNodeSizing = (sizeBy: NodeSizeBy) => {
    if (!orbView || !graphData) return;
    
    try {
      // Map nodes based on the selected sizing property
      const nodeSizes = new Map();
      
      graphData.nodes.forEach(node => {
        let size = 20; // Default size
        
        if (node.properties) {
          switch (sizeBy) {
            case "membersCount":
              size = node.properties.membersCount ? parseInt(node.properties.membersCount as string) : 20;
              break;
            case "territorySize":
              size = node.properties.territorySize ? parseInt(node.properties.territorySize as string) : 20;
              break;
            case "victoryPoints":
              size = node.properties.victoryPoints ? parseInt(node.properties.victoryPoints as string) : 20;
              break;
          }
        }
        
        // Scale the size appropriately (min 10, max 50)
        const scaledSize = Math.max(10, Math.min(50, size));
        nodeSizes.set(node.id, scaledSize);
      });
      
      // Apply sizes to nodes
      try {
        const nodes = orbView.getNodes();
        nodes.forEach((node: any) => {
          const size = nodeSizes.get(node.id) || 20;
          node.setSize(size);
        });
      } catch (e) {
        console.error("Error applying node sizes:", e);
      }
    } catch (e) {
      console.error("Error in node sizing:", e);
    }
  };
  
  const applyEdgeSizing = (thicknessBy: LinkThicknessBy) => {
    if (!orbView || !graphData) return;
    
    try {
      // Map edges based on the selected thickness property
      const edgeThicknesses = new Map();
      
      graphData.edges.forEach(edge => {
        let thickness = 1; // Default thickness
        
        if (edge.properties) {
          switch (thicknessBy) {
            case "battleCount":
              thickness = edge.properties.battleCount ? parseInt(edge.properties.battleCount as string) : 1;
              break;
            case "allianceStrength":
              thickness = edge.properties.allianceStrength ? parseInt(edge.properties.allianceStrength as string) : 1;
              break;
            case "tradeVolume":
              thickness = edge.properties.tradeVolume ? parseInt(edge.properties.tradeVolume as string) : 1;
              break;
          }
        }
        
        // Scale the thickness appropriately (min 1, max 10)
        const scaledThickness = Math.max(1, Math.min(10, thickness));
        edgeThicknesses.set(edge.id, scaledThickness);
      });
      
      // Apply thickness to edges
      try {
        const edges = orbView.getEdges();
        edges.forEach((edge: any) => {
          const thickness = edgeThicknesses.get(edge.id) || 1;
          edge.setWidth(thickness);
        });
      } catch (e) {
        console.error("Error applying edge thicknesses:", e);
      }
    } catch (e) {
      console.error("Error in edge sizing:", e);
    }
  };
  
  const handleViewModeChange = (value: string) => {
    onViewSettingsChange({
      ...viewSettings,
      viewMode: value as GraphViewMode
    });
  };
  
  const handleNodeSizeChange = (value: string) => {
    onViewSettingsChange({
      ...viewSettings,
      nodeSizeBy: value as NodeSizeBy
    });
  };
  
  const handleLinkThicknessChange = (value: string) => {
    onViewSettingsChange({
      ...viewSettings,
      linkThicknessBy: value as LinkThicknessBy
    });
  };
  
  const centerView = () => {
    if (!orbView) return;
    
    try {
      orbView.recenter();
    } catch (e) {
      console.error("Error centering view:", e);
    }
  };
  
  const zoomIn = () => {
    if (!orbView) return;
    
    const newZoom = Math.min(2.0, viewSettings.zoomLevel + 0.2);
    onViewSettingsChange({
      ...viewSettings,
      zoomLevel: newZoom
    });
    
    try {
      orbView.setZoom(newZoom);
    } catch (e) {
      console.error("Error zooming in:", e);
    }
  };
  
  const zoomOut = () => {
    if (!orbView) return;
    
    const newZoom = Math.max(0.2, viewSettings.zoomLevel - 0.2);
    onViewSettingsChange({
      ...viewSettings,
      zoomLevel: newZoom
    });
    
    try {
      orbView.setZoom(newZoom);
    } catch (e) {
      console.error("Error zooming out:", e);
    }
  };
  
  const toggleLabels = () => {
    onViewSettingsChange({
      ...viewSettings,
      showLabels: !viewSettings.showLabels
    });
  };
  
  const toggleForcePhysics = () => {
    onViewSettingsChange({
      ...viewSettings,
      forcePhysics: !viewSettings.forcePhysics
    });
  };
  
  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    
    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
    
    setIsFullscreen(!isFullscreen);
  };
  
  return (
    <div className="space-y-6">
      <div className="bg-dark-surface p-4 rounded-lg neon-border">
        <div className="flex flex-wrap gap-3 mb-3">
          <div>
            <Label className="block text-slate-300 text-xs mb-1">View Mode</Label>
            <Select value={viewSettings.viewMode} onValueChange={handleViewModeChange}>
              <SelectTrigger className="bg-dark border border-dark-border text-slate-300 rounded-md py-1 px-2 text-sm w-40">
                <SelectValue placeholder="Select layout" />
              </SelectTrigger>
              <SelectContent className="bg-dark border border-dark-border">
                <SelectItem value="network">Network</SelectItem>
                <SelectItem value="hierarchical">Hierarchical</SelectItem>
                <SelectItem value="radial">Radial</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="block text-slate-300 text-xs mb-1">Node Size By</Label>
            <Select value={viewSettings.nodeSizeBy} onValueChange={handleNodeSizeChange}>
              <SelectTrigger className="bg-dark border border-dark-border text-slate-300 rounded-md py-1 px-2 text-sm w-40">
                <SelectValue placeholder="Select size property" />
              </SelectTrigger>
              <SelectContent className="bg-dark border border-dark-border">
                <SelectItem value="membersCount">Members Count</SelectItem>
                <SelectItem value="territorySize">Territory Size</SelectItem>
                <SelectItem value="victoryPoints">Victory Points</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="block text-slate-300 text-xs mb-1">Link Thickness By</Label>
            <Select value={viewSettings.linkThicknessBy} onValueChange={handleLinkThicknessChange}>
              <SelectTrigger className="bg-dark border border-dark-border text-slate-300 rounded-md py-1 px-2 text-sm w-40">
                <SelectValue placeholder="Select thickness property" />
              </SelectTrigger>
              <SelectContent className="bg-dark border border-dark-border">
                <SelectItem value="battleCount">Battle Count</SelectItem>
                <SelectItem value="allianceStrength">Alliance Strength</SelectItem>
                <SelectItem value="tradeVolume">Trade Volume</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="bg-dark hover:bg-dark-border text-slate-300 px-2 py-1 rounded text-sm"
            onClick={centerView}
            title="Center View"
          >
            <i className="ri-focus-3-line"></i>
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="bg-dark hover:bg-dark-border text-slate-300 px-2 py-1 rounded text-sm"
            onClick={zoomIn}
            title="Zoom In"
          >
            <i className="ri-zoom-in-line"></i>
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="bg-dark hover:bg-dark-border text-slate-300 px-2 py-1 rounded text-sm"
            onClick={zoomOut}
            title="Zoom Out"
          >
            <i className="ri-zoom-out-line"></i>
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className={cn(
              "bg-dark hover:bg-dark-border text-slate-300 px-2 py-1 rounded text-sm",
              viewSettings.showLabels && "bg-dark-border"
            )}
            onClick={toggleLabels}
            title="Toggle Labels"
          >
            <i className="ri-price-tag-3-line"></i>
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className={cn(
              "bg-dark hover:bg-dark-border text-slate-300 px-2 py-1 rounded text-sm",
              viewSettings.forcePhysics && "bg-dark-border"
            )}
            onClick={toggleForcePhysics}
            title="Toggle Force Physics"
          >
            <i className="ri-anchor-line"></i>
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="bg-dark hover:bg-dark-border text-slate-300 px-2 py-1 rounded text-sm"
            onClick={toggleFullscreen}
            title="Toggle Fullscreen"
          >
            <i className="ri-fullscreen-line"></i>
          </Button>
        </div>
      </div>
      
      <div 
        ref={containerRef}
        className="orb-container"
        data-testid="orb-container"
      >
        {!graphData && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <p className="text-slate-300 neon-text font-orbitron text-xl mb-2">
                NECROMUNDA HIVE NETWORK
              </p>
              <p className="text-slate-400">
                {isFullscreen ? "No data loaded" : "Load gang data to visualize the hive network"}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}