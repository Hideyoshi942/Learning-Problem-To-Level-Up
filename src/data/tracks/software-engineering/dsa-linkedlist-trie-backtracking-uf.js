export default {
  slug: 'dsa-linkedlist-trie-backtracking-uf',
  order: 16,
  title: 'Linked List, Trie, Backtracking & Union-Find',
  emoji: '🧩',
  description:
    'Làm chủ 4 nhóm cấu trúc dữ liệu & thuật toán phỏng vấn kinh điển: Linked List (Fast/Slow, Dummy Head, LRU DLL), Trie (Prefix Tree), Backtracking (Choose/Explore/Unchoose + Pruning) và Union-Find (Path Compression + Union by Rank).',
  project: {
    name: 'Autocomplete & Network Connectivity Engine',
    goal: 'Kết hợp Trie cho gợi ý từ khóa O(L), Doubly Linked List cho LRU Cache O(1), và Union-Find để kiểm tra thành phần liên thông trong đồ thị.',
    milestones: [
      'Cài đặt Linked List reversal & cycle detection không tốn thêm bộ nhớ O(1) space',
      'Xây dựng Trie hỗ trợ insert, search và startsWith',
      'Giải bài toán tổ hợp/hoán vị bằng Backtracking kèm cắt tỉa (Pruning)',
      'Tối ưu Union-Find với Path Compression và Union by Rank đạt ~O(α(N))'
    ]
  },
  problems: [
    'Đảo ngược hoặc xóa node đầu danh sách liên kết hay bị lỗi NullPointerException ở edge case',
    'Tìm kiếm prefix trong hàng trăm nghìn từ bằng vòng lặp/HashMap tốn quá nhiều bộ nhớ hoặc chậm',
    'Backtracking không có nhánh cắt tỉa (pruning) bị Time Limit Exceeded (TLE)',
    'Kiểm tra 2 node có cùng thành phần liên thông bằng DFS mỗi lần query mất O(V + E)'
  ],
  concepts: [
    {
      name: 'Linked List: Fast/Slow & Reversal',
      icon: '🔗',
      explain:
        'Kỹ thuật 2 con trỏ Fast (đi 2 bước) và Slow (đi 1 bước) giúp tìm điểm giữa hoặc phát hiện chu trình (Floyd Cycle Detection) với O(1) bộ nhớ. Đảo ngược Linked List dùng 3 con trỏ prev, curr, next.',
      tip: 'Khi phát hiện chu trình, đặt 1 con trỏ về head và đi cùng tốc độ 1 bước — nơi 2 con trỏ gặp lại chính là điểm bắt đầu chu trình.',
      example: `ListNode prev = null, curr = head;
while (curr != null) {
  ListNode next = curr.next;
  curr.next = prev;
  prev = curr;
  curr = next;
}`
    },
    {
      name: 'Dummy Head & LRU Doubly Linked List',
      icon: '🧱',
      explain:
        'Dummy Head (node giả đứng trước head) loại bỏ hoàn toàn các nhánh if kiểm tra head == null khi thêm/xóa node đầu. Doubly Linked List kết hợp HashMap tạo nên LRU Cache với get/put O(1).',
      tip: 'Trong LRU Cache, luôn giữ 2 sentinel node head và tail giả để thao tác remove(node) và addFirst(node) không bao giờ gặp null.',
      example: `ListNode dummy = new ListNode(0, head);
ListNode curr = dummy;
// Thao tác trên curr.next an toàn tuyệt đối`
    },
    {
      name: 'Trie (Prefix Tree)',
      icon: '🌲',
      explain:
        'Trie lưu trữ tập từ vựng theo từng ký tự trên cây, chia sẻ tiền tố chung. Độ phức tạp insert, search và startsWith chỉ phụ thuộc độ dài từ O(L), không phụ thuộc số lượng từ N.',
      tip: 'Với bảng chữ cái tiếng Anh thường (a-z), dùng mảng TrieNode[26] nhanh và ít overhead hơn HashMap<Character, TrieNode>.',
      example: `class TrieNode {
  TrieNode[] children = new TrieNode[26];
  boolean isEnd = false;
}`
    },
    {
      name: 'Backtracking: Choose / Explore / Unchoose',
      icon: '🔀',
      explain:
        'Backtracking thử từng lựa chọn (Choose), đệ quy đi sâu (Explore), rồi hoàn tác trạng thái (Unchoose) để thử nhánh khác. Kết hợp Pruning (cắt tỉa sớm khi tổng vượt target hoặc nhánh chắc chắn sai) giúp giảm mạnh không gian tìm kiếm.',
      tip: 'Luôn sort mảng đầu vào trước khi backtrack nếu bài toán yêu cầu tránh trùng lặp (Combination Sum II, Subsets II).',
      example: `void backtrack(int start, List<Integer> path) {
  res.add(new ArrayList<>(path));
  for (int i = start; i < nums.length; i++) {
    path.add(nums[i]);       // Choose
    backtrack(i + 1, path);  // Explore
    path.remove(path.size() - 1); // Unchoose
  }
}`
    },
    {
      name: 'Union-Find (Disjoint Set Union)',
      icon: '🕸️',
      explain:
        'Union-Find quản lý các tập hợp rời nhau với 2 phép toán: find(x) tìm đại diện gốc và union(x, y) gộp 2 tập hợp. Kết hợp Path Compression (nén đường đi khi find) và Union by Rank (gộp cây thấp vào cây cao) đạt độ phức tạp gần như O(1).',
      tip: 'Union-Find cực mạnh cho bài toán đếm số thành phần liên thông, phát hiện chu trình đồ thị vô hướng, và thuật toán Kruskal.',
      example: `int find(int x) {
  if (parent[x] != x) parent[x] = find(parent[x]); // Path Compression
  return parent[x];
}`
    },
    {
      name: 'Pattern Recognition Cheat Sheet',
      icon: '🎯',
      explain:
        'Nhận diện nhanh: cần O(1) eviction theo thứ tự dùng gần nhất -> HashMap + DLL; tìm prefix/autocomplete -> Trie; liệt kê mọi tổ hợp/hoán vị/chia tập -> Backtracking; gộp nhóm/kiểm tra kết nối động -> Union-Find.',
      tip: 'Trước khi code, hãy xác định input size N: nếu N <= 20 thường là Backtracking/Bitmask; nếu N >= 10^5 cần O(N log N) hoặc O(N) như Union-Find/Trie.',
      example: `// N <= 15: Backtracking O(2^N) hoặc O(N!)
// N <= 10^5: Union-Find O(N * α(N))`
    }
  ],
  demos: [
    {
      title: 'Union-Find với Path Compression & Union by Rank (Java)',
      language: 'java',
      code: `public class UnionFindDemo {
  private final int[] parent;
  private final int[] rank;
  private int components;

  public UnionFindDemo(int n) {
    parent = new int[n];
    rank = new int[n];
    components = n;
    for (int i = 0; i < n; i++) parent[i] = i;
  }

  public int find(int x) {
    if (parent[x] != x) parent[x] = find(parent[x]);
    return parent[x];
  }

  public boolean union(int a, int b) {
    int ra = find(a), rb = find(b);
    if (ra == rb) return false;
    if (rank[ra] < rank[rb]) parent[ra] = rb;
    else if (rank[ra] > rank[rb]) parent[rb] = ra;
    else { parent[rb] = ra; rank[ra]++; }
    components--;
    return true;
  }

  public static void main(String[] args) {
    UnionFindDemo uf = new UnionFindDemo(5);
    uf.union(0, 1);
    uf.union(1, 2);
    uf.union(3, 4);
    System.out.println("Components: " + uf.components); // 2
  }
}`
    },
    {
      title: 'Trie Prefix Tree Insert & Search (Pure JS)',
      language: 'javascript',
      code: `class TrieNode {
  constructor() {
    this.children = {};
    this.isEnd = false;
  }
}

class Trie {
  constructor() {
    this.root = new TrieNode();
  }
  insert(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.children[ch]) node.children[ch] = new TrieNode();
      node = node.children[ch];
    }
    node.isEnd = true;
  }
  startsWith(prefix) {
    let node = this.root;
    for (const ch of prefix) {
      if (!node.children[ch]) return false;
      node = node.children[ch];
    }
    return true;
  }
}

const trie = new Trie();
trie.insert("spring");
trie.insert("sprint");
console.log("startsWith 'spr':", trie.startsWith("spr"));
console.log("startsWith 'spa':", trie.startsWith("spa"));`
    }
  ],
  codingChallenges: [
    {
      id: 'dsa-union-find-components',
      title: 'Count Connected Components (Union-Find)',
      difficulty: 'Medium',
      description:
        'Cho n đỉnh (từ 0 đến n - 1) và danh sách cạnh edges = [[u, v], ...]. Hãy dùng Union-Find (Path Compression) để đếm số thành phần liên thông của đồ thị.',
      js: {
        starterCode: `function countComponents(n, edges) {
  // Trả về số thành phần liên thông
}`,
        solution: `function countComponents(n, edges) {
  const parent = Array.from({ length: n }, (_, i) => i);
  let components = n;

  function find(x) {
    if (parent[x] !== x) {
      parent[x] = find(parent[x]);
    }
    return parent[x];
  }

  for (const [u, v] of edges) {
    const ru = find(u);
    const rv = find(v);
    if (ru !== rv) {
      parent[rv] = ru;
      components--;
    }
  }
  return components;
}`,
        testCases: [
          { input: [5, [[0, 1], [1, 2], [3, 4]]], expected: 2 },
          { input: [5, [[0, 1], [1, 2], [2, 3], [3, 4]]], expected: 1 },
          { input: [4, []], expected: 4 }
        ]
      },
      java: {
        starterCode: `public class ConnectedComponents {
  public static int countComponents(int n, int[][] edges) {
    // Dùng Union-Find trả về số thành phần liên thông
    return n;
  }
}`,
        solution: `public class ConnectedComponents {
  public static int countComponents(int n, int[][] edges) {
    int[] parent = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;
    int components = n;
    for (int[] edge : edges) {
      int ru = find(parent, edge[0]);
      int rv = find(parent, edge[1]);
      if (ru != rv) {
        parent[rv] = ru;
        components--;
      }
    }
    return components;
  }

  private static int find(int[] parent, int x) {
    if (parent[x] != x) {
      parent[x] = find(parent, parent[x]);
    }
    return parent[x];
  }
}`,
        checks: {
          mustContain: [
            { pattern: 'ConnectedComponents', label: 'Khai báo class ConnectedComponents' },
            { pattern: 'find', label: 'Hàm find với Path Compression' },
            { pattern: 'components', label: 'Theo dõi biến components' }
          ]
        },
        junitTest: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

class ConnectedComponentsTest {
  @Test
  void shouldCountTwoComponents() {
    int[][] edges = {{0, 1}, {1, 2}, {3, 4}};
    assertEquals(2, ConnectedComponents.countComponents(5, edges));
  }
}`
      }
    }
  ],
  callouts: [
    {
      type: 'tip',
      icon: '💡',
      title: 'Luôn dùng Dummy Head cho Linked List',
      body: 'Tạo một node giả đứng trước head giúp bạn không cần viết code xử lý riêng cho trường hợp xóa hoặc chèn ở vị trí đầu tiên.'
    },
    {
      type: 'info',
      icon: '🧠',
      title: 'Đừng quên Unchoose trong Backtracking',
      body: 'Nếu bạn quên pop/xóa phần tử vừa thêm sau khi gọi đệ quy, các nhánh sau sẽ bị dính dữ liệu rác từ nhánh trước.'
    }
  ],
  quiz: [
    {
      q: 'Độ phức tạp bộ nhớ của thuật toán Floyd Cycle Detection (Fast/Slow pointers) là bao nhiêu?',
      options: ['O(N)', 'O(log N)', 'O(1)', 'O(N^2)'],
      answer: 2,
      explain: 'Chỉ dùng 2 con trỏ fast và slow nên bộ nhớ phụ là O(1).'
    },
    {
      q: 'Trong Trie, độ phức tạp thời gian để kiểm tra startsWith(prefix) với prefix có độ dài L là bao nhiêu?',
      options: ['O(N * L)', 'O(L)', 'O(log N)', 'O(1)'],
      answer: 1,
      explain: 'Chỉ cần duyệt đúng L ký tự của prefix từ gốc cây Trie.'
    },
    {
      q: 'Hai kỹ thuật tối ưu giúp Union-Find đạt độ phức tạp gần như O(1) mỗi thao tác là gì?',
      options: [
        'Binary Search & Memoization',
        'Path Compression & Union by Rank/Size',
        'Two Pointers & Sliding Window',
        'Dummy Head & Sentinel Tail'
      ],
      answer: 1,
      explain: 'Path Compression làm phẳng cây khi find, còn Union by Rank tránh cây bị lệch.'
    },
    {
      q: 'Cấu trúc dữ liệu nào kết hợp với HashMap để tạo thành LRU Cache có get/put O(1)?',
      options: ['Singly Linked List', 'Binary Search Tree', 'Doubly Linked List', 'Trie'],
      answer: 2,
      explain: 'Doubly Linked List cho phép xóa một node bất kỳ ở giữa và đưa lên đầu trong O(1).'
    },
    {
      q: 'Mục đích của Pruning (cắt tỉa) trong Backtracking là gì?',
      options: [
        'Tăng kích thước bộ nhớ heap',
        'Dừng sớm các nhánh chắc chắn không dẫn tới lời giải hợp lệ để giảm thời gian chạy',
        'Chuyển đệ quy thành Union-Find',
        'Sắp xếp kết quả đầu ra theo thứ tự từ điển'
      ],
      answer: 1,
      explain: 'Pruning loại bỏ nhánh vô vọng ngay lập tức, tránh duyệt thừa.'
    }
  ]
};
