import { NecromundaGraph, NecromundaNode, NecromundaEdge } from '@shared/schema';

interface MemgraphVertex {
  __mg_id__: number;
  name: string;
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
  const nodeTypes: Set<string> = new Set();
  
  // Process line by line
  const lines = content.split('\n');
  
  lines.forEach(line => {
    // Skip empty lines and comments
    if (!line.trim() || line.trim().startsWith('//')) {
      return;
    }
    
    // Process vertex creation
    if (line.includes('CREATE (:__mg_vertex__:')) {
      try {
        // Extract the vertex type and properties
        const typeMatch = line.match(/CREATE \(:__mg_vertex__:`([^`]+)`/);
        if (!typeMatch) return;
        
        const type = typeMatch[1];
        nodeTypes.add(type);
        
        // Extract the JSON-like properties
        const propsMatch = line.match(/{([^}]+)}/);
        if (!propsMatch) return;
        
        // Convert the property string to a valid JSON string
        let propsStr = propsMatch[1].replace(/`([^`]+)`:/g, '"$1":');
        propsStr = propsStr.replace(/: ([^,}]+)([,}])/g, (match, value, end) => {
          // If value is not already quoted and not a number or boolean
          if (!value.startsWith('"') && 
              !value.startsWith('[') && 
              !value.startsWith('{') && 
              !['true', 'false', 'null'].includes(value) && 
              isNaN(Number(value))) {
            return ': "' + value + '"' + end;
          }
          return ': ' + value + end;
        });
        
        // Parse the properties
        const props = JSON.parse(`{${propsStr}}`);
        vertices.set(props.__mg_id__, { ...props, type });
      } catch (error) {
        console.error('Error parsing vertex:', line, error);
      }
    }
    
    // Process edge creation
    if (line.includes('MATCH (u:__mg_vertex__), (v:__mg_vertex__) WHERE') && 
        line.includes('CREATE (u)-[')) {
      try {
        // Extract source and target IDs
        const sourceMatch = line.match(/u.__mg_id__ = (\d+)/);
        const targetMatch = line.match(/v.__mg_id__ = (\d+)/);
        
        if (!sourceMatch || !targetMatch) return;
        
        const source = parseInt(sourceMatch[1]);
        const target = parseInt(targetMatch[1]);
        
        // Extract relationship type
        const typeMatch = line.match(/CREATE \(u\)-\[:`([^`]+)`/);
        if (!typeMatch) return;
        
        const type = typeMatch[1];
        
        // Extract properties if they exist
        let properties = {};
        const propsMatch = line.match(/\{([^}]+)}/);
        
        if (propsMatch) {
          // Convert property string to valid JSON
          let propsStr = propsMatch[1].replace(/`([^`]+)`:/g, '"$1":');
          propsStr = propsStr.replace(/: ([^,}]+)([,}])/g, (match, value, end) => {
            if (!value.startsWith('"') && 
                !value.startsWith('[') && 
                !value.startsWith('{') && 
                !['true', 'false', 'null'].includes(value) && 
                isNaN(Number(value))) {
              return ': "' + value + '"' + end;
            }
            return ': ' + value + end;
          });
          
          try {
            properties = JSON.parse(`{${propsStr}}`);
          } catch (e) {
            console.error('Error parsing edge properties:', propsStr);
          }
        }
        
        edges.push({ source, target, type, properties });
      } catch (error) {
        console.error('Error parsing edge:', line, error);
      }
    }
  });
  
  // Convert to application format
  const nodes: NecromundaNode[] = Array.from(vertices.values()).map(vertex => {
    const { __mg_id__, type, name, ...properties } = vertex;
    const faction = properties.faction || '';
    const category = properties.ganger_type || properties.category || '';
    
    return {
      id: __mg_id__.toString(),
      type,
      name,
      faction,
      category,
      properties
    };
  });
  
  // Convert edges, ensuring references exist
  const convertedEdges: NecromundaEdge[] = edges
    .filter(edge => vertices.has(edge.source) && vertices.has(edge.target))
    .map((edge, index) => {
      // Calculate the weight based on some properties
      // This could use relationship-specific logic based on type
      const relationshipStrength = 
        edge.type === 'BELONGS_TO' ? 3 :
        edge.type === 'EQUIPPED_WITH' ? 2 :
        edge.type === 'FOUGHT_IN' ? 4 : 1;
      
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