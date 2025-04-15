import { BattleTimeline, ResourceDistribution } from "@/types/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface DataStatisticsProps {
  battleTimeline: BattleTimeline;
  resourceDistribution: ResourceDistribution;
  onExport: (type: 'timeline' | 'distribution') => void;
}

export function DataStatistics({ 
  battleTimeline, 
  resourceDistribution,
  onExport
}: DataStatisticsProps) {
  
  // Calculate the maximum value for the timeline to normalize bar heights
  const maxTimelineValue = Math.max(...battleTimeline.map(item => item.battles));
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Timeline Chart */}
      <Card className="bg-dark-surface border-dark-border">
        <CardHeader className="px-4 py-3 border-b border-dark-border flex justify-between items-center">
          <CardTitle className="font-orbitron text-lg">Battle Timeline</CardTitle>
          <div className="flex space-x-1">
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-slate-400 hover:text-slate-300 p-1"
              onClick={() => onExport('timeline')}
            >
              <i className="ri-download-line"></i>
              <span className="sr-only">Download</span>
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-slate-400 hover:text-slate-300 p-1"
            >
              <i className="ri-more-2-fill"></i>
              <span className="sr-only">More options</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          {/* Timeline chart using bars */}
          <div className="h-40 flex items-end space-x-1">
            {battleTimeline.map((item, index) => {
              // Calculate height percentage based on max value
              const heightPercentage = (item.battles / maxTimelineValue) * 100;
              
              return (
                <div 
                  key={index}
                  className="bg-primary/70 w-6 rounded-t transition-all duration-300 hover:bg-primary"
                  style={{ height: `${heightPercentage}%` }}
                  title={`${item.period}: ${item.battles} battles`}
                ></div>
              );
            })}
          </div>
          <div className="flex justify-between text-xs text-slate-500 mt-2">
            {/* Show quarters or time periods */}
            {battleTimeline.length > 0 && (
              <>
                <span>{battleTimeline[0].period}</span>
                {battleTimeline.length > 2 && (
                  <span>{battleTimeline[Math.floor(battleTimeline.length / 3)].period}</span>
                )}
                {battleTimeline.length > 1 && (
                  <span>{battleTimeline[Math.floor(battleTimeline.length / 2)].period}</span>
                )}
                {battleTimeline.length > 3 && (
                  <span>{battleTimeline[Math.floor(battleTimeline.length * 2 / 3)].period}</span>
                )}
                <span>{battleTimeline[battleTimeline.length - 1].period}</span>
              </>
            )}
          </div>
        </CardContent>
      </Card>
      
      {/* Resources Distribution Chart */}
      <Card className="bg-dark-surface border-dark-border">
        <CardHeader className="px-4 py-3 border-b border-dark-border flex justify-between items-center">
          <CardTitle className="font-orbitron text-lg">Resources Distribution</CardTitle>
          <div className="flex space-x-1">
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-slate-400 hover:text-slate-300 p-1"
              onClick={() => onExport('distribution')}
            >
              <i className="ri-download-line"></i>
              <span className="sr-only">Download</span>
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-slate-400 hover:text-slate-300 p-1"
            >
              <i className="ri-more-2-fill"></i>
              <span className="sr-only">More options</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          {/* Pie/Donut chart visualization for resource distribution */}
          <div className="relative h-40 flex items-center justify-center">
            <svg viewBox="0 0 100 100" width="140" height="140">
              <circle cx="50" cy="50" r="45" fill="transparent" stroke="#0f172a" strokeWidth="10" />
              
              {/* Pie segments - calculate stroke-dasharray and stroke-dashoffset based on percentages */}
              {resourceDistribution.map((item, index) => {
                // Calculate where this segment should start
                const previousTotal = resourceDistribution
                  .slice(0, index)
                  .reduce((sum, curr) => sum + curr.percentage, 0);
                
                return (
                  <circle 
                    key={index}
                    cx="50" 
                    cy="50" 
                    r="45" 
                    fill="transparent" 
                    stroke={item.color} 
                    strokeWidth="10" 
                    strokeDasharray={`${item.percentage} 100`}
                    strokeDashoffset={`${-previousTotal}`}
                    transform="rotate(-90 50 50)"
                  />
                );
              })}
            </svg>
            
            {resourceDistribution.length > 0 && (
              <div className="absolute text-center">
                <div className="text-xl font-orbitron text-primary">{resourceDistribution[0].percentage}%</div>
                <div className="text-xs text-slate-400">{resourceDistribution[0].gang}</div>
              </div>
            )}
          </div>
          
          {/* Legend */}
          <div className="grid grid-cols-3 gap-2 mt-4 text-xs">
            {resourceDistribution.map((item, index) => (
              <div key={index} className="flex items-center">
                <div 
                  className="w-3 h-3 rounded-full mr-2" 
                  style={{ backgroundColor: item.color }}
                ></div>
                <span className="text-slate-300">{item.gang}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
