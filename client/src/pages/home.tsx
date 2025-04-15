import { useState, useEffect } from "react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Sidebar } from "@/components/layout/sidebar";
import { MainContent } from "@/components/layout/main-content";
import { 
  UploadedFile, 
  Filters, 
  GraphViewMode, 
  NodeSizeBy, 
  LinkThicknessBy, 
  ViewSettings,
  SavedView,
  SelectedEntity,
  BattleTimeline,
  ResourceDistribution
} from "@/types/data";
import { NecromundaGraph, NecromundaNode } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Home() {
  // State for uploaded files
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  
  // State for the current graph data
  const [graphData, setGraphData] = useState<NecromundaGraph | null>(null);
  
  // State for filters
  const [filters, setFilters] = useState<Filters>({
    gangTypes: [
      { id: '1', name: 'Orlock', selected: true },
      { id: '2', name: 'Escher', selected: true },
      { id: '3', name: 'Goliath', selected: true },
      { id: '4', name: 'Delaque', selected: false },
      { id: '5', name: 'Van Saar', selected: false },
      { id: '6', name: 'Cawdor', selected: false }
    ],
    timeline: {
      startYear: 'M41.990',
      endYear: 'M41.999',
      currentValue: 75
    },
    battleOutcome: 'all'
  });
  
  // View settings for the graph
  const [viewSettings, setViewSettings] = useState<ViewSettings>({
    viewMode: "network",
    nodeSizeBy: "membersCount",
    linkThicknessBy: "battleCount",
    showLabels: true,
    forcePhysics: true,
    zoomLevel: 1.0
  });
  
  // Saved views
  const [savedViews, setSavedViews] = useState<SavedView[]>([]);
  
  // Selected node
  const [selectedNode, setSelectedNode] = useState<SelectedEntity>(null);
  
  // Sample battle timeline data
  const [battleTimeline, setBattleTimeline] = useState<BattleTimeline>([
    { period: 'M41.998.Q1', battles: 12 },
    { period: 'M41.998.Q2', battles: 18 },
    { period: 'M41.998.Q3', battles: 24 },
    { period: 'M41.998.Q4', battles: 15 }
  ]);
  
  // Sample resource distribution data
  const [resourceDistribution, setResourceDistribution] = useState<ResourceDistribution>([
    { gang: 'Escher', percentage: 65, color: '#9333ea' },
    { gang: 'Orlock', percentage: 25, color: '#ef4444' },
    { gang: 'Goliath', percentage: 15, color: '#10b981' },
    { gang: 'Delaque', percentage: 10, color: '#f59e0b' },
    { gang: 'Van Saar', percentage: 10, color: '#8b5cf6' }
  ]);
  
  // Save view dialog state
  const [saveViewDialogOpen, setSaveViewDialogOpen] = useState(false);
  const [newViewName, setNewViewName] = useState('');
  const [newViewDescription, setNewViewDescription] = useState('');
  
  const { toast } = useToast();
  
  // Handle file upload
  const handleFileUpload = (file: UploadedFile) => {
    setUploadedFiles(prev => [...prev, file]);
    
    // Try to parse the file data as a graph
    try {
      // Get the data object, ensuring it's not a string
      const parsedData = typeof file.data === 'string' 
        ? JSON.parse(file.data) 
        : file.data;
      
      console.log("Processing uploaded file data:", parsedData);
      
      // Very basic validation of the data format
      if (parsedData && parsedData.nodes && Array.isArray(parsedData.nodes) && 
          parsedData.edges && Array.isArray(parsedData.edges)) {
        
        console.log(`Setting graph data with ${parsedData.nodes.length} nodes and ${parsedData.edges.length} edges`);
        setGraphData(parsedData);
        
        // Generate statistics from the data
        generateStatistics(parsedData);
        
        // Create default entity selections based on the first node
        if (parsedData.nodes.length > 0) {
          handleNodeSelect(parsedData.nodes[0]);
        }
        
        toast({
          title: "Data loaded successfully",
          description: `Loaded ${parsedData.nodes.length} nodes and ${parsedData.edges.length} edges`,
        });
      } else {
        console.error("Invalid graph data format:", parsedData);
        toast({
          title: "Invalid data format",
          description: "The file does not contain valid graph data with nodes and edges.",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("Error parsing graph data:", error);
      toast({
        title: "Data parsing error",
        description: "Failed to parse the file data into a valid graph structure.",
        variant: "destructive"
      });
    }
  };
  
  // Remove a file
  const handleFileRemove = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== fileId));
    
    // If this was the only file, clear the graph data
    if (uploadedFiles.length <= 1) {
      setGraphData(null);
      setSelectedNode(null);
    }
    
    toast({
      title: "File removed",
      description: "The file has been removed from the visualizer."
    });
  };
  
  // Handle filter changes
  const handleFiltersChange = (newFilters: Filters) => {
    setFilters(newFilters);
    
    // Apply filters to the graph
    if (graphData) {
      applyFilters(graphData, newFilters);
    }
  };
  
  // Apply filters to the graph data
  const applyFilters = (data: NecromundaGraph, filterSettings: Filters) => {
    // This would be a more complex implementation in a real app
    // For demo purposes, we're just showing that filters would affect the graph
    
    toast({
      title: "Filters applied",
      description: "The visualization has been updated with your filter settings."
    });
  };
  
  // Generate statistics from graph data
  const generateStatistics = (data: NecromundaGraph) => {
    // In a real implementation, this would analyze the graph data
    // and generate actual statistics
    
    // For demo purposes, we'll just keep our sample data
    console.log("Generating statistics from graph data with", data.nodes.length, "nodes");
  };
  
  // Handle view settings changes
  const handleViewSettingsChange = (newSettings: ViewSettings) => {
    setViewSettings(newSettings);
  };
  
  // Handle node selection
  const handleNodeSelect = (node: NecromundaNode | null) => {
    if (!node) {
      setSelectedNode(null);
      return;
    }
    
    // In a real implementation, we would extract the node data
    // and its connections from the graph
    
    // For demo purposes, we'll create a sample selected entity
    const sampleEntity: SelectedEntity = {
      id: node.id,
      name: node.name,
      type: node.type,
      power: node.properties?.power ? Number(node.properties.power) : 78,
      description: node.properties?.description as string || 
        "A powerful gang in the Necromunda underhive.",
      territory: {
        sectors: node.properties?.territories ? Number(node.properties.territories) : 32,
        percentage: node.properties?.territoryPercentage ? Number(node.properties.territoryPercentage) : 65
      },
      battles: {
        victories: node.properties?.victories ? Number(node.properties.victories) : 24,
        defeats: node.properties?.defeats ? Number(node.properties.defeats) : 10,
        draws: node.properties?.draws ? Number(node.properties.draws) : 6
      },
      connections: [
        {
          id: "conn1",
          name: "House Orlock",
          code: "ORL",
          type: "conflict",
          color: "#ef4444",
          stats: "18 conflicts",
          relationship: -38
        },
        {
          id: "conn2",
          name: "House Goliath",
          code: "GOL",
          type: "conflict",
          color: "#9333ea",
          stats: "12 conflicts",
          relationship: -45
        },
        {
          id: "conn3",
          name: "House Van Saar",
          code: "VAN",
          type: "alliance",
          color: "#8b5cf6",
          stats: "7 conflicts",
          relationship: 12
        }
      ]
    };
    
    setSelectedNode(sampleEntity);
  };
  
  // Handle view selection
  const handleViewSelect = (view: SavedView) => {
    // Apply the saved view settings
    setViewSettings(view.viewSettings);
    setFilters(view.filters);
    
    toast({
      title: "View loaded",
      description: `The saved view "${view.name}" has been loaded.`
    });
  };
  
  // Handle view save
  const handleViewSave = (view: SavedView) => {
    setSavedViews(prev => [...prev, view]);
  };
  
  // Handle view delete
  const handleViewDelete = (viewId: string) => {
    setSavedViews(prev => prev.filter(view => view.id !== viewId));
  };
  
  // Handle view edit
  const handleViewEdit = (viewId: string, updatedFields: Partial<SavedView>) => {
    setSavedViews(prev => 
      prev.map(view => 
        view.id === viewId ? { ...view, ...updatedFields } : view
      )
    );
  };
  
  // Open save view dialog
  const openSaveViewDialog = () => {
    setNewViewName('');
    setNewViewDescription('');
    setSaveViewDialogOpen(true);
  };
  
  // Save current view
  const saveCurrentView = () => {
    if (!newViewName.trim()) {
      toast({
        title: "Name required",
        description: "Please provide a name for your saved view",
        variant: "destructive"
      });
      return;
    }
    
    const newView: SavedView = {
      id: crypto.randomUUID(),
      name: newViewName,
      description: newViewDescription,
      timestamp: new Date().toISOString(),
      viewSettings,
      filters
    };
    
    setSavedViews(prev => [...prev, newView]);
    setSaveViewDialogOpen(false);
    
    toast({
      title: "View saved",
      description: "Your visualization view has been saved successfully"
    });
  };
  
  // Refresh/reload the current data
  const handleRefresh = () => {
    // In a real app, this might re-fetch data or re-apply settings
    toast({
      title: "Data refreshed",
      description: "The visualization has been refreshed."
    });
  };
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <div className="flex-1 flex flex-col md:flex-row">
        <Sidebar 
          uploadedFiles={uploadedFiles}
          filters={filters}
          savedViews={savedViews}
          currentSettings={{ viewSettings, filters }}
          onFileUpload={handleFileUpload}
          onFileRemove={handleFileRemove}
          onFiltersChange={handleFiltersChange}
          onViewSelect={handleViewSelect}
          onViewSave={handleViewSave}
          onViewDelete={handleViewDelete}
          onViewEdit={handleViewEdit}
        />
        
        <MainContent 
          uploadedFiles={uploadedFiles}
          graphData={graphData}
          viewSettings={viewSettings}
          selectedNode={selectedNode}
          battleTimeline={battleTimeline}
          resourceDistribution={resourceDistribution}
          onViewSettingsChange={handleViewSettingsChange}
          onNodeSelect={handleNodeSelect}
          onRefresh={handleRefresh}
          onSaveView={openSaveViewDialog}
        />
      </div>
      
      <Footer />
      
      {/* Save View Dialog */}
      <Dialog open={saveViewDialogOpen} onOpenChange={setSaveViewDialogOpen}>
        <DialogContent className="bg-dark-surface border border-dark-border">
          <DialogHeader>
            <DialogTitle className="text-white">Save Current View</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="new-view-name" className="text-slate-300">View Name</Label>
              <Input 
                id="new-view-name" 
                value={newViewName} 
                onChange={(e) => setNewViewName(e.target.value)}
                className="bg-dark border-dark-border text-slate-300"
                placeholder="Enter a name for this view"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-view-description" className="text-slate-300">Description (optional)</Label>
              <Input 
                id="new-view-description" 
                value={newViewDescription} 
                onChange={(e) => setNewViewDescription(e.target.value)}
                className="bg-dark border-dark-border text-slate-300"
                placeholder="Enter a description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setSaveViewDialogOpen(false)}
              className="bg-dark-border hover:bg-slate-600 text-white"
            >
              Cancel
            </Button>
            <Button 
              onClick={saveCurrentView}
              className="bg-primary hover:bg-primary/90 text-white"
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
