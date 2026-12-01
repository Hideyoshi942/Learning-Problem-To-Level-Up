export default {
  slug: 'dsa-sliding-window-stack-bsearch',
  order: 8,
  title: 'DSA: Sliding Window, Monotonic Stack & Binary Search',
  emoji: '🪟',
  description:
    'Thành thạo cửa sổ trượt (Sliding Window), ngăn xếp đơn điệu (Monotonic Stack) và tìm kiếm nhị phân trên không gian đáp án.',
  project: 'Xây dựng bộ phân tích chuỗi log, kiểm tra cú pháp ngoặc và tối ưu tốc độ xử lý batch.',
  problems: [
    'Tìm chuỗi con dài nhất không lặp ký tự trong O(n).',
    'Kiểm tra tính hợp lệ của biểu thức ngoặc lồng nhau.',
    'Tìm phần tử lớn hơn tiếp theo (Next Greater Element) với Monotonic Stack.',
    'Tìm giá trị tối thiểu thỏa mãn điều kiện đơn điệu bằng Binary Search on Answer.'
  ],
  concepts: [
    {
      name: 'Variable Sliding Window',
      icon: '🪟',
      explain:
        'Duy trì đoạn [left, right], mở rộng right từng bước và thu hẹp left khi cửa sổ vi phạm điều kiện.',
      tip: 'Lưu vị trí xuất hiện gần nhất vào Map để nhảy left trực tiếp thay vì tăng từng bước.',
      example: 'if (lastSeen.has(ch) && lastSeen.get(ch) >= left) left = lastSeen.get(ch) + 1;'
    },
    {
      name: 'Valid Parentheses Stack',
      icon: '🧱',
      explain:
        'Đẩy ngoặc mở vào Stack (hoặc đẩy ngoặc đóng tương ứng), khi gặp ngoặc đóng thì pop và kiểm tra khớp.',
      tip: 'Kiểm tra stack.length === 0 ở cuối để đảm bảo không còn ngoặc mở dư thừa.',
      example: 'if (ch === "(") stack.push(")"); else if (stack.pop() !== ch) return false;'
    },
    {
      name: 'Monotonic Decreasing Stack',
      icon: '📉',
      explain:
        'Lưu các chỉ số chưa tìm được phần tử lớn hơn tiếp theo; khi gặp phần tử lớn hơn đỉnh stack, pop và cập nhật kết quả.',
      tip: 'Mỗi phần tử vào và ra stack tối đa 1 lần -> O(n).',
      example: 'while (stack.length && t[i] > t[stack[stack.length - 1]]) { const idx = stack.pop(); ans[idx] = i - idx; }'
    },
    {
      name: 'Binary Search on Answer',
      icon: '🎯',
      explain:
        'Khi đáp án nằm trong [low, high] và có tính đơn điệu (đúng với mid thì đúng với mọi giá trị >= mid), ta binary search trực tiếp trên đáp án.',
      tip: 'Dùng Math.ceil(pile / speed) hoặc (pile + speed - 1) / speed để tính số giờ.',
      example: 'while (left < right) { const mid = (left + right) >> 1; if (canFinish(mid)) right = mid; else left = mid + 1; }'
    },
    {
      name: 'Invariant & Off-by-one',
      icon: '📏',
      explain:
        'Luôn xác định rõ khoảng tìm kiếm [left, right] đóng hay nửa mở để tránh lặp vô tận khi left + 1 === right.',
      tip: 'Với tìm kiếm giá trị nhỏ nhất thỏa mãn, dùng while (left < right) và right = mid.',
      example: 'let left = 1, right = Math.max(...piles);'
    }
  ],
  demos: [
    {
      title: 'Java: Monotonic Stack - Daily Temperatures',
      language: 'java',
      code:
        'import java.util.*;\n\n' +
        'public class DailyTempDemo {\n' +
        '    public static int[] dailyTemperatures(int[] temps) {\n' +
        '        int[] ans = new int[temps.length];\n' +
        '        Deque<Integer> stack = new ArrayDeque<>();\n' +
        '        for (int i = 0; i < temps.length; i++) {\n' +
        '            while (!stack.isEmpty() && temps[i] > temps[stack.peek()]) {\n' +
        '                int prev = stack.pop();\n' +
        '                ans[prev] = i - prev;\n' +
        '            }\n' +
        '            stack.push(i);\n' +
        '        }\n' +
        '        return ans;\n' +
        '    }\n' +
        '}'
    },
    {
      title: 'JS: Sliding Window - Longest Substring Without Repeating',
      language: 'javascript',
      code:
        'function lengthOfLongestSubstring(s) {\n' +
        '  const last = new Map();\n' +
        '  let left = 0, best = 0;\n' +
        '  for (let right = 0; right < s.length; right++) {\n' +
        '    const ch = s[right];\n' +
        '    if (last.has(ch) && last.get(ch) >= left) left = last.get(ch) + 1;\n' +
        '    last.set(ch, right);\n' +
        '    best = Math.max(best, right - left + 1);\n' +
        '  }\n' +
        '  return best;\n' +
        '}\n' +
        'console.log("abcabcbb ->", lengthOfLongestSubstring("abcabcbb"));'
    }
  ],
  codingChallenges: [
    {
      id: 'longest-substring',
      title: 'Longest Substring Without Repeating Characters',
      task: 'Tìm độ dài chuỗi con liên tiếp dài nhất không chứa ký tự lặp lại.',
      fnName: 'lengthOfLongestSubstring',
      starterCode:
        'function lengthOfLongestSubstring(s) {\n' +
        '  // TODO: Sliding Window\n' +
        '  return 0;\n' +
        '}',
      solution:
        'function lengthOfLongestSubstring(s) {\n' +
        '  const last = new Map();\n' +
        '  let left = 0, best = 0;\n' +
        '  for (let right = 0; right < s.length; right++) {\n' +
        '    const ch = s[right];\n' +
        '    if (last.has(ch) && last.get(ch) >= left) {\n' +
        '      left = last.get(ch) + 1;\n' +
        '    }\n' +
        '    last.set(ch, right);\n' +
        '    best = Math.max(best, right - left + 1);\n' +
        '  }\n' +
        '  return best;\n' +
        '}',
      hint: 'Lưu index gần nhất của mỗi ký tự vào Map; cập nhật left = Math.max(left, last.get(ch) + 1).',
      testCases: [
        { name: 'Chuỗi hỗn hợp', args: ['abcabcbb'], expected: 3 },
        { name: 'Toàn ký tự giống nhau', args: ['bbbbb'], expected: 1 },
        { name: 'Chuỗi rỗng', args: [''], expected: 0 }
      ],
      java: {
        starterCode:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public int lengthOfLongestSubstring(String s) {\n' +
          '        return 0;\n' +
          '    }\n' +
          '}',
        solution:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public int lengthOfLongestSubstring(String s) {\n' +
          '        Map<Character, Integer> last = new HashMap<>();\n' +
          '        int left = 0, best = 0;\n' +
          '        for (int right = 0; right < s.length(); right++) {\n' +
          '            char ch = s.charAt(right);\n' +
          '            if (last.containsKey(ch) && last.get(ch) >= left) {\n' +
          '                left = last.get(ch) + 1;\n' +
          '            }\n' +
          '            last.put(ch, right);\n' +
          '            best = Math.max(best, right - left + 1);\n' +
          '        }\n' +
          '        return best;\n' +
          '    }\n' +
          '}',
        checks: {
          mustContain: [
            { pattern: 'HashMap', label: 'Dùng HashMap lưu vị trí ký tự' },
            { pattern: 'Math.max', label: 'Cập nhật độ dài lớn nhất' }
          ]
        },
        junitTest:
          'import static org.junit.jupiter.api.Assertions.*;\n' +
          'import org.junit.jupiter.api.Test;\n' +
          'class SolutionTest {\n' +
          '    @Test void testLongest() {\n' +
          '        assertEquals(3, new Solution().lengthOfLongestSubstring("abcabcbb"));\n' +
          '    }\n' +
          '}'
      }
    },
    {
      id: 'valid-parentheses',
      title: 'Valid Parentheses',
      task: 'Kiểm tra chuỗi ngoặc (), {}, [] có đóng mở đúng thứ tự hay không.',
      fnName: 'isValidParentheses',
      starterCode:
        'function isValidParentheses(s) {\n' +
        '  // TODO: Stack\n' +
        '  return false;\n' +
        '}',
      solution:
        'function isValidParentheses(s) {\n' +
        '  const stack = [];\n' +
        '  const pairs = { "(": ")", "[": "]", "{": "}" };\n' +
        '  for (const ch of s) {\n' +
        '    if (pairs[ch]) stack.push(pairs[ch]);\n' +
        '    else if (stack.pop() !== ch) return false;\n' +
        '  }\n' +
        '  return stack.length === 0;\n' +
        '}',
      hint: 'Khi gặp ngoặc mở, đẩy ngoặc đóng tương ứng vào stack.',
      testCases: [
        { name: 'Hợp lệ lồng nhau', args: ['({[]})'], expected: true },
        { name: 'Sai thứ tự', args: ['([)]'], expected: false },
        { name: 'Dư ngoặc mở', args: ['(('], expected: false }
      ],
      java: {
        starterCode:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public boolean isValid(String s) {\n' +
          '        return false;\n' +
          '    }\n' +
          '}',
        solution:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public boolean isValid(String s) {\n' +
          '        Deque<Character> stack = new ArrayDeque<>();\n' +
          '        for (char c : s.toCharArray()) {\n' +
          '            if (c == \'(\') stack.push(\')\');\n' +
          '            else if (c == \'[\') stack.push(\']\');\n' +
          '            else if (c == \'{\') stack.push(\'}\');\n' +
          '            else if (stack.isEmpty() || stack.pop() != c) return false;\n' +
          '        }\n' +
          '        return stack.isEmpty();\n' +
          '    }\n' +
          '}',
        checks: {
          mustContain: [
            { pattern: 'ArrayDeque', label: 'Dùng ArrayDeque làm Stack' },
            { pattern: 'stack.isEmpty()', label: 'Kiểm tra stack rỗng' }
          ]
        },
        junitTest:
          'import static org.junit.jupiter.api.Assertions.*;\n' +
          'import org.junit.jupiter.api.Test;\n' +
          'class SolutionTest {\n' +
          '    @Test void testValid() {\n' +
          '        assertTrue(new Solution().isValid("({[]})"));\n' +
          '        assertFalse(new Solution().isValid("([)]"));\n' +
          '    }\n' +
          '}'
      }
    },
    {
      id: 'daily-temperatures',
      title: 'Daily Temperatures',
      task: 'Với mỗi ngày, trả về số ngày phải chờ để gặp ngày ấm hơn; nếu không có thì trả về 0.',
      fnName: 'dailyTemperatures',
      starterCode:
        'function dailyTemperatures(temperatures) {\n' +
        '  // TODO: Monotonic Stack\n' +
        '  return [];\n' +
        '}',
      solution:
        'function dailyTemperatures(temperatures) {\n' +
        '  const ans = new Array(temperatures.length).fill(0);\n' +
        '  const stack = [];\n' +
        '  for (let i = 0; i < temperatures.length; i++) {\n' +
        '    while (stack.length && temperatures[i] > temperatures[stack[stack.length - 1]]) {\n' +
        '      const prev = stack.pop();\n' +
        '      ans[prev] = i - prev;\n' +
        '    }\n' +
        '    stack.push(i);\n' +
        '  }\n' +
        '  return ans;\n' +
        '}',
      hint: 'Lưu index vào stack giảm dần theo nhiệt độ.',
      testCases: [
        { name: 'Mảng chuẩn', args: [[73, 74, 75, 71, 69, 72, 76, 73]], expected: [1, 1, 4, 2, 1, 1, 0, 0] },
        { name: 'Tăng dần', args: [[30, 40, 50, 60]], expected: [1, 1, 1, 0] },
        { name: 'Giảm dần', args: [[60, 50, 40]], expected: [0, 0, 0] }
      ],
      java: {
        starterCode:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public int[] dailyTemperatures(int[] temperatures) {\n' +
          '        return new int[temperatures.length];\n' +
          '    }\n' +
          '}',
        solution:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public int[] dailyTemperatures(int[] temperatures) {\n' +
          '        int[] ans = new int[temperatures.length];\n' +
          '        Deque<Integer> stack = new ArrayDeque<>();\n' +
          '        for (int i = 0; i < temperatures.length; i++) {\n' +
          '            while (!stack.isEmpty() && temperatures[i] > temperatures[stack.peek()]) {\n' +
          '                int prev = stack.pop();\n' +
          '                ans[prev] = i - prev;\n' +
          '            }\n' +
          '            stack.push(i);\n' +
          '        }\n' +
          '        return ans;\n' +
          '    }\n' +
          '}',
        checks: {
          mustContain: [
            { pattern: 'ArrayDeque', label: 'Dùng ArrayDeque làm Monotonic Stack' },
            { pattern: 'stack.peek()', label: 'So sánh với đỉnh stack' }
          ]
        },
        junitTest:
          'import static org.junit.jupiter.api.Assertions.*;\n' +
          'import org.junit.jupiter.api.Test;\n' +
          'class SolutionTest {\n' +
          '    @Test void testTemps() {\n' +
          '        assertArrayEquals(new int[]{1,1,1,0}, new Solution().dailyTemperatures(new int[]{30,40,50,60}));\n' +
          '    }\n' +
          '}'
      }
    },
    {
      id: 'koko-eating-bananas',
      title: 'Koko Eating Bananas',
      task: 'Tìm tốc độ ăn chuối tối thiểu k (quả/giờ) để ăn hết các đống chuối piles trong h giờ.',
      fnName: 'minEatingSpeed',
      starterCode:
        'function minEatingSpeed(piles, h) {\n' +
        '  // TODO: Binary Search on Answer\n' +
        '  return 1;\n' +
        '}',
      solution:
        'function minEatingSpeed(piles, h) {\n' +
        '  let left = 1, right = Math.max(...piles);\n' +
        '  while (left < right) {\n' +
        '    const mid = Math.floor((left + right) / 2);\n' +
        '    let hours = 0;\n' +
        '    for (const p of piles) hours += Math.ceil(p / mid);\n' +
        '    if (hours <= h) right = mid;\n' +
        '    else left = mid + 1;\n' +
        '  }\n' +
        '  return left;\n' +
        '}',
      hint: 'Binary search k trong [1, max(piles)], kiểm tra tổng Math.ceil(p / mid) <= h.',
      testCases: [
        { name: 'Ví dụ chuẩn', args: [[3, 6, 7, 11], 8], expected: 4 },
        { name: 'Thời gian bằng số đống', args: [[30, 11, 23, 4, 20], 5], expected: 30 },
        { name: 'Dư thời gian', args: [[30, 11, 23, 4, 20], 6], expected: 23 }
      ],
      java: {
        starterCode:
          'class Solution {\n' +
          '    public int minEatingSpeed(int[] piles, int h) {\n' +
          '        return 1;\n' +
          '    }\n' +
          '}',
        solution:
          'class Solution {\n' +
          '    public int minEatingSpeed(int[] piles, int h) {\n' +
          '        int left = 1, right = 0;\n' +
          '        for (int p : piles) right = Math.max(right, p);\n' +
          '        while (left < right) {\n' +
          '            int mid = left + (right - left) / 2;\n' +
          '            long hours = 0;\n' +
          '            for (int p : piles) hours += (p + mid - 1) / mid;\n' +
          '            if (hours <= h) right = mid;\n' +
          '            else left = mid + 1;\n' +
          '        }\n' +
          '        return left;\n' +
          '    }\n' +
          '}',
        checks: {
          mustContain: [
            { pattern: 'while', label: 'Binary search trên không gian đáp án' },
            { pattern: 'right = mid', label: 'Thu hẹp cận trên khi thỏa mãn' }
          ]
        },
        junitTest:
          'import static org.junit.jupiter.api.Assertions.*;\n' +
          'import org.junit.jupiter.api.Test;\n' +
          'class SolutionTest {\n' +
          '    @Test void testKoko() {\n' +
          '        assertEquals(4, new Solution().minEatingSpeed(new int[]{3,6,7,11}, 8));\n' +
          '    }\n' +
          '}'
      }
    }
  ],
  quiz: [
    {
      q: 'Độ phức tạp thời gian của Daily Temperatures khi dùng Monotonic Stack là bao nhiêu?',
      options: ['O(n²)', 'O(n log n)', 'O(n)', 'O(1)'],
      answer: 2,
      explain: 'Mỗi phần tử được push và pop khỏi stack tối đa 1 lần nên tổng thời gian là O(n).'
    },
    {
      q: 'Điều kiện tiên quyết để áp dụng Binary Search on Answer là gì?',
      options: [
        'Mảng đầu vào phải được sắp xếp',
        'Hàm kiểm tra tính khả thi phải có tính đơn điệu (monotonic)',
        'Đáp án phải là số nguyên tố',
        'Không được có số trùng lặp trong mảng'
      ],
      answer: 1,
      explain: 'Chỉ cần hàm predicate feasible(mid) có tính đơn điệu (false...false, true...true) là có thể binary search.'
    },
    {
      q: 'Trong Sliding Window tìm chuỗi con dài nhất không lặp, khi gặp ký tự trùng tại vị trí idx >= left, ta cập nhật left như thế nào?',
      options: ['left = 0', 'left = idx + 1', 'left = right', 'left--'],
      answer: 1,
      explain: 'Nhảy left đến idx + 1 để loại bỏ ký tự trùng cũ khỏi cửa sổ.'
    },
    {
      q: 'Khi kiểm tra Valid Parentheses bằng Stack, nếu gặp ngoặc đóng mà stack rỗng thì kết luận gì?',
      options: ['Bỏ qua và tiếp tục', 'Đẩy ngoặc đóng vào stack', 'Chuỗi không hợp lệ (return false)', 'Chuỗi hợp lệ (return true)'],
      answer: 2,
      explain: 'Không có ngoặc mở tương ứng trước đó nên chuỗi chắc chắn không hợp lệ.'
    }
  ]
};
