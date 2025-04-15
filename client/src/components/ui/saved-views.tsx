import { useState } from "react";
import { SavedView } from "@/types/data";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface SavedViewsProps {
  savedViews: SavedView[];
  onViewSelect: (view: SavedView) => void;
  onViewSave: (name: string, description: string) => void;
  onViewDelete: (viewId: string) => void;
  onViewEdit: (viewId: string, name: string, description: string) => void;
  currentSettings: any; // Current view settings to save
}

export function SavedViews({ 
  savedViews, 
  onViewSelect, 
  onViewSave,
  onViewDelete,
  onViewEdit,
  currentSettings
}: SavedViewsProps) {
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingView, setEditingView] = useState<SavedView | null>(null);
  const [viewName, setViewName] = useState('');
  const [viewDescription, setViewDescription] = useState('');
  const { toast } = useToast();

  const handleSaveClick = () => {
    setSaveDialogOpen(true);
    setViewName('');
    setViewDescription('');
  };

  const handleSaveConfirm = () => {
    if (!viewName.trim()) {
      toast({
        title: "Name required",
        description: "Please provide a name for your saved view",
        variant: "destructive"
      });
      return;
    }
    
    onViewSave(viewName, viewDescription);
    setSaveDialogOpen(false);
    toast({
      title: "View saved",
      description: "Your visualization view has been saved successfully"
    });
  };

  const handleEditClick = (view: SavedView, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingView(view);
    setViewName(view.name);
    setViewDescription(view.description || '');
    setEditDialogOpen(true);
  };

  const handleEditConfirm = () => {
    if (!editingView) return;
    
    if (!viewName.trim()) {
      toast({
        title: "Name required",
        description: "Please provide a name for your saved view",
        variant: "destructive"
      });
      return;
    }
    
    onViewEdit(editingView.id, viewName, viewDescription);
    setEditDialogOpen(false);
    setEditingView(null);
    toast({
      title: "View updated",
      description: "Your saved view has been updated successfully"
    });
  };

  const handleDeleteClick = (viewId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this saved view?")) {
      onViewDelete(viewId);
      toast({
        title: "View deleted",
        description: "The saved view has been deleted"
      });
    }
  };

  return (
    <div>
      {savedViews.map((view) => (
        <div 
          key={view.id}
          className="bg-dark p-3 rounded-lg mb-2 hover:bg-dark-surface cursor-pointer group"
          onClick={() => onViewSelect(view)}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-300">{view.name}</span>
            <div className="opacity-0 group-hover:opacity-100 flex space-x-1">
              <button 
                className="text-slate-400 hover:text-accent"
                onClick={(e) => handleEditClick(view, e)}
              >
                <i className="ri-edit-line text-sm"></i>
              </button>
              <button 
                className="text-slate-400 hover:text-danger"
                onClick={(e) => handleDeleteClick(view.id, e)}
              >
                <i className="ri-delete-bin-line text-sm"></i>
              </button>
            </div>
          </div>
          <div className="text-xs text-slate-500 mt-1">{view.description}</div>
        </div>
      ))}
      
      <Button 
        variant="link" 
        className="mt-2 text-sm text-primary hover:text-primary/90 flex items-center p-0"
        onClick={handleSaveClick}
      >
        <i className="ri-add-line mr-1"></i> Save Current View
      </Button>

      {/* Save Dialog */}
      <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
        <DialogContent className="bg-dark-surface border border-dark-border">
          <DialogHeader>
            <DialogTitle className="text-white">Save Current View</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="view-name" className="text-slate-300">View Name</Label>
              <Input 
                id="view-name" 
                value={viewName} 
                onChange={(e) => setViewName(e.target.value)}
                className="bg-dark border-dark-border text-slate-300"
                placeholder="Enter a name for this view"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="view-description" className="text-slate-300">Description (optional)</Label>
              <Input 
                id="view-description" 
                value={viewDescription} 
                onChange={(e) => setViewDescription(e.target.value)}
                className="bg-dark border-dark-border text-slate-300"
                placeholder="Enter a description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setSaveDialogOpen(false)}
              className="bg-dark-border hover:bg-slate-600 text-white"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSaveConfirm}
              className="bg-primary hover:bg-primary/90 text-white"
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="bg-dark-surface border border-dark-border">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Saved View</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-view-name" className="text-slate-300">View Name</Label>
              <Input 
                id="edit-view-name" 
                value={viewName} 
                onChange={(e) => setViewName(e.target.value)}
                className="bg-dark border-dark-border text-slate-300"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-view-description" className="text-slate-300">Description</Label>
              <Input 
                id="edit-view-description" 
                value={viewDescription} 
                onChange={(e) => setViewDescription(e.target.value)}
                className="bg-dark border-dark-border text-slate-300"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setEditDialogOpen(false)}
              className="bg-dark-border hover:bg-slate-600 text-white"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleEditConfirm}
              className="bg-primary hover:bg-primary/90 text-white"
            >
              Update
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
