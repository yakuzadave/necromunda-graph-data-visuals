import { SelectedEntity } from "@/types/data";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface InfoPanelProps {
  selectedEntity: SelectedEntity;
}

export function InfoPanel({ selectedEntity }: InfoPanelProps) {
  if (!selectedEntity) {
    return (
      <Card className="bg-dark-surface rounded-lg overflow-hidden">
        <div className="bg-primary/10 border-l-4 border-primary px-4 py-3">
          <h3 className="font-orbitron text-lg flex items-center">
            <i className="ri-focus-2-line mr-2 text-primary"></i> Selected Entity
          </h3>
        </div>
        <CardContent className="p-4">
          <p className="text-slate-400 text-sm">No entity selected. Click on a node in the graph to view details.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Selected Node Details */}
      <Card className="bg-dark-surface rounded-lg overflow-hidden">
        <div className="bg-primary/10 border-l-4 border-primary px-4 py-3">
          <h3 className="font-orbitron text-lg flex items-center">
            <i className="ri-focus-2-line mr-2 text-primary"></i> Selected Entity
          </h3>
        </div>
        <CardContent className="p-4">
          <h4 className="font-orbitron text-xl mb-2">{selectedEntity.name}</h4>
          <div className="flex items-center mb-4">
            <span className="text-primary text-sm font-medium px-2 py-0.5 bg-primary/10 rounded mr-2">
              {selectedEntity.type}
            </span>
            <span className="text-secondary text-sm font-medium px-2 py-0.5 bg-secondary/10 rounded">
              Power: {selectedEntity.power}
            </span>
          </div>
          
          <div className="space-y-3">
            <div>
              <h5 className="text-slate-400 text-sm">Description</h5>
              <p className="text-slate-300 text-sm">{selectedEntity.description}</p>
            </div>
            
            <div>
              <h5 className="text-slate-400 text-sm">Territory Control</h5>
              <Progress
                value={selectedEntity.territory.percentage} 
                className="h-2 mt-1 bg-dark"
              />
              <div className="flex justify-between text-xs mt-1">
                <span className="text-slate-500">{selectedEntity.territory.sectors} sectors</span>
                <span className="text-primary">{selectedEntity.territory.percentage}%</span>
              </div>
            </div>
            
            <div>
              <h5 className="text-slate-400 text-sm">Battle Statistics</h5>
              <div className="grid grid-cols-3 gap-2 mt-1">
                <div className="bg-dark p-2 rounded">
                  <div className="text-secondary text-lg font-medium">{selectedEntity.battles.victories}</div>
                  <div className="text-xs text-slate-500">Victories</div>
                </div>
                <div className="bg-dark p-2 rounded">
                  <div className="text-danger text-lg font-medium">{selectedEntity.battles.defeats}</div>
                  <div className="text-xs text-slate-500">Defeats</div>
                </div>
                <div className="bg-dark p-2 rounded">
                  <div className="text-accent text-lg font-medium">{selectedEntity.battles.draws}</div>
                  <div className="text-xs text-slate-500">Draws</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Connections */}
      <Card className="bg-dark-surface rounded-lg overflow-hidden">
        <div className="bg-secondary/10 border-l-4 border-secondary px-4 py-3">
          <h3 className="font-orbitron text-lg flex items-center">
            <i className="ri-node-tree mr-2 text-secondary"></i> Connections
          </h3>
        </div>
        <CardContent className="p-4">
          <div className="space-y-3">
            {selectedEntity.connections.map((connection) => (
              <div key={connection.id} className="flex items-center justify-between p-2 bg-dark rounded">
                <div className="flex items-center">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: `${connection.color}80` }}
                  >
                    <span className="font-orbitron text-white text-xs">{connection.code}</span>
                  </div>
                  <div className="ml-3">
                    <div className="text-slate-300 text-sm">{connection.name}</div>
                    <div className="text-xs text-slate-500">{connection.stats}</div>
                  </div>
                </div>
                <div className={connection.relationship > 0 ? "text-secondary" : "text-danger"}>
                  {connection.relationship > 0 ? "+" : ""}{connection.relationship}%
                </div>
              </div>
            ))}
            
            {selectedEntity.connections.length === 0 && (
              <p className="text-slate-400 text-sm">No connections found for this entity.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
