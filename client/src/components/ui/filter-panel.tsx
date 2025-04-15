import { useState } from "react";
import { Filters, GangType, BattleOutcomeFilter } from "@/types/data";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";

interface FilterPanelProps {
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
}

export function FilterPanel({ filters, onFiltersChange }: FilterPanelProps) {
  const handleGangTypeChange = (gangId: string, checked: boolean) => {
    const updatedGangTypes = filters.gangTypes.map(gang => 
      gang.id === gangId ? { ...gang, selected: checked } : gang
    );
    
    onFiltersChange({
      ...filters,
      gangTypes: updatedGangTypes
    });
  };

  const handleTimelineChange = (value: number[]) => {
    onFiltersChange({
      ...filters,
      timeline: {
        ...filters.timeline,
        currentValue: value[0]
      }
    });
  };

  const handleBattleOutcomeChange = (value: string) => {
    onFiltersChange({
      ...filters,
      battleOutcome: value as BattleOutcomeFilter
    });
  };

  return (
    <div>
      <div className="mb-4">
        <Label className="block text-slate-400 text-sm mb-2">Gang Types</Label>
        <div className="space-y-2">
          {filters.gangTypes.map(gang => (
            <div key={gang.id} className="flex items-center">
              <Checkbox 
                id={`gang-type-${gang.id}`}
                checked={gang.selected}
                onCheckedChange={(checked) => handleGangTypeChange(gang.id, !!checked)}
                className="h-4 w-4 rounded border-dark-border bg-dark text-primary focus:ring-primary"
              />
              <Label 
                htmlFor={`gang-type-${gang.id}`} 
                className="ml-2 text-sm text-slate-300"
              >
                {gang.name}
              </Label>
            </div>
          ))}
        </div>
      </div>
      
      <div className="mb-4">
        <Label className="block text-slate-400 text-sm mb-2">Timeline</Label>
        <div className="px-2">
          <Slider
            defaultValue={[filters.timeline.currentValue]}
            max={100}
            step={1}
            onValueChange={handleTimelineChange}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-slate-500 mt-1">
            <span>{filters.timeline.startYear}</span>
            <span>{filters.timeline.endYear}</span>
          </div>
        </div>
      </div>
      
      <div className="mb-4">
        <Label className="block text-slate-400 text-sm mb-2">Battle Outcomes</Label>
        <Select 
          value={filters.battleOutcome} 
          onValueChange={handleBattleOutcomeChange}
        >
          <SelectTrigger className="w-full bg-dark border border-dark-border text-slate-300 rounded-md">
            <SelectValue placeholder="Select outcome filter" />
          </SelectTrigger>
          <SelectContent className="bg-dark border border-dark-border">
            <SelectItem value="all">All Outcomes</SelectItem>
            <SelectItem value="victories">Victories Only</SelectItem>
            <SelectItem value="defeats">Defeats Only</SelectItem>
            <SelectItem value="draws">Draw/Stalemate</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
