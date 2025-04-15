import { NecromundaGraph, NecromundaNode, NecromundaEdge } from '@shared/schema';

interface MemgraphVertex {
  __mg_id__: number;
  name?: string;
  type: string;
  [key: string]: any;
}

interface MemgraphEdge {
  source: number;
  target: number;
  type: string;
  properties?: Record<string, any>;
}

/**
 * Parse a Cypher file from Memgraph export and convert to our application format
 */
export function parseCypherFile(content: string): NecromundaGraph {
  const vertices: Map<number, MemgraphVertex> = new Map();
  const edges: MemgraphEdge[] = [];
  
  // Process line by line
  const lines = content.split('\n');
  
  lines.forEach(line => {
    // Skip empty lines and comments
    const trimmedLine = line.trim();
    if (!trimmedLine || trimmedLine.startsWith('//')) {
      return;
    }
    
    // Process vertex creation - Matches CREATE (:<label>) style
    const vertexCreationRegex = /CREATE \(:(?:__mg_vertex__:)?`?([^`\s]+)`? \{([^}]*)\}\)/;
    const vertexMatch = trimmedLine.match(vertexCreationRegex);
    
    if (vertexMatch) {
      try {
        const type = vertexMatch[1].replace(/^:/, '');
        let propsStr = vertexMatch[2];
        
        // Process the properties to convert to valid JSON
        propsStr = processPropertiesString(propsStr);
        
        try {
          const props = JSON.parse(`{${propsStr}}`);
          
          // Only process if it has an ID
          if (props.__mg_id__ !== undefined) {
            const id = Number(props.__mg_id__);
            
            // Create a vertex with properly formatted fields
            const vertex: MemgraphVertex = {
              __mg_id__: id,
              type: type,
              name: props.name || `${type}-${id}`,
              ...props
            };
            
            vertices.set(id, vertex);
            console.log(`Successfully parsed vertex: ${type} with ID ${id}`);
          }
        } catch (jsonError) {
          console.error('JSON parsing error for vertex:', jsonError);
          // Try a more forgiving approach for difficult properties
          const idMatch = propsStr.match(/__mg_id__:\s*(\d+)/);
          const nameMatch = propsStr.match(/name:\s*"([^"]+)"/);
          
          if (idMatch) {
            const id = Number(idMatch[1]);
            const name = nameMatch ? nameMatch[1] : `${type}-${id}`;
            
            vertices.set(id, {
              __mg_id__: id,
              type: type,
              name: name,
              properties: { rawProps: propsStr }
            });
            
            console.log(`Fallback parsed vertex: ${type} with ID ${id}`);
          }
        }
      } catch (error) {
        console.error('Error parsing vertex:', trimmedLine, error);
      }
    }
    
    // Process edge creation - match the MATCH/CREATE pattern for edges
    const edgeCreationRegex = /MATCH\s+\(u:(?:__mg_vertex__)\),\s*\(v:(?:__mg_vertex__)\)\s+WHERE\s+u\.__mg_id__\s*=\s*(\d+)\s+AND\s+v\.__mg_id__\s*=\s*(\d+)/;
    const edgeMatch = trimmedLine.match(edgeCreationRegex);
    
    if (edgeMatch) {
      try {
        const sourceId = Number(edgeMatch[1]);
        const targetId = Number(edgeMatch[2]);
        
        // Find the edge type
        const typeMatch = trimmedLine.match(/CREATE\s+\(u\)-\[:`?([^`\s]+)`?/);
        
        if (typeMatch) {
          const type = typeMatch[1];
          
          // Extract any properties
          let properties = {};
          const propsMatch = trimmedLine.match(/\{([^}]*)\}\)/);
          
          if (propsMatch) {
            const propsStr = processPropertiesString(propsMatch[1]);
            
            try {
              properties = JSON.parse(`{${propsStr}}`);
            } catch (propsError) {
              // If we can't parse as JSON, store as a string property
              properties = { 
                raw: propsMatch[1].trim(),
                relationship: type 
              };
            }
          }
          
          edges.push({
            source: sourceId,
            target: targetId,
            type: type,
            properties: properties
          });
          
          console.log(`Successfully parsed edge: ${type} from ${sourceId} to ${targetId}`);
        }
      } catch (error) {
        console.error('Error parsing edge:', trimmedLine, error);
      }
    }
  });
  
  console.log(`Parsed a total of ${vertices.size} vertices and ${edges.length} edges`);
  
  // Convert to application format
  const nodes: NecromundaNode[] = Array.from(vertices.values()).map(vertex => {
    const { __mg_id__, type, name, ...otherProps } = vertex;
    
    // Extract key properties or provide defaults
    const faction = otherProps.faction || '';
    const category = otherProps.ganger_type || otherProps.category || '';
    
    return {
      id: __mg_id__.toString(),
      type: type,
      name: name || `${type}-${__mg_id__}`,
      faction: faction,
      category: category,
      properties: otherProps
    };
  });
  
  // Convert edges, filtering out any that reference non-existent vertices
  const convertedEdges: NecromundaEdge[] = edges
    .filter(edge => vertices.has(edge.source) && vertices.has(edge.target))
    .map((edge, index) => {
      // Calculate edge weight based on type
      const relationshipStrength = 
        edge.type === 'BELONGS_TO' ? 3 :
        edge.type === 'EQUIPPED_WITH' ? 2 :
        edge.type === 'FOUGHT_IN' ? 4 :
        edge.type === 'HAS_SKILL' ? 2 :
        edge.type === 'HAS_ABILITY' ? 2 : 1;
      
      return {
        id: `e${index}`,
        source: edge.source.toString(),
        target: edge.target.toString(),
        type: edge.type,
        weight: relationshipStrength,
        properties: edge.properties
      };
    });
  
  return {
    nodes,
    edges: convertedEdges
  };
}

