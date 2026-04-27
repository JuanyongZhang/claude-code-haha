/**
 * TypeScript Graph Iterator
 * Provides flexible graph traversal capabilities (DFS, BFS) with TypeScript support.
 */

/**
 * Node in a graph
 */
export interface Node<V = string> {
  id: V;
  data?: any;
}

/**
 * Edge connecting two nodes
 */
export interface Edge<V = string> {
  from: V;
  to: V;
  weight?: number;
}

/**
 * Graph type (adjacency list)
 */
export interface Graph<V = string> {
  [key: string]: {
    edges: Array<Edge<V>>;
    data?: any;
  };
}

/**
 * Graph traversal callback result
 */
export interface TraversalResult<T, V = string> {
  nodes: Array<T>;
  edges: Array<Edge<V>>;
}

/**
 * Depth-First Search iterator
 * Traverses the graph using depth-first search (DFS)
 *
 * @param graph - The graph to traverse
 * @param options - DFS options
 * @returns Iterator for DFS traversal
 */
export function createDFSIterator<V>(
  graph: Graph<V>
): {
  next(): TraversalResult<Node<V> & { visited: boolean } | undefined>;
  current(): Node<V> | undefined;
  done(): boolean;
} {
  const visited = new Set<V>();
  const nodeStack: (Node<V> & { visited: boolean })[] = [];
  let currentNode: Node<V> | undefined;

  function* traverse() {
    // Start from the first node if no starting node specified
    const keys = Object.keys(graph);
    if (keys.length > 0) {
      nodeStack.push(graph[keys[0]]);
    }

    while (nodeStack.length > 0) {
      const current = nodeStack.pop();
      if (!current) continue;

      currentNode = current as Node<V> & { visited: boolean };
      visited.add(current.id);

      // Add neighbors to stack (in reverse order for correct traversal)
      const neighbors = current.edges?.map(e => graph[e.to]) || [];
      const reversedNeighbors = [...neighbors].reverse();
      for (const neighbor of reversedNeighbors) {
        nodeStack.push({
          ...neighbor,
          visited: true,
          edges: [],
        });
      }

      yield currentNode;
    }
  }

  return {
    next: () => traverse().next(),
    current: () => currentNode,
    done: () => nodeStack.length === 0,
  };
}

/**
 * Breadth-First Search iterator
 * Traverses the graph using breadth-first search (BFS)
 *
 * @param graph - The graph to traverse
 * @param options - BFS options
 * @returns Iterator for BFS traversal
 */
export function createBFSIterator<V>(
  graph: Graph<V>
): {
  next(): TraversalResult<Node<V> & { visited: boolean } | undefined>;
  current(): Node<V> | undefined;
  done(): boolean;
} {
  const visited = new Set<V>();
  const nodeQueue: (Node<V> & { visited: boolean })[] = [];
  let currentNode: Node<V> | undefined;

  function* traverse() {
    // Start from the first node if no starting node specified
    const keys = Object.keys(graph);
    if (keys.length > 0) {
      nodeQueue.push(graph[keys[0]]);
    }

    while (nodeQueue.length > 0) {
      const current = nodeQueue.shift();
      if (!current) continue;

      currentNode = current as Node<V> & { visited: boolean };
      visited.add(current.id);

      // Add neighbors to queue
      const neighbors = current.edges?.map(e => graph[e.to]) || [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor.id)) {
          nodeQueue.push({
            ...neighbor,
            visited: true,
            edges: [],
          });
        }
      }

      yield currentNode;
    }
  }

  return {
    next: () => traverse().next(),
    current: () => currentNode,
    done: () => nodeQueue.length === 0,
  };
}

/**
 * Iterates over all nodes and edges in a graph
 *
 * @param graph - The graph to iterate
 * @returns Iterator for full graph traversal
 */
export function createGraphIterator<V>(
  graph: Graph<V>
): {
  next(): TraversalResult<Node<V> & { visited: boolean } | undefined>;
  current(): Node<V> | undefined;
  done(): boolean;
} {
  const visited = new Set<V>();
  const nodeStack: (Node<V> & { visited: boolean })[] = [];
  let currentNode: Node<V> | undefined;

  function* traverse() {
    const keys = Object.keys(graph);
    for (const key of keys) {
      const node = graph[key];
      if (!visited.has(node.id)) {
        nodeStack.push(node);
      }
    }

    while (nodeStack.length > 0) {
      const current = nodeStack.pop();
      if (!current || visited.has(current.id)) continue;

      currentNode = current as Node<V> & { visited: boolean };
      visited.add(current.id);

      const neighbors = current.edges?.map(e => graph[e.to]) || [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor.id)) {
          nodeStack.push({
            ...neighbor,
            visited: true,
            edges: [],
          });
        }
      }

      yield currentNode;
    }
  }

  return {
    next: () => traverse().next(),
    current: () => currentNode,
    done: () => nodeStack.length === 0,
  };
}

/**
 * Example usage of the graph iterators
 */
export function demonstrateGraphIterators(): void {
  // Create a sample graph
  const graph: Graph<number> = {
    0: {
      edges: [{ to: 1 }, { to: 2 }],
      data: "start",
    },
    1: {
      edges: [{ to: 3 }],
      data: "middle",
    },
    2: {
      edges: [{ to: 3 }, { to: 4 }],
      data: "branch",
    },
    3: {
      edges: [{ to: 5 }],
      data: "leaf1",
    },
    4: {
      edges: [],
      data: "leaf2",
    },
    5: {
      edges: [],
      data: "end",
    },
  };

  console.log("=== DFS Traversal ===");
  const dfsIterator = createDFSIterator(graph);
  for (const node of graphIterator(graph)) {
    console.log(`Node: ${node.data}, Id: ${node.id}`);
  }

  console.log("\n=== BFS Traversal ===");
  const bfsIterator = createBFSIterator(graph);
  for (const node of graphIterator(graph)) {
    console.log(`Node: ${node.data}, Id: ${node.id}`);
  }
}

// Export the demo function for convenient usage
export const { graphIterator } = {
  graphIterator: createGraphIterator,
};
