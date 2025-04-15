import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

export function Header() {
  const [helpDialogOpen, setHelpDialogOpen] = useState(false);
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  
  return (
    <header className="bg-dark-surface border-b border-dark-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <i className="ri-sword-line text-primary text-2xl"></i>
          <h1 className="font-orbitron text-xl md:text-2xl font-bold text-white">
            <span className="text-primary">Necro</span><span className="text-white">munda</span>
            <span className="text-secondary font-normal">Visualizer</span>
          </h1>
        </div>
        <div className="flex items-center space-x-4">
          <Button 
            variant="ghost"
            className="text-slate-300 hover:text-white tooltip" 
            onClick={() => setHelpDialogOpen(true)}
            title="Help & Documentation"
          >
            <i className="ri-question-line text-xl"></i>
          </Button>
          <Button 
            variant="ghost"
            className="text-slate-300 hover:text-white tooltip" 
            onClick={() => setSettingsDialogOpen(true)} 
            title="Settings"
          >
            <i className="ri-settings-3-line text-xl"></i>
          </Button>
        </div>
      </div>
      
      {/* Help Dialog */}
      <Dialog open={helpDialogOpen} onOpenChange={setHelpDialogOpen}>
        <DialogContent className="bg-dark-surface border border-dark-border max-w-3xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-orbitron text-white">Help & Documentation</DialogTitle>
            <DialogDescription className="text-slate-400">
              Necromunda Data Visualizer usage guide
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
            <div>
              <h3 className="text-lg font-semibold text-slate-300 mb-2">Getting Started</h3>
              <p className="text-slate-400 mb-2">
                The Necromunda Data Visualizer allows you to import and visualize game data from your Memgraph instance.
              </p>
              <ol className="list-decimal pl-5 text-slate-400 space-y-1">
                <li>Start by uploading your data files (JSON or CSV format) using the sidebar uploader</li>
                <li>Once loaded, your data will appear in the graph visualization</li>
                <li>Use the controls above the graph to adjust the view</li>
                <li>Click on nodes to view detailed information</li>
              </ol>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-slate-300 mb-2">Data Format</h3>
              <p className="text-slate-400 mb-2">
                The visualizer expects a graph data structure with nodes and edges. Each node represents a gang, character, or location in the Necromunda universe.
              </p>
              <p className="text-slate-400 mb-2">
                <span className="text-primary font-medium">Example JSON format:</span>
              </p>
              <pre className="bg-dark p-3 rounded text-xs text-slate-300 overflow-x-auto">
{`{
  "nodes": [
    {
      "id": "gang1",
      "name": "House Escher",
      "type": "gang",
      "properties": {
        "membersCount": 24,
        "territorySize": 32,
        "victoryPoints": 78
      }
    },
    ...
  ],
  "edges": [
    {
      "id": "edge1",
      "source": "gang1",
      "target": "gang2",
      "type": "conflict",
      "properties": {
        "battleCount": 18,
        "relationship": -38
      }
    },
    ...
  ]
}`}
              </pre>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-slate-300 mb-2">Features</h3>
              <ul className="list-disc pl-5 text-slate-400 space-y-1">
                <li><span className="text-slate-300">Graph Visualization:</span> Interactive network visualization of your Necromunda data</li>
                <li><span className="text-slate-300">Multiple Layouts:</span> View your data in network, hierarchical, or radial layouts</li>
                <li><span className="text-slate-300">Entity Details:</span> Click on nodes to view detailed information about gangs and relationships</li>
                <li><span className="text-slate-300">Filtering:</span> Filter data by gang type, timeline, and battle outcomes</li>
                <li><span className="text-slate-300">Statistics:</span> View battle timelines and resource distribution charts</li>
                <li><span className="text-slate-300">Save Views:</span> Save and reload your favorite visualization settings</li>
              </ul>
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              onClick={() => setHelpDialogOpen(false)} 
              className="bg-primary hover:bg-primary/90 text-white"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Settings Dialog */}
      <Dialog open={settingsDialogOpen} onOpenChange={setSettingsDialogOpen}>
        <DialogContent className="bg-dark-surface border border-dark-border">
          <DialogHeader>
            <DialogTitle className="text-xl font-orbitron text-white">Settings</DialogTitle>
          </DialogHeader>
          
          <div className="py-4">
            <p className="text-slate-400 mb-4">
              Application settings will be available in a future update. These will include theme customization, performance settings, and data management options.
            </p>
          </div>
          
          <DialogFooter>
            <Button 
              onClick={() => setSettingsDialogOpen(false)} 
              className="bg-primary hover:bg-primary/90 text-white"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
}
