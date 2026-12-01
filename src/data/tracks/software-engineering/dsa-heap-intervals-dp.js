export default {
  slug: 'dsa-heap-intervals-dp',
  order: 10,
  title: 'DSA: Heap, Intervals & Dynamic Programming',
  emoji: '📈',
  description:
    'Giải quyết các bài toán gộp khoảng thời gian, Top-K phần tử bằng Heap/Bucket Sort và quy hoạch động (1D DP, Unbounded Knapsack).',
  project: 'Xây dựng bộ tối ưu lịch họp, thống kê Top-K API chậm nhất và tính toán chi phí tối ưu.',
  problems: [
    'Gộp các khoảng thời gian chồng lấn (Merge Intervals).',
    'Tìm K phần tử xuất hiện nhiều nhất trong O(n) hoặc O(n log k).',
    'Tối ưu tổng giá trị không liền kề (House Robber).',
    'Tìm số lượng đồng xu ít nhất để đổi ra số tiền cho trước (Coin Change).'
  ],
  concepts: [
    {
      name: 'Sort & Merge Intervals',
      icon: '📅',
      explain:
        'Sắp xếp các khoảng theo điểm bắt đầu tăng dần; nếu khoảng sau có start <= last.end thì gộp bằng Math.max(last.end, cur.end).',
      tip: 'Luôn kiểm tra mảng rỗng trước khi lấy intervals[0].',
      example: 'if (cur[0] <= last[1]) last[1] = Math.max(last[1], cur[1]); else res.push(cur);'
    },
    {
      name: 'Top-K Frequent (Bucket Sort / Min-Heap)',
      icon: '🏆',
      explain:
        'Đếm tần suất bằng Hash Map, sau đó dùng Min-Heap kích thước K (O(n log k)) hoặc Bucket Sort theo tần suất (O(n)).',
      tip: 'Bucket Sort đạt O(n) vì tần suất tối đa của một phần tử không vượt quá n.',
      example: 'buckets[freq].push(num);'
    },
    {
      name: '1D DP (House Robber)',
      icon: '🏠',
      explain:
        'Tại nhà i, chọn giữa bỏ qua (prev1) hoặc trộm nhà i + kết quả tại i-2 (prev2 + nums[i]).',
      tip: 'Chỉ cần 2 biến prev1, prev2 để tối ưu bộ nhớ từ O(n) xuống O(1).',
      example: 'const cur = Math.max(prev1, prev2 + n); prev2 = prev1; prev1 = cur;'
    },
    {
      name: 'Unbounded Knapsack (Coin Change)',
      icon: '🪙',
      explain:
        'dp[a] là số xu ít nhất để tạo tổng a. Khởi tạo dp[0] = 0, các ô khác = amount + 1, rồi duyệt từng đồng xu.',
      tip: 'Nếu dp[amount] > amount sau khi tính xong thì trả về -1.',
      example: 'dp[a] = Math.min(dp[a], dp[a - coin] + 1);'
    },
    {
      name: 'Greedy vs Dynamic Programming',
      icon: '⚖️',
      explain:
        'Greedy chỉ chọn tối ưu cục bộ (đúng với Merge Intervals), còn Coin Change với mệnh giá bất kỳ bắt buộc phải dùng DP.',
      tip: 'Thử phản ví dụ [1, 3, 4] với amount = 6: Greedy chọn 4+1+1 (3 xu), DP chọn 3+3 (2 xu).',
      example: '// Luôn kiểm tra tính chất optimal substructure trước khi chọn Greedy'
    }
  ],
  demos: [
    {
      title: 'Java: Merge Intervals',
      language: 'java',
      code:
        'import java.util.*;\n\n' +
        'public class MergeIntervalsDemo {\n' +
        '    public int[][] merge(int[][] intervals) {\n' +
        '        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));\n' +
        '        List<int[]> res = new ArrayList<>();\n' +
        '        for (int[] in : intervals) {\n' +
        '            if (res.isEmpty() || res.get(res.size() - 1)[1] < in[0]) {\n' +
        '                res.add(in);\n' +
        '            } else {\n' +
        '                res.get(res.size() - 1)[1] = Math.max(res.get(res.size() - 1)[1], in[1]);\n' +
        '            }\n' +
        '        }\n' +
        '        return res.toArray(new int[res.size()][]);\n' +
        '    }\n' +
        '}'
    },
    {
      title: 'JS: Coin Change (Bottom-Up DP)',
      language: 'javascript',
      code:
        'function coinChange(coins, amount) {\n' +
        '  const dp = new Array(amount + 1).fill(amount + 1);\n' +
        '  dp[0] = 0;\n' +
        '  for (let a = 1; a <= amount; a++) {\n' +
        '    for (const c of coins) {\n' +
        '      if (a - c >= 0) dp[a] = Math.min(dp[a], dp[a - c] + 1);\n' +
        '    }\n' +
        '  }\n' +
        '  return dp[amount] > amount ? -1 : dp[amount];\n' +
        '}\n' +
        'console.log("Coins [1,2,5], amount 11 ->", coinChange([1, 2, 5], 11));'
    }
  ],
  codingChallenges: [
    {
      id: 'merge-intervals',
      title: 'Merge Intervals',
      task: 'Gộp tất cả các khoảng [start, end] bị chồng lấn và trả về mảng các khoảng không giao nhau.',
      fnName: 'mergeIntervals',
      starterCode:
        'function mergeIntervals(intervals) {\n' +
        '  // TODO\n' +
        '  return [];\n' +
        '}',
      solution:
        'function mergeIntervals(intervals) {\n' +
        '  if (!intervals.length) return [];\n' +
        '  intervals.sort((a, b) => a[0] - b[0]);\n' +
        '  const res = [intervals[0].slice()];\n' +
        '  for (let i = 1; i < intervals.length; i++) {\n' +
        '    const last = res[res.length - 1];\n' +
        '    if (intervals[i][0] <= last[1]) {\n' +
        '      last[1] = Math.max(last[1], intervals[i][1]);\n' +
        '    } else {\n' +
        '      res.push(intervals[i].slice());\n' +
        '    }\n' +
        '  }\n' +
        '  return res;\n' +
        '}',
      hint: 'Sort theo start tăng dần rồi so sánh intervals[i][0] <= last[1].',
      testCases: [
        { name: 'Có chồng lấn', args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
        { name: 'Chạm biên', args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
        { name: 'Chưa sắp xếp', args: [[[4, 7], [1, 4]]], expected: [[1, 7]] }
      ],
      java: {
        starterCode:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public int[][] merge(int[][] intervals) {\n' +
          '        return new int[0][];\n' +
          '    }\n' +
          '}',
        solution:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public int[][] merge(int[][] intervals) {\n' +
          '        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));\n' +
          '        List<int[]> res = new ArrayList<>();\n' +
          '        for (int[] in : intervals) {\n' +
          '            if (res.isEmpty() || res.get(res.size() - 1)[1] < in[0]) {\n' +
          '                res.add(in);\n' +
          '            } else {\n' +
          '                res.get(res.size() - 1)[1] = Math.max(res.get(res.size() - 1)[1], in[1]);\n' +
          '            }\n' +
          '        }\n' +
          '        return res.toArray(new int[res.size()][]);\n' +
          '    }\n' +
          '}',
        checks: {
          mustContain: [
            { pattern: 'Arrays.sort', label: 'Sắp xếp khoảng theo điểm bắt đầu' },
            { pattern: 'Math.max', label: 'Cập nhật điểm kết thúc khi gộp' }
          ]
        },
        junitTest:
          'import static org.junit.jupiter.api.Assertions.*;\n' +
          'import org.junit.jupiter.api.Test;\n' +
          'class SolutionTest {\n' +
          '    @Test void testMerge() {\n' +
          '        assertArrayEquals(new int[][]{{1,5}}, new Solution().merge(new int[][]{{1,4},{4,5}}));\n' +
          '    }\n' +
          '}'
      }
    },
    {
      id: 'top-k-frequent',
      title: 'Top K Frequent Elements',
      task: 'Trả về k phần tử xuất hiện nhiều nhất trong mảng nums (theo thứ tự tần suất giảm dần).',
      fnName: 'topKFrequent',
      starterCode:
        'function topKFrequent(nums, k) {\n' +
        '  // TODO\n' +
        '  return [];\n' +
        '}',
      solution:
        'function topKFrequent(nums, k) {\n' +
        '  const freq = new Map();\n' +
        '  for (const n of nums) freq.set(n, (freq.get(n) || 0) + 1);\n' +
        '  const buckets = Array.from({ length: nums.length + 1 }, () => []);\n' +
        '  for (const [num, count] of freq) buckets[count].push(num);\n' +
        '  const res = [];\n' +
        '  for (let i = buckets.length - 1; i >= 0 && res.length < k; i--) {\n' +
        '    for (const num of buckets[i]) {\n' +
        '      res.push(num);\n' +
        '      if (res.length === k) break;\n' +
        '    }\n' +
        '  }\n' +
        '  return res;\n' +
        '}',
      hint: 'Đếm tần suất bằng Map rồi dùng Bucket Sort theo tần suất để đạt O(n).',
      testCases: [
        { name: 'Ví dụ chuẩn', args: [[1, 1, 1, 2, 2, 3], 2], expected: [1, 2] },
        { name: 'Một phần tử', args: [[1], 1], expected: [1] },
        { name: 'Số âm', args: [[-1, -1, 2, 2, 2, 3], 2], expected: [2, -1] }
      ],
      java: {
        starterCode:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public int[] topKFrequent(int[] nums, int k) {\n' +
          '        return new int[k];\n' +
          '    }\n' +
          '}',
        solution:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public int[] topKFrequent(int[] nums, int k) {\n' +
          '        Map<Integer, Integer> freq = new HashMap<>();\n' +
          '        for (int n : nums) freq.put(n, freq.getOrDefault(n, 0) + 1);\n' +
          '        PriorityQueue<Integer> pq = new PriorityQueue<>((a, b) -> freq.get(a) - freq.get(b));\n' +
          '        for (int key : freq.keySet()) {\n' +
          '            pq.offer(key);\n' +
          '            if (pq.size() > k) pq.poll();\n' +
          '        }\n' +
          '        int[] res = new int[k];\n' +
          '        for (int i = k - 1; i >= 0; i--) res[i] = pq.poll();\n' +
          '        return res;\n' +
          '    }\n' +
          '}',
        checks: {
          mustContain: [
            { pattern: 'PriorityQueue', label: 'Dùng Min-Heap PriorityQueue kích thước k' },
            { pattern: 'HashMap', label: 'Đếm tần suất bằng HashMap' }
          ]
        },
        junitTest:
          'import static org.junit.jupiter.api.Assertions.*;\n' +
          'import org.junit.jupiter.api.Test;\n' +
          'class SolutionTest {\n' +
          '    @Test void testTopK() {\n' +
          '        assertArrayEquals(new int[]{1,2}, new Solution().topKFrequent(new int[]{1,1,1,2,2,3}, 2));\n' +
          '    }\n' +
          '}'
      }
    },
    {
      id: 'house-robber',
      title: 'House Robber',
      task: 'Tìm tổng tiền lớn nhất có thể lấy từ mảng nums sao cho không chọn 2 phần tử liền kề.',
      fnName: 'rob',
      starterCode:
        'function rob(nums) {\n' +
        '  // TODO: 1D DP\n' +
        '  return 0;\n' +
        '}',
      solution:
        'function rob(nums) {\n' +
        '  let prev2 = 0, prev1 = 0;\n' +
        '  for (const n of nums) {\n' +
        '    const cur = Math.max(prev1, prev2 + n);\n' +
        '    prev2 = prev1;\n' +
        '    prev1 = cur;\n' +
        '  }\n' +
        '  return prev1;\n' +
        '}',
      hint: 'Dùng công thức chuyển trạng thái: cur = Math.max(prev1, prev2 + n).',
      testCases: [
        { name: '4 nhà', args: [[1, 2, 3, 1]], expected: 4 },
        { name: '5 nhà', args: [[2, 7, 9, 3, 1]], expected: 12 },
        { name: '1 nhà', args: [[5]], expected: 5 }
      ],
      java: {
        starterCode:
          'class Solution {\n' +
          '    public int rob(int[] nums) {\n' +
          '        return 0;\n' +
          '    }\n' +
          '}',
        solution:
          'class Solution {\n' +
          '    public int rob(int[] nums) {\n' +
          '        int prev2 = 0, prev1 = 0;\n' +
          '        for (int n : nums) {\n' +
          '            int cur = Math.max(prev1, prev2 + n);\n' +
          '            prev2 = prev1;\n' +
          '            prev1 = cur;\n' +
          '        }\n' +
          '        return prev1;\n' +
          '    }\n' +
          '}',
        checks: {
          mustContain: [
            { pattern: 'Math.max', label: 'Chuyển trạng thái DP tối ưu O(1) bộ nhớ' }
          ]
        },
        junitTest:
          'import static org.junit.jupiter.api.Assertions.*;\n' +
          'import org.junit.jupiter.api.Test;\n' +
          'class SolutionTest {\n' +
          '    @Test void testRob() {\n' +
          '        assertEquals(12, new Solution().rob(new int[]{2,7,9,3,1}));\n' +
          '    }\n' +
          '}'
      }
    },
    {
      id: 'coin-change',
      title: 'Coin Change',
      task: 'Tìm số đồng xu ít nhất từ mảng coins để tạo thành tổng amount; trả về -1 nếu không thể.',
      fnName: 'coinChange',
      starterCode:
        'function coinChange(coins, amount) {\n' +
        '  // TODO: Bottom-up DP\n' +
        '  return -1;\n' +
        '}',
      solution:
        'function coinChange(coins, amount) {\n' +
        '  const dp = new Array(amount + 1).fill(amount + 1);\n' +
        '  dp[0] = 0;\n' +
        '  for (let a = 1; a <= amount; a++) {\n' +
        '    for (const c of coins) {\n' +
        '      if (a - c >= 0) dp[a] = Math.min(dp[a], dp[a - c] + 1);\n' +
        '    }\n' +
        '  }\n' +
        '  return dp[amount] > amount ? -1 : dp[amount];\n' +
        '}',
      hint: 'Khởi tạo dp[0] = 0, các phần tử khác = amount + 1, cập nhật dp[a] = Math.min(dp[a], dp[a - c] + 1).',
      testCases: [
        { name: 'Đổi được', args: [[1, 2, 5], 11], expected: 3 },
        { name: 'Không đổi được', args: [[2], 3], expected: -1 },
        { name: 'Amount = 0', args: [[1], 0], expected: 0 }
      ],
      java: {
        starterCode:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public int coinChange(int[] coins, int amount) {\n' +
          '        return -1;\n' +
          '    }\n' +
          '}',
        solution:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public int coinChange(int[] coins, int amount) {\n' +
          '        int[] dp = new int[amount + 1];\n' +
          '        Arrays.fill(dp, amount + 1);\n' +
          '        dp[0] = 0;\n' +
          '        for (int a = 1; a <= amount; a++) {\n' +
          '            for (int c : coins) {\n' +
          '                if (a - c >= 0) dp[a] = Math.min(dp[a], dp[a - c] + 1);\n' +
          '            }\n' +
          '        }\n' +
          '        return dp[amount] > amount ? -1 : dp[amount];\n' +
          '    }\n' +
          '}',
        checks: {
          mustContain: [
            { pattern: 'Arrays.fill', label: 'Khởi tạo bảng DP với giá trị vô cực' },
            { pattern: 'Math.min', label: 'Cập nhật số xu tối thiểu' }
          ]
        },
        junitTest:
          'import static org.junit.jupiter.api.Assertions.*;\n' +
          'import org.junit.jupiter.api.Test;\n' +
          'class SolutionTest {\n' +
          '    @Test void testCoin() {\n' +
          '        assertEquals(3, new Solution().coinChange(new int[]{1,2,5}, 11));\n' +
          '        assertEquals(-1, new Solution().coinChange(new int[]{2}, 3));\n' +
          '    }\n' +
          '}'
      }
    }
  ],
  quiz: [
    {
      q: 'Trong Merge Intervals, bước đầu tiên bắt buộc phải làm là gì?',
      options: [
        'Sắp xếp các khoảng theo điểm kết thúc',
        'Sắp xếp các khoảng theo điểm bắt đầu tăng dần',
        'Loại bỏ các khoảng có độ dài bằng 0',
        'Đảo ngược mảng'
      ],
      answer: 1,
      explain: 'Sắp xếp theo start tăng dần đảm bảo các khoảng có thể gộp luôn nằm cạnh nhau.'
    },
    {
      q: 'Vì sao Coin Change với mệnh giá [1, 3, 4] và amount = 6 không thể dùng Greedy?',
      options: [
        'Greedy chọn 4 + 1 + 1 = 3 xu, trong khi tối ưu là 3 + 3 = 2 xu',
        'Greedy bị lặp vô tận',
        'Greedy chỉ chạy được với số chẵn',
        'Vì mảng chưa sắp xếp'
      ],
      answer: 0,
      explain: 'Chọn đồng xu lớn nhất cục bộ không đảm bảo tổng số xu nhỏ nhất toàn cục.'
    },
    {
      q: 'Độ phức tạp không gian tối ưu của House Robber là bao nhiêu?',
      options: ['O(n²)', 'O(n)', 'O(log n)', 'O(1)'],
      answer: 3,
      explain: 'Chỉ cần lưu 2 trạng thái gần nhất (prev1, prev2) thay vì cả mảng dp.'
    },
    {
      q: 'Dùng Min-Heap kích thước k cho Top K Frequent Elements cho độ phức tạp thời gian là bao nhiêu?',
      options: ['O(n log n)', 'O(n log k)', 'O(n²)', 'O(k log n)'],
      answer: 1,
      explain: 'Mỗi phần tử duy nhất vào/ra heap kích thước k mất O(log k), tổng cộng O(n log k).'
    }
  ]
};
