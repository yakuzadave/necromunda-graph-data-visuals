import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

interface FileUploaderProps {
  onFileUpload: (file: File) => void;
  acceptedTypes?: string[];
}

export function FileUploader({ 
  onFileUpload, 
  acceptedTypes = [".json", ".csv", ".cypherl", ".cyp"] 
}: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const validateFile = (file: File): boolean => {
    const fileExtension = `.${file.name.split('.').pop()?.toLowerCase()}`;
    
    if (!acceptedTypes.includes(fileExtension)) {
      toast({
        title: "Invalid file type",
        description: `Please upload ${acceptedTypes.join(" or ")} files only.`,
        variant: "destructive"
      });
      return false;
    }
    
    return true;
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        onFileUpload(file);
      }
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        onFileUpload(file);
        // Clear the input value to allow uploading the same file again
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    }
  };

  const openFileDialog = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div 
      className={`drop-zone bg-dark border border-dark-border rounded-lg text-center cursor-pointer p-6 hover:bg-dark-surface transition-colors ${isDragging ? 'neon-border bg-dark-surface' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={openFileDialog}
    >
      <input 
        type="file"
        ref={fileInputRef}
        onChange={handleFileInputChange}
        accept={acceptedTypes.join(',')}
        className="hidden"
      />
      <i className="ri-upload-cloud-2-line text-3xl text-slate-400 mb-3"></i>
      <p className="text-slate-200 mb-1 font-orbitron neon-text">UPLOAD NECROMUNDA DATA</p>
      <p className="text-xs text-slate-400 mb-3">Drag and drop files or click to upload</p>
      <div className="inline-block px-4 py-2 bg-dark-surface rounded border border-dark-border text-xs">
        <p className="text-slate-300">Supports <span className="text-purple-400">JSON</span>, <span className="text-purple-400">Cypher (.cypherl)</span>, and <span className="text-purple-400">CSV</span></p>
      </div>
    </div>
  );
}
