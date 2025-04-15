import { useState } from "react";
import { FileUploader } from "@/components/ui/file-uploader";
import { FilterPanel } from "@/components/ui/filter-panel";
import { SavedViews } from "@/components/ui/saved-views";
import { UploadedFile, Filters, SavedView } from "@/types/data";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface SidebarProps {
  uploadedFiles: UploadedFile[];
  filters: Filters;
  savedViews: SavedView[];
  currentSettings: any;
  onFileUpload: (file: UploadedFile) => void;
  onFileRemove: (fileId: string) => void;
  onFiltersChange: (filters: Filters) => void;
  onViewSelect: (view: SavedView) => void;
  onViewSave: (view: SavedView) => void;
  onViewDelete: (viewId: string) => void;
  onViewEdit: (viewId: string, view: Partial<SavedView>) => void;
}

export function Sidebar({
  uploadedFiles,
  filters,
  savedViews,
  currentSettings,
  onFileUpload,
  onFileRemove,
  onFiltersChange,
  onViewSelect,
  onViewSave,
  onViewDelete,
  onViewEdit
}: SidebarProps) {
  const { toast } = useToast();
  
  const handleFileUpload = async (file: File) => {
    try {
      // Create a FormData object to send the file
      const formData = new FormData();
      formData.append('file', file);
      
      // Use fetch directly since FormData isn't JSON
      const response = await fetch('/api/files/upload', {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error(`Failed to upload file: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Debug log the parsed data
      console.log("Received data from server:", data);
      console.log("Parsed data nodes count:", data.parsedData?.nodes?.length || 0);
      console.log("Parsed data edges count:", data.parsedData?.edges?.length || 0);
      
      // Call the parent component's handler
      onFileUpload({
        id: data.id || crypto.randomUUID(),
        name: file.name,
        type: file.type,
        size: file.size,
        data: data.parsedData
      });
      
      toast({
        title: "File uploaded",
        description: `${file.name} has been successfully uploaded and parsed.`,
      });
    } catch (error) {
      console.error("File upload error:", error);
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Failed to upload and parse the file.",
        variant: "destructive"
      });
    }
  };
  
  const handleViewSave = (name: string, description: string) => {
    // Create a new saved view object
    const newView: SavedView = {
      id: crypto.randomUUID(),
      name,
      description,
      timestamp: new Date().toISOString(),
      viewSettings: currentSettings.viewSettings,
      filters: currentSettings.filters
    };
    
    onViewSave(newView);
  };
  
  const handleViewEdit = (viewId: string, name: string, description: string) => {
    onViewEdit(viewId, { name, description });
  };
  
  return (
    <aside className="w-full md:w-64 bg-dark-surface border-r border-dark-border md:h-[calc(100vh-64px)] md:overflow-y-auto">
      <div className="p-4">
        <div className="mb-8">
          <h2 className="font-orbitron text-lg mb-4 text-slate-300 flex items-center">
            <i className="ri-database-2-line mr-2"></i> Data Sources
          </h2>
          
          <FileUploader onFileUpload={handleFileUpload} />
          
          {uploadedFiles.length > 0 && (
            <div className="mt-4 space-y-2">
              {uploadedFiles.map((file) => (
                <div key={file.id} className="bg-dark p-3 rounded-lg flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <i className="ri-file-text-line text-secondary"></i>
                    <span className="text-sm text-slate-300 truncate">{file.name}</span>
                  </div>
                  <button 
                    className="text-slate-400 hover:text-danger"
                    onClick={() => onFileRemove(file.id)}
                  >
                    <i className="ri-close-line"></i>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="mb-8">
          <h2 className="font-orbitron text-lg mb-4 text-slate-300 flex items-center">
            <i className="ri-filter-2-line mr-2"></i> Filters
          </h2>
          
          <FilterPanel 
            filters={filters} 
            onFiltersChange={onFiltersChange} 
          />
        </div>
        
        <div>
          <h2 className="font-orbitron text-lg mb-4 text-slate-300 flex items-center">
            <i className="ri-save-line mr-2"></i> Saved Views
          </h2>
          
          <SavedViews 
            savedViews={savedViews}
            onViewSelect={onViewSelect}
            onViewSave={handleViewSave}
            onViewDelete={onViewDelete}
            onViewEdit={handleViewEdit}
            currentSettings={currentSettings}
          />
        </div>
      </div>
    </aside>
  );
}
