export default {
  slug: 'dsa-patterns',
  order: 1,
  emoji: '🧩',
  title: 'DSA & Problem-Solving Patterns',
  subtitle: '6 tư duy cốt lõi giải quyết 80% bài toán thuật toán phỏng vấn',
  overview:
    'Thay vì học thuộc lòng hàng trăm bài LeetCode, kỹ sư giỏi nhận diện pattern (mẫu hình) đằng sau đề bài: Two Pointers, Sliding Window, Hash Map/Set, Binary Search on Answer, BFS/DFS và Dynamic Programming.',
  concepts: [
    {
      title: '1. Two Pointers (Hai con trỏ)',
      summary:
        'Dùng 2 chỉ số di chuyển cùng chiều hoặc ngược chiều trên mảng/chuỗi đã sắp xếp để giảm độ phức tạp từ O(n²) xuống O(n) và O(1) bộ nhớ.',
      keyPoints: [
        'Opposite-direction: left = 0, right = n - 1 (Two Sum sorted, Container With Most Water, Palindrome).',
        'Same-direction (Fast/Slow): phát hiện chu trình Linked List (Floyd), xóa phần tử trùng in-place.',
        'Điều kiện tiên quyết: mảng thường phải sorted hoặc có tính chất đơn điệu để biết nên dịch con trỏ nào.'
      ],
      tradeoff: 'Không dùng được nếu cần giữ nguyên thứ tự index ban đầu sau khi sort (trừ khi lưu cặp [val, idx]).'
    },
    {
      title: '2. Sliding Window (Cửa sổ trượt)',
      summary:
        'Duy trì một đoạn liên tiếp [left, right] trên mảng/chuỗi, mở rộng right và thu hẹp left khi vi phạm điều kiện.',
      keyPoints: [
        'Fixed-size window: tổng lớn nhất của k phần tử liên tiếp.',
        'Variable-size window: chuỗi con dài nhất không lặp ký tự, mảng con ngắn nhất có tổng >= target.',
        'Mỗi phần tử vào và ra khỏi cửa sổ tối đa 1 lần → tổng thời gian O(n).'
      ],
      tradeoff: 'Chỉ áp dụng cho bài toán đoạn liên tiếp (subarray/substring) và hàm điều kiện có tính đơn điệu (thêm phần tử chỉ làm tăng/giảm một chiều).'
    },
    {
      title: '3. Hash Map & Hash Set',
      summary:
        'Đánh đổi O(n) bộ nhớ để đạt O(1) trung bình cho tra cứu, đếm tần suất, nhóm phần tử hoặc kiểm tra tồn tại.',
      keyPoints: [
        'Two Sum unsorted: lưu complement (target - num) → O(n) thay vì O(n²).',
        'Frequency Map: Group Anagrams, Top K Frequent Elements.',
        'Prefix Sum + Hash Map: đếm số subarray có tổng bằng k (Subarray Sum Equals K).'
      ],
      tradeoff: 'Worst-case hash collision O(n) hiếm gặp; tốn RAM O(n) và không giữ thứ tự như TreeMap.'
    },
    {
      title: '4. Binary Search on Answer (Tìm kiếm nhị phân trên không gian đáp án)',
      summary:
        'Khi đáp án nằm trong khoảng [low, high] và có tính đơn điệu (nếu X thỏa mãn thì mọi Y > X cũng thỏa mãn), ta binary search trực tiếp trên giá trị đáp án.',
      keyPoints: [
        'Xác định hàm predicate feasible(mid) trả về true/false trong O(n).',
        'Ví dụ kinh điển: Koko Eating Bananas, Capacity To Ship Packages Within D Days, Split Array Largest Sum.',
        'Độ phức tạp: O(n log(maxVal - minVal)).'
      ],
      tradeoff: 'Dễ sai off-by-one ở điều kiện while (left < right) vs (left <= right) và cập nhật mid.'
    },
    {
      title: '5. BFS & DFS (Duyệt đồ thị & Cây)',
      summary:
        'BFS dùng Queue tìm đường đi ngắn nhất trên đồ thị không trọng số; DFS dùng Stack/Đệ quy để thăm sâu, backtracking hoặc kiểm tra liên thông.',
      keyPoints: [
        'BFS: Level-order traversal, Shortest Path in Binary Matrix, Word Ladder.',
        'DFS: Number of Islands, Cycle Detection, Topological Sort, Backtracking (tổ hợp/hoán vị).',
        'Luôn đánh dấu visited ngay khi đẩy vào Queue (BFS) để tránh đẩy trùng lặp gây TLE/OOM.'
      ],
      tradeoff: 'DFS đệ quy sâu có thể gây Stack Overflow; BFS tốn bộ nhớ O(width) với cây/đồ thị rộng.'
    },
    {
      title: '6. Dynamic Programming (Quy hoạch động)',
      summary:
        'Chia bài toán lớn thành bài toán con gối nhau (overlapping subproblems) và có cấu trúc con tối ưu (optimal substructure).',
      keyPoints: [
        'Top-down (Memoization): viết đệ quy tự nhiên + cache kết quả.',
        'Bottom-up (Tabulation): điền bảng DP từ base case, dễ tối ưu không gian xuống O(1) hoặc O(n).',
        'Các dạng phổ biến: 1D DP (Climbing Stairs, House Robber), 2D DP (LCS, Edit Distance), Knapsack.'
      ],
      tradeoff: 'Khó xác định state và transition ban đầu; cần phân biệt với Greedy (chỉ chọn tối ưu cục bộ).'
    }
  ],
  demos: [
    {
      title: 'Sliding Window: Chuỗi con dài nhất không lặp ký tự',
      description: 'Theo dõi vị trí xuất hiện gần nhất của từng ký tự để nhảy con trỏ left trong O(n).',
      code:
        "function lengthOfLongestSubstring(s) {\n" +
        "  const lastSeen = new Map();\n" +
        "  let left = 0, maxLen = 0;\n" +
        "  for (let right = 0; right < s.length; right++) {\n" +
        "    const ch = s[right];\n" +
        "    if (lastSeen.has(ch) && lastSeen.get(ch) >= left) {\n" +
        "      left = lastSeen.get(ch) + 1;\n" +
        "    }\n" +
        "    lastSeen.set(ch, right);\n" +
        "    maxLen = Math.max(maxLen, right - left + 1);\n" +
        "  }\n" +
        "  return maxLen;\n" +
        "}\n" +
        "console.log('abcabcbb ->', lengthOfLongestSubstring('abcabcbb'));\n" +
        "console.log('bbbbb ->', lengthOfLongestSubstring('bbbbb'));\n" +
        "console.log('pwwkew ->', lengthOfLongestSubstring('pwwkew'));"
    },
    {
      title: 'Binary Search on Answer: Tốc độ ăn chuối tối thiểu (Koko)',
      description: 'Tìm tốc độ k nhỏ nhất để ăn hết các nải chuối trong <= h giờ.',
      code:
        "function minEatingSpeed(piles, h) {\n" +
        "  let left = 1, right = Math.max(...piles);\n" +
        "  const canFinish = (k) => piles.reduce((hrs, p) => hrs + Math.ceil(p / k), 0) <= h;\n" +
        "  while (left < right) {\n" +
        "    const mid = Math.floor((left + right) / 2);\n" +
        "    if (canFinish(mid)) right = mid;\n" +
        "    else left = mid + 1;\n" +
        "  }\n" +
        "  return left;\n" +
        "}\n" +
        "console.log('[3,6,7,11], h=8 ->', minEatingSpeed([3, 6, 7, 11], 8));\n" +
        "console.log('[30,11,23,4,20], h=5 ->', minEatingSpeed([30, 11, 23, 4, 20], 5));"
    }
  ],
  codingChallenges: [
    {
      id: 'dsa-two-sum',
      title: 'Two Sum (Hash Map)',
      task: 'Cho mảng số nguyên nums và số nguyên target, trả về mảng gồm 2 chỉ số [i, j] (i < j) sao cho nums[i] + nums[j] === target. Đảm bảo luôn có đúng 1 đáp án.',
      fnName: 'twoSum',
      starterCode:
        "function twoSum(nums, target) {\n" +
        "  // TODO: Dùng Map để đạt O(n)\n" +
        "  return [];\n" +
        "}",
      solution:
        "function twoSum(nums, target) {\n" +
        "  const seen = new Map();\n" +
        "  for (let i = 0; i < nums.length; i++) {\n" +
        "    const need = target - nums[i];\n" +
        "    if (seen.has(need)) return [seen.get(need), i];\n" +
        "    seen.set(nums[i], i);\n" +
        "  }\n" +
        "  return [];\n" +
        "}",
      testCases: [
        { name: 'Basic case', args: [[2, 7, 11, 15], 9], expected: [0, 1] },
        { name: 'Middle elements', args: [[3, 2, 4], 6], expected: [1, 2] },
        { name: 'Duplicate values', args: [[3, 3], 6], expected: [0, 1] }
      ],
      hint: 'Lưu giá trị -> chỉ số vào Map. Trước khi lưu nums[i], kiểm tra xem (target - nums[i]) đã có trong Map chưa.'
    },
    {
      id: 'dsa-max-profit',
      title: 'Best Time to Buy and Sell Stock (Greedy / One Pass)',
      task: 'Cho mảng prices[i] là giá cổ phiếu ngày thứ i. Tìm lợi nhuận lớn nhất từ 1 lần mua và 1 lần bán sau đó. Nếu không có lãi, trả về 0.',
      fnName: 'maxProfit',
      starterCode:
        "function maxProfit(prices) {\n" +
        "  // TODO: Theo dõi giá thấp nhất tính đến hiện tại\n" +
        "  return 0;\n" +
        "}",
      solution:
        "function maxProfit(prices) {\n" +
        "  let minPrice = Infinity;\n" +
        "  let best = 0;\n" +
        "  for (const p of prices) {\n" +
        "    if (p < minPrice) minPrice = p;\n" +
        "    else if (p - minPrice > best) best = p - minPrice;\n" +
        "  }\n" +
        "  return best;\n" +
        "}",
      testCases: [
        { name: 'Standard profit', args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
        { name: 'Decreasing prices', args: [[7, 6, 4, 3, 1]], expected: 0 },
        { name: 'Single day', args: [[5]], expected: 0 }
      ],
      hint: 'Duyệt 1 vòng: cập nhật minPrice = Math.min(minPrice, p) và best = Math.max(best, p - minPrice).'
    },
    {
      id: 'dsa-climb-stairs',
      title: 'Climbing Stairs (Dynamic Programming)',
      task: 'Bạn cần leo n bậc thang. Mỗi bước có thể leo 1 hoặc 2 bậc. Tính số cách khác nhau để lên đỉnh (n >= 1).',
      fnName: 'climbStairs',
      starterCode:
        "function climbStairs(n) {\n" +
        "  // TODO: dp[i] = dp[i-1] + dp[i-2]\n" +
        "  return 0;\n" +
        "}",
      solution:
        "function climbStairs(n) {\n" +
        "  if (n <= 2) return n;\n" +
        "  let a = 1, b = 2;\n" +
        "  for (let i = 3; i <= n; i++) {\n" +
        "    const next = a + b;\n" +
        "    a = b;\n" +
        "    b = next;\n" +
        "  }\n" +
        "  return b;\n" +
        "}",
      testCases: [
        { name: 'n = 2', args: [2], expected: 2 },
        { name: 'n = 3', args: [3], expected: 3 },
        { name: 'n = 5', args: [5], expected: 8 }
      ],
      hint: 'Số cách lên bậc i bằng tổng số cách lên bậc (i-1) và bậc (i-2), tương tự dãy Fibonacci.'
    }
  ],
  quiz: [
    {
      question: 'Khi nào ta có thể áp dụng Binary Search on Answer?',
      options: [
        'Khi mảng đầu vào đã được sắp xếp tăng dần',
        'Khi hàm kiểm tra tính khả thi có tính đơn điệu trên khoảng đáp án',
        'Khi bài toán yêu cầu tìm tất cả các tổ hợp thỏa mãn',
        'Khi đồ thị có trọng số âm'
      ],
      answer: 1,
      explain: 'Binary Search on Answer chỉ cần không gian đáp án [low, high] có tính đơn điệu (monotonic): nếu X đạt thì mọi giá trị lớn hơn (hoặc nhỏ hơn) X cũng đạt.'
    },
    {
      question: 'Trong BFS tìm đường đi ngắn nhất trên đồ thị không trọng số, vì sao phải đánh dấu visited ngay khi đẩy vào Queue?',
      options: [
        'Để tránh đẩy cùng một đỉnh vào Queue nhiều lần gây tốn RAM và thời gian',
        'Để Queue tự động sắp xếp theo thứ tự tăng dần',
        'Vì JavaScript không hỗ trợ Set cho object',
        'Để chuyển thuật toán thành DFS'
      ],
      answer: 0,
      explain: 'Nếu chỉ đánh dấu khi pop ra khỏi Queue, nhiều đỉnh láng giềng cùng mức có thể đẩy trùng 1 đỉnh vào Queue nhiều lần.'
    },
    {
      question: 'Độ phức tạp thời gian trung bình của Sliding Window trên chuỗi độ dài n là bao nhiêu?',
      options: ['O(n²)', 'O(n log n)', 'O(n)', 'O(1)'],
      answer: 2,
      explain: 'Con trỏ left và right mỗi con trỏ chỉ di chuyển tối đa n bước từ trái sang phải, nên tổng số thao tác là O(n).'
    },
    {
      question: 'Bài toán Subarray Sum Equals K (mảng có cả số âm) giải tối ưu bằng kỹ thuật nào?',
      options: [
        'Two Pointers ngược chiều',
        'Sliding Window cố định',
        'Greedy chọn phần tử lớn nhất',
        'Prefix Sum kết hợp Hash Map'
      ],
      answer: 3,
      explain: 'Vì mảng có số âm nên Sliding Window mất tính đơn điệu; Prefix Sum + Hash Map đếm số lần xuất hiện (prefixSum - k) trong O(n).'
    }
  ]
};
