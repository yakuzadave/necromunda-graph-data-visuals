import { useState } from "react";
import { GraphVisualization } from "@/components/ui/graph-visualization";
import { InfoPanel } from "@/components/ui/info-panel";
import { DataStatistics } from "@/components/ui/data-statistics";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { NecromundaGraph, NecromundaNode } from "@shared/schema";
import { 
  ViewSettings, 
  SelectedEntity, 
  BattleTimeline, 
  ResourceDistribution,
  UploadedFile
} from "@/types/data";
import { useToast } from "@/hooks/use-toast";

interface MainContentProps {
  uploadedFiles: UploadedFile[];
  graphData: NecromundaGraph | null;
  viewSettings: ViewSettings;
  selectedNode: SelectedEntity;
  battleTimeline: BattleTimeline;
  resourceDistribution: ResourceDistribution;
  onViewSettingsChange: (settings: ViewSettings) => void;
  onNodeSelect: (node: NecromundaNode | null) => void;
  onRefresh: () => void;
  onSaveView: () => void;
}

export function MainContent({
  uploadedFiles,
  graphData,
  viewSettings,
  selectedNode,
  battleTimeline,
  resourceDistribution,
  onViewSettingsChange,
  onNodeSelect,
  onRefresh,
  onSaveView
}: MainContentProps) {
  const [activeTab, setActiveTab] = useState("graph");
  const { toast } = useToast();
  
  const handleExport = (type: string) => {
    // Implementation for exporting chart data
    const exportData = type === 'timeline' ? battleTimeline : resourceDistribution;
    
    // Convert to CSV
    const headers = Object.keys(exportData[0] || {}).join(',');
    const rows = exportData.map(item => Object.values(item).join(',')).join('\n');
    const csv = `${headers}\n${rows}`;
    
    // Create a download link
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `necromunda_${type}_export_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Export complete",
      description: `${type.charAt(0).toUpperCase() + type.slice(1)} data has been exported as CSV.`
    });
  };
  
  // Render the data load prompt if no files are uploaded
  if (uploadedFiles.length === 0) {
    return (
      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        <div className="max-w-3xl mx-auto text-center py-12">
          <i className="ri-database-2-line text-6xl text-slate-600 mb-4"></i>
          <h2 className="text-2xl font-orbitron mb-4">No Data Loaded</h2>
          <p className="text-slate-400 mb-6">Import your Necromunda game data to start visualizing</p>
          <Button 
            className="bg-primary hover:bg-primary/90 text-white font-medium px-4 py-2 rounded-md flex items-center mx-auto"
            onClick={() => document.querySelector('.drop-zone')?.dispatchEvent(new MouseEvent('click'))}
          >
            <i className="ri-upload-2-line mr-2"></i> Import Data
          </Button>
        </div>
      </main>
    );
  }
  
  return (
    <main className="flex-1 p-4 md:p-6 overflow-y-auto">
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between">
        <h2 className="text-2xl font-orbitron mb-4 md:mb-0">Necromunda Game Data Analysis</h2>
        
        <div className="flex flex-wrap gap-2">
          <Button 
            variant="outline"
            className="bg-dark-surface hover:bg-dark-border text-slate-300 px-3 py-1.5 rounded-md text-sm flex items-center"
            onClick={onRefresh}
          >
            <i className="ri-refresh-line mr-1.5"></i> Refresh
          </Button>
          <Button 
            variant="outline"
            className="bg-dark-surface hover:bg-dark-border text-slate-300 px-3 py-1.5 rounded-md text-sm flex items-center"
            onClick={() => handleExport('all')}
          >
            <i className="ri-download-line mr-1.5"></i> Export
          </Button>
          <Button 
            className="bg-primary/90 hover:bg-primary text-white px-3 py-1.5 rounded-md text-sm flex items-center"
            onClick={onSaveView}
          >
            <i className="ri-save-line mr-1.5"></i> Save View
          </Button>
        </div>
      </div>
      
      <Tabs defaultValue="graph" value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="border-b border-dark-border bg-transparent p-0 mb-6">
          <TabsTrigger 
            value="graph" 
            className={`px-3 py-2 text-sm font-medium ${activeTab === 'graph' ? 'text-primary border-b-2 border-primary' : 'text-slate-400 hover:text-slate-300'}`}
          >
            Graph View
          </TabsTrigger>
          <TabsTrigger 
            value="statistics" 
            className={`px-3 py-2 text-sm font-medium ${activeTab === 'statistics' ? 'text-primary border-b-2 border-primary' : 'text-slate-400 hover:text-slate-300'}`}
          >
            Statistics
          </TabsTrigger>
          <TabsTrigger 
            value="battleReports" 
            className={`px-3 py-2 text-sm font-medium ${activeTab === 'battleReports' ? 'text-primary border-b-2 border-primary' : 'text-slate-400 hover:text-slate-300'}`}
          >
            Battle Reports
          </TabsTrigger>
          <TabsTrigger 
            value="gangRoster" 
            className={`px-3 py-2 text-sm font-medium ${activeTab === 'gangRoster' ? 'text-primary border-b-2 border-primary' : 'text-slate-400 hover:text-slate-300'}`}
          >
            Gang Roster
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="graph" className="m-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <GraphVisualization 
                graphData={graphData}
                viewSettings={viewSettings}
                onViewSettingsChange={onViewSettingsChange}
                onNodeSelect={onNodeSelect}
              />
            </div>
            
            <div className="lg:col-span-1">
              <InfoPanel selectedEntity={selectedNode} />
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="statistics" className="m-0">
          <DataStatistics 
            battleTimeline={battleTimeline}
            resourceDistribution={resourceDistribution}
            onExport={handleExport}
          />
        </TabsContent>
        
        <TabsContent value="battleReports" className="m-0">
          <div className="bg-dark-surface rounded-lg p-6">
            <h3 className="text-xl font-orbitron mb-4">Battle Reports</h3>
            <p className="text-slate-400">
              Detailed battle reports and analytics will be available in a future update.
            </p>
          </div>
        </TabsContent>
        
        <TabsContent value="gangRoster" className="m-0">
          <div className="bg-dark-surface rounded-lg p-6">
            <h3 className="text-xl font-orbitron mb-4">Gang Roster</h3>
            <p className="text-slate-400">
              Detailed gang roster information and character stats will be available in a future update.
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </main>
  );
}
