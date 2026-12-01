export default {
  slug: 'dsa-trees-graphs-bfs-dfs',
  order: 9,
  title: 'DSA: Trees, Graphs, BFS & DFS',
  emoji: '🌲',
  description:
    'Làm chủ duyệt cây nhị phân, đồ thị 2D, tìm đường đi ngắn nhất bằng BFS và phát hiện chu trình bằng Topological Sort.',
  project: 'Xây dựng bộ giải mê cung, phân tích phụ thuộc module (dependency graph) và đếm vùng liên thông.',
  problems: [
    'Tính chiều sâu cây nhị phân từ biểu diễn mảng level-order.',
    'Đếm số hòn đảo (connected components) trên lưới 2D.',
    'Kiểm tra đồ thị có hướng có chu trình hay không (Course Schedule).',
    'Tìm đường đi ngắn nhất trên lưới 2D có vật cản bằng BFS.'
  ],
  concepts: [
    {
      name: 'Level-Order Tree & BFS Queue',
      icon: '🌳',
      explain:
        'Duyệt cây theo từng tầng bằng Queue; số tầng chính là chiều sâu tối đa của cây.',
      tip: 'Với mảng level-order [3,9,20,null,null,15,7], con trái ở 2*i+1 và con phải ở 2*i+2 (hoặc dựng queue).',
      example: 'const depth = (i) => (i >= arr.length || arr[i] === null) ? 0 : 1 + Math.max(depth(2*i+1), depth(2*i+2));'
    },
    {
      name: 'Grid DFS (Flood Fill)',
      icon: '🏝️',
      explain:
        'Khi gặp ô đất "1", tăng biến đếm và dùng DFS/BFS đánh dấu toàn bộ ô "1" kề nhau thành "0" để tránh đếm lại.',
      tip: 'Kiểm tra biên r < 0 || c < 0 || r >= rows || c >= cols ngay đầu hàm DFS.',
      example: 'grid[r][c] = "0"; dfs(r+1,c); dfs(r-1,c); dfs(r,c+1); dfs(r,c-1);'
    },
    {
      name: 'Topological Sort (Kahn BFS)',
      icon: '🔀',
      explain:
        'Tính bậc vào (in-degree) của mỗi đỉnh; đẩy các đỉnh bậc 0 vào Queue, giảm bậc các đỉnh kề khi pop. Nếu số đỉnh đã thăm == numCourses thì không có chu trình.',
      tip: 'Rất hữu ích cho bài toán lập lịch môn học hoặc build dependency.',
      example: 'if (--indegree[next] === 0) queue.push(next);'
    },
    {
      name: 'Shortest Path in Unweighted Graph (BFS)',
      icon: '🧭',
      explain:
        'BFS đảm bảo lần đầu tiên chạm tới đích là đường đi ngắn nhất trên đồ thị không trọng số.',
      tip: 'Luôn đánh dấu visited ngay lúc đẩy vào Queue, không đợi lúc pop ra để tránh đẩy trùng.',
      example: 'grid[nr][nc] = 1; queue.push([nr, nc, dist + 1]);'
    },
    {
      name: '8-Directional Grid Movement',
      icon: '✴️',
      explain:
        'Dùng mảng dirs 8 hướng (ngang, dọc, chéo) để duyệt các ô lân cận trong Shortest Path in Binary Matrix.',
      tip: 'Kiểm tra ô bắt đầu (0,0) và ô đích (n-1,n-1) phải bằng 0 trước khi chạy BFS.',
      example: 'if (grid[0][0] !== 0 || grid[n-1][n-1] !== 0) return -1;'
    }
  ],
  demos: [
    {
      title: 'Java: Number of Islands (DFS Flood Fill)',
      language: 'java',
      code:
        'public class IslandsDemo {\n' +
        '    public int numIslands(char[][] grid) {\n' +
        '        int count = 0;\n' +
        '        for (int r = 0; r < grid.length; r++) {\n' +
        '            for (int c = 0; c < grid[0].length; c++) {\n' +
        '                if (grid[r][c] == \'1\') {\n' +
        '                    count++;\n' +
        '                    dfs(grid, r, c);\n' +
        '                }\n' +
        '            }\n' +
        '        }\n' +
        '        return count;\n' +
        '    }\n' +
        '    private void dfs(char[][] g, int r, int c) {\n' +
        '        if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != \'1\') return;\n' +
        '        g[r][c] = \'0\';\n' +
        '        dfs(g, r + 1, c); dfs(g, r - 1, c); dfs(g, r, c + 1); dfs(g, r, c - 1);\n' +
        '    }\n' +
        '}'
    },
    {
      title: 'JS: Course Schedule (Kahn Topological Sort)',
      language: 'javascript',
      code:
        'function canFinishCourses(numCourses, prerequisites) {\n' +
        '  const adj = Array.from({ length: numCourses }, () => []);\n' +
        '  const indeg = new Array(numCourses).fill(0);\n' +
        '  for (const [a, b] of prerequisites) { adj[b].push(a); indeg[a]++; }\n' +
        '  const q = [];\n' +
        '  for (let i = 0; i < numCourses; i++) if (indeg[i] === 0) q.push(i);\n' +
        '  let visited = 0;\n' +
        '  for (let head = 0; head < q.length; head++) {\n' +
        '    visited++;\n' +
        '    for (const nxt of adj[q[head]]) if (--indeg[nxt] === 0) q.push(nxt);\n' +
        '  }\n' +
        '  return visited === numCourses;\n' +
        '}\n' +
        'console.log("Can finish:", canFinishCourses(2, [[1, 0]]));'
    }
  ],
  codingChallenges: [
    {
      id: 'max-depth-level-order',
      title: 'Maximum Depth of Binary Tree (Level-Order)',
      task: 'Cho mảng level-order biểu diễn cây nhị phân (ví dụ [3,9,20,null,null,15,7]), tính chiều sâu tối đa của cây.',
      fnName: 'maxDepthLevelOrder',
      starterCode:
        'function maxDepthLevelOrder(arr) {\n' +
        '  // TODO\n' +
        '  return 0;\n' +
        '}',
      solution:
        'function maxDepthLevelOrder(arr) {\n' +
        '  function dfs(i) {\n' +
        '    if (i >= arr.length || arr[i] === null || arr[i] === undefined) return 0;\n' +
        '    return 1 + Math.max(dfs(2 * i + 1), dfs(2 * i + 2));\n' +
        '  }\n' +
        '  return dfs(0);\n' +
        '}',
      hint: 'Với node tại index i, con trái ở 2*i + 1 và con phải ở 2*i + 2.',
      testCases: [
        { name: 'Cây 3 tầng', args: [[3, 9, 20, null, null, 15, 7]], expected: 3 },
        { name: 'Cây 2 tầng', args: [[1, null, 2]], expected: 2 },
        { name: 'Cây rỗng', args: [[]], expected: 0 }
      ],
      java: {
        starterCode:
          'class Solution {\n' +
          '    public int maxDepthLevelOrder(Integer[] arr) {\n' +
          '        return 0;\n' +
          '    }\n' +
          '}',
        solution:
          'class Solution {\n' +
          '    public int maxDepthLevelOrder(Integer[] arr) {\n' +
          '        return dfs(arr, 0);\n' +
          '    }\n' +
          '    private int dfs(Integer[] arr, int i) {\n' +
          '        if (i >= arr.length || arr[i] == null) return 0;\n' +
          '        return 1 + Math.max(dfs(arr, 2 * i + 1), dfs(arr, 2 * i + 2));\n' +
          '    }\n' +
          '}',
        checks: {
          mustContain: [
            { pattern: 'Math.max', label: 'Lấy chiều sâu lớn hơn giữa 2 nhánh' },
            { pattern: '2 *', label: 'Truy cập con trái theo index level-order' }
          ]
        },
        junitTest:
          'import static org.junit.jupiter.api.Assertions.*;\n' +
          'import org.junit.jupiter.api.Test;\n' +
          'class SolutionTest {\n' +
          '    @Test void testDepth() {\n' +
          '        assertEquals(3, new Solution().maxDepthLevelOrder(new Integer[]{3,9,20,null,null,15,7}));\n' +
          '    }\n' +
          '}'
      }
    },
    {
      id: 'num-islands',
      title: 'Number of Islands',
      task: 'Đếm số hòn đảo ("1" nối với nhau theo 4 hướng) trong lưới 2D.',
      fnName: 'numIslands',
      starterCode:
        'function numIslands(grid) {\n' +
        '  // TODO: DFS/BFS Flood Fill\n' +
        '  return 0;\n' +
        '}',
      solution:
        'function numIslands(grid) {\n' +
        '  if (!grid.length) return 0;\n' +
        '  const rows = grid.length, cols = grid[0].length;\n' +
        '  let count = 0;\n' +
        '  function dfs(r, c) {\n' +
        '    if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] !== "1") return;\n' +
        '    grid[r][c] = "0";\n' +
        '    dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1);\n' +
        '  }\n' +
        '  for (let r = 0; r < rows; r++) {\n' +
        '    for (let c = 0; c < cols; c++) {\n' +
        '      if (grid[r][c] === "1") { count++; dfs(r, c); }\n' +
        '    }\n' +
        '  }\n' +
        '  return count;\n' +
        '}',
      hint: 'Khi gặp "1", tăng count và dùng DFS đổi toàn bộ ô kề nhau thành "0".',
      testCases: [
        {
          name: '1 hòn đảo lớn',
          args: [[['1','1','1','1','0'],['1','1','0','1','0'],['1','1','0','0','0'],['0','0','0','0','0']]],
          expected: 1
        },
        {
          name: '3 hòn đảo',
          args: [[['1','1','0','0','0'],['1','1','0','0','0'],['0','0','1','0','0'],['0','0','0','1','1']]],
          expected: 3
        },
        { name: 'Không có đảo', args: [[['0','0'],['0','0']]], expected: 0 }
      ],
      java: {
        starterCode:
          'class Solution {\n' +
          '    public int numIslands(char[][] grid) {\n' +
          '        return 0;\n' +
          '    }\n' +
          '}',
        solution:
          'class Solution {\n' +
          '    public int numIslands(char[][] grid) {\n' +
          '        int count = 0;\n' +
          '        for (int r = 0; r < grid.length; r++) {\n' +
          '            for (int c = 0; c < grid[0].length; c++) {\n' +
          '                if (grid[r][c] == \'1\') { count++; dfs(grid, r, c); }\n' +
          '            }\n' +
          '        }\n' +
          '        return count;\n' +
          '    }\n' +
          '    private void dfs(char[][] g, int r, int c) {\n' +
          '        if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != \'1\') return;\n' +
          '        g[r][c] = \'0\';\n' +
          '        dfs(g, r + 1, c); dfs(g, r - 1, c); dfs(g, r, c + 1); dfs(g, r, c - 1);\n' +
          '    }\n' +
          '}',
        checks: {
          mustContain: [
            { pattern: 'dfs(', label: 'Dùng DFS loang trên lưới 2D' },
            { pattern: 'grid', label: 'Đánh dấu ô đã thăm' }
          ]
        },
        junitTest:
          'import static org.junit.jupiter.api.Assertions.*;\n' +
          'import org.junit.jupiter.api.Test;\n' +
          'class SolutionTest {\n' +
          '    @Test void testIslands() {\n' +
          '        char[][] g = {{\'1\',\'0\'},{\'0\',\'1\'}};\n' +
          '        assertEquals(2, new Solution().numIslands(g));\n' +
          '    }\n' +
          '}'
      }
    },
    {
      id: 'can-finish-courses',
      title: 'Course Schedule',
      task: 'Cho numCourses và danh sách prerequisites [a, b] (phải học b trước a), kiểm tra có thể hoàn thành tất cả khóa học không.',
      fnName: 'canFinishCourses',
      starterCode:
        'function canFinishCourses(numCourses, prerequisites) {\n' +
        '  // TODO: Kahn Topological Sort\n' +
        '  return false;\n' +
        '}',
      solution:
        'function canFinishCourses(numCourses, prerequisites) {\n' +
        '  const adj = Array.from({ length: numCourses }, () => []);\n' +
        '  const indeg = new Array(numCourses).fill(0);\n' +
        '  for (const [a, b] of prerequisites) { adj[b].push(a); indeg[a]++; }\n' +
        '  const q = [];\n' +
        '  for (let i = 0; i < numCourses; i++) if (indeg[i] === 0) q.push(i);\n' +
        '  let visited = 0;\n' +
        '  for (let head = 0; head < q.length; head++) {\n' +
        '    visited++;\n' +
        '    for (const nxt of adj[q[head]]) if (--indeg[nxt] === 0) q.push(nxt);\n' +
        '  }\n' +
        '  return visited === numCourses;\n' +
        '}',
      hint: 'Dùng Kahn BFS với mảng indegree; nếu visited === numCourses thì không có chu trình.',
      testCases: [
        { name: 'Không có chu trình', args: [2, [[1, 0]]], expected: true },
        { name: 'Có chu trình', args: [2, [[1, 0], [0, 1]]], expected: false },
        { name: 'Không có điều kiện', args: [3, []], expected: true }
      ],
      java: {
        starterCode:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public boolean canFinish(int numCourses, int[][] prerequisites) {\n' +
          '        return false;\n' +
          '    }\n' +
          '}',
        solution:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public boolean canFinish(int numCourses, int[][] prerequisites) {\n' +
          '        List<List<Integer>> adj = new ArrayList<>();\n' +
          '        for (int i = 0; i < numCourses; i++) adj.add(new ArrayList<>());\n' +
          '        int[] indeg = new int[numCourses];\n' +
          '        for (int[] p : prerequisites) { adj.get(p[1]).add(p[0]); indeg[p[0]]++; }\n' +
          '        Queue<Integer> q = new ArrayDeque<>();\n' +
          '        for (int i = 0; i < numCourses; i++) if (indeg[i] == 0) q.offer(i);\n' +
          '        int visited = 0;\n' +
          '        while (!q.isEmpty()) {\n' +
          '            int cur = q.poll();\n' +
          '            visited++;\n' +
          '            for (int nxt : adj.get(cur)) if (--indeg[nxt] == 0) q.offer(nxt);\n' +
          '        }\n' +
          '        return visited == numCourses;\n' +
          '    }\n' +
          '}',
        checks: {
          mustContain: [
            { pattern: 'indeg', label: 'Tính bậc vào (in-degree) cho Kahn BFS' },
            { pattern: 'Queue', label: 'Dùng Queue duyệt Topological Sort' }
          ]
        },
        junitTest:
          'import static org.junit.jupiter.api.Assertions.*;\n' +
          'import org.junit.jupiter.api.Test;\n' +
          'class SolutionTest {\n' +
          '    @Test void testCourses() {\n' +
          '        assertTrue(new Solution().canFinish(2, new int[][]{{1,0}}));\n' +
          '        assertFalse(new Solution().canFinish(2, new int[][]{{1,0},{0,1}}));\n' +
          '    }\n' +
          '}'
      }
    },
    {
      id: 'shortest-path-binary-matrix',
      title: 'Shortest Path in Binary Matrix',
      task: 'Tìm độ dài đường đi ngắn nhất từ (0,0) đến (n-1,n-1) đi qua các ô 0 theo 8 hướng; trả về -1 nếu không có.',
      fnName: 'shortestPathBinaryMatrix',
      starterCode:
        'function shortestPathBinaryMatrix(grid) {\n' +
        '  // TODO: BFS\n' +
        '  return -1;\n' +
        '}',
      solution:
        'function shortestPathBinaryMatrix(grid) {\n' +
        '  const n = grid.length;\n' +
        '  if (grid[0][0] !== 0 || grid[n - 1][n - 1] !== 0) return -1;\n' +
        '  const dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];\n' +
        '  const q = [[0, 0, 1]];\n' +
        '  grid[0][0] = 1;\n' +
        '  for (let head = 0; head < q.length; head++) {\n' +
        '    const [r, c, d] = q[head];\n' +
        '    if (r === n - 1 && c === n - 1) return d;\n' +
        '    for (const [dr, dc] of dirs) {\n' +
        '      const nr = r + dr, nc = c + dc;\n' +
        '      if (nr >= 0 && nc >= 0 && nr < n && nc < n && grid[nr][nc] === 0) {\n' +
        '        grid[nr][nc] = 1;\n' +
        '        q.push([nr, nc, d + 1]);\n' +
        '      }\n' +
        '    }\n' +
        '  }\n' +
        '  return -1;\n' +
        '}',
      hint: 'Dùng BFS 8 hướng, đánh dấu grid[nr][nc] = 1 ngay khi đẩy vào queue.',
      testCases: [
        { name: 'Lưới 2x2', args: [[[0, 1], [1, 0]]], expected: 2 },
        { name: 'Lưới 3x3', args: [[[0, 0, 0], [1, 1, 0], [1, 1, 0]]], expected: 4 },
        { name: 'Bị chặn đầu', args: [[[1, 0], [0, 0]]], expected: -1 }
      ],
      java: {
        starterCode:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public int shortestPathBinaryMatrix(int[][] grid) {\n' +
          '        return -1;\n' +
          '    }\n' +
          '}',
        solution:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public int shortestPathBinaryMatrix(int[][] grid) {\n' +
          '        int n = grid.length;\n' +
          '        if (grid[0][0] != 0 || grid[n - 1][n - 1] != 0) return -1;\n' +
          '        int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1},{1,1},{1,-1},{-1,1},{-1,-1}};\n' +
          '        Queue<int[]> q = new ArrayDeque<>();\n' +
          '        q.offer(new int[]{0, 0, 1});\n' +
          '        grid[0][0] = 1;\n' +
          '        while (!q.isEmpty()) {\n' +
          '            int[] cur = q.poll();\n' +
          '            if (cur[0] == n - 1 && cur[1] == n - 1) return cur[2];\n' +
          '            for (int[] d : dirs) {\n' +
          '                int nr = cur[0] + d[0], nc = cur[1] + d[1];\n' +
          '                if (nr >= 0 && nc >= 0 && nr < n && nc < n && grid[nr][nc] == 0) {\n' +
          '                    grid[nr][nc] = 1;\n' +
          '                    q.offer(new int[]{nr, nc, cur[2] + 1});\n' +
          '                }\n' +
          '            }\n' +
          '        }\n' +
          '        return -1;\n' +
          '    }\n' +
          '}',
        checks: {
          mustContain: [
            { pattern: 'ArrayDeque', label: 'Dùng Queue cho BFS' },
            { pattern: 'offer', label: 'Đánh dấu visited ngay khi push vào Queue' }
          ]
        },
        junitTest:
          'import static org.junit.jupiter.api.Assertions.*;\n' +
          'import org.junit.jupiter.api.Test;\n' +
          'class SolutionTest {\n' +
          '    @Test void testShortest() {\n' +
          '        assertEquals(2, new Solution().shortestPathBinaryMatrix(new int[][]{{0,1},{1,0}}));\n' +
          '    }\n' +
          '}'
      }
    }
  ],
  quiz: [
    {
      q: 'Tại sao phải đánh dấu visited ngay khi đẩy ô vào Queue trong BFS?',
      options: [
        'Để tiết kiệm bộ nhớ Stack',
        'Để tránh cùng một ô bị nhiều ô khác đẩy trùng vào Queue gây TLE/OOM',
        'Để BFS chạy giống DFS hơn',
        'Không cần thiết, đánh dấu khi pop cũng giống nhau'
      ],
      answer: 1,
      explain: 'Nếu đợi lúc pop mới đánh dấu, nhiều ô kề nhau sẽ đẩy cùng 1 ô vào Queue nhiều lần.'
    },
    {
      q: 'Trong Kahn Topological Sort, khi nào đồ thị có chu trình?',
      options: [
        'Khi tất cả đỉnh đều có bậc vào bằng 0',
        'Khi số đỉnh đã duyệt nhỏ hơn tổng số đỉnh numCourses',
        'Khi Queue rỗng ngay từ đầu nhưng numCourses == 0',
        'Khi có đỉnh bậc ra bằng 0'
      ],
      answer: 1,
      explain: 'Các đỉnh nằm trong chu trình không bao giờ giảm được in-degree về 0 nên không được đưa vào Queue.'
    },
    {
      q: 'Với mảng level-order, nếu node cha ở index i thì con phải nằm ở đâu?',
      options: ['i + 2', '2 * i', '2 * i + 2', '2 * i + 1'],
      answer: 2,
      explain: 'Con trái ở 2*i + 1 và con phải ở 2*i + 2 (đánh số từ 0).'
    },
    {
      q: 'Thuật toán nào phù hợp nhất để tìm đường đi ngắn nhất trên lưới không trọng số?',
      options: ['DFS', 'BFS', 'Topological Sort', 'Binary Search'],
      answer: 1,
      explain: 'BFS duyệt theo từng lớp khoảng cách nên lần đầu chạm đích luôn là ngắn nhất.'
    }
  ]
};