/**
 * Process a property string to make it valid JSON
 */
function processPropertiesString(propsStr: string): string {
  // Replace backticked property names with quoted property names
  let processed = propsStr.replace(/`([^`]+)`:/g, '"$1":');
  
  // Replace single quotes with double quotes for property values
  processed = processed.replace(/'([^']*)'/g, '"$1"');
  
  // Handle arrays like ["item1", "item2"]
  processed = processed.replace(/\[([^\]]*)\]/g, (match, content) => {
    // If it's already properly formatted, leave it alone
    if (/^\s*"[^"]*"(?:\s*,\s*"[^"]*")*\s*$/.test(content)) {
      return match;
    }
    
    // Otherwise, try to format it properly
    return '[' + content.split(',')
      .map((item: string) => {
        const trimmed = item.trim();
        if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
          return trimmed;
        }
        return `"${trimmed}"`;
      })
      .join(', ') + ']';
  });
  
  // Quote unquoted property values (that aren't numbers, booleans, or null)
  processed = processed.replace(/: ([^,}\s"][^,}]*?)([,}])/g, ': "$1"$2');
  
  // Handle true/false/null values correctly
  processed = processed.replace(/: (true|false|null)([,}])/g, ': $1$2');
  
  // Handle numeric values
  processed = processed.replace(/: "(-?\d+\.?\d*)"([,}])/g, ': $1$2');
  
  // Ensure property names are quoted
  processed = processed.replace(/([{,]\s*)([a-zA-Z0-9_]+):/g, '$1"$2":');
  
  return processed;
}

/**
 * Extract statistics about the imported graph data
 */
export function extractGraphStats(graph: NecromundaGraph): { 
  nodeTypes: Record<string, number>,
  edgeTypes: Record<string, number>,
  factions: Record<string, number>
} {
  const nodeTypes: Record<string, number> = {};
  const edgeTypes: Record<string, number> = {};
  const factions: Record<string, number> = {};
  
  // Count node types
  graph.nodes.forEach(node => {
    nodeTypes[node.type] = (nodeTypes[node.type] || 0) + 1;
    
    // Count factions if available
    if (node.faction) {
      factions[node.faction] = (factions[node.faction] || 0) + 1;
    }
  });
  
  // Count edge types
  graph.edges.forEach(edge => {
    edgeTypes[edge.type] = (edgeTypes[edge.type] || 0) + 1;
  });
  
  return {
    nodeTypes,
    edgeTypes,
    factions
  };
}