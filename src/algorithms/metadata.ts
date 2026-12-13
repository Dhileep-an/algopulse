import type { AlgorithmId, AlgorithmMetadata } from '../types/algopulse'

export const GRID_ROWS = 21
export const GRID_COLS = 41

export const DEFAULT_START = { row: 10, col: 7 } as const
export const DEFAULT_TARGET = { row: 10, col: 33 } as const

export const WEIGHT_COST = 5

export const ALGORITHMS: Record<AlgorithmId, AlgorithmMetadata> = {
  dijkstra: {
    id: 'dijkstra',
    name: "Dijkstra's Shortest Path",
    shortName: 'Dijkstra',
    weighted: true,
    optimal: true,
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V)',
    tagline: 'Guarantees minimum-cost path across 1× & 5× weighted terrain.',
    pseudocode: [
      'dist[start] <- 0; pq.push(start, 0)',
      'while pq is not empty:',
      '  u <- pq.popMin()',
      '  if u == target: return reconstructPath(u)',
      '  mark u as visited',
      '  for each neighbor v of u (not wall):',
      '    alt <- dist[u] + weight(v)',
      '    if alt < dist[v]: dist[v] <- alt; pq.push(v, alt)',
    ],
  },
  astar: {
    id: 'astar',
    name: 'A* Search (Manhattan)',
    shortName: 'A* Search',
    weighted: true,
    optimal: true,
    timeComplexity: 'O(E log V)',
    spaceComplexity: 'O(V)',
    tagline: 'Heuristic-guided weighted search minimizing f(n) = g(n) + h(n).',
    pseudocode: [
      'g[start] <- 0; f[start] <- h(start, target)',
      'while openSet is not empty:',
      '  u <- openSet.popLowestF()',
      '  if u == target: return reconstructPath(u)',
      '  move u to closedSet (visited)',
      '  for each neighbor v of u (not wall):',
      '    tentativeG <- g[u] + weight(v)',
      '    if tentativeG < g[v]: f[v] <- tentativeG + h(v); push(v)',
    ],
  },
  bfs: {
    id: 'bfs',
    name: 'Breadth-First Search',
    shortName: 'BFS',
    weighted: false,
    optimal: true,
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    tagline: 'Unweighted level-order traversal; guarantees fewest hops (ignores 5× weights).',
    pseudocode: [
      'queue.enqueue(start); visited.add(start)',
      'while queue is not empty:',
      '  u <- queue.dequeue()',
      '  if u == target: return reconstructPath(u)',
      '  mark u as explored',
      '  for each neighbor v of u (not wall):',
      '    if v not in visited:',
      '      visited.add(v); parent[v] <- u; queue.enqueue(v)',
    ],
  },
  dfs: {
    id: 'dfs',
    name: 'Depth-First Search',
    shortName: 'DFS',
    weighted: false,
    optimal: false,
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    tagline: 'Unweighted deep branch exploration; does not guarantee shortest path.',
    pseudocode: [
      'stack.push(start)',
      'while stack is not empty:',
      '  u <- stack.pop()',
      '  if u == target: return reconstructPath(u)',
      '  if u not visited: mark u visited',
      '  for each neighbor v of u (not wall):',
      '    if v not in visited:',
      '      parent[v] <- u; stack.push(v)',
    ],
  },
}

export const ALGORITHM_ORDER: readonly AlgorithmId[] = [
  'dijkstra',
  'astar',
  'bfs',
  'dfs',
]
