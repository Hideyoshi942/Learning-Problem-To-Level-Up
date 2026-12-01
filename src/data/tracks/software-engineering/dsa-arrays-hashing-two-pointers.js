export default {
  slug: 'dsa-arrays-hashing-two-pointers',
  order: 7,
  title: 'DSA: Arrays, Hashing & Two Pointers',
  emoji: '🧮',
  description:
    'Làm chủ các kỹ thuật xử lý mảng, bảng băm (Hash Map/Set) và hai con trỏ (Two Pointers) để giảm độ phức tạp từ O(n²) xuống O(n).',
  project: 'Xây dựng bộ công cụ phân tích log và phát hiện cặp giao dịch/chuỗi bất thường trong thời gian thực.',
  problems: [
    'Tìm kiếm cặp phần tử thỏa mãn điều kiện mà không dùng vòng lặp lồng nhau O(n²).',
    'Nhóm dữ liệu theo khóa chuẩn hóa (canonical key) như Anagrams.',
    'Tìm chuỗi liên tiếp dài nhất hoặc diện tích lớn nhất với bộ nhớ tối ưu.'
  ],
  concepts: [
    {
      name: 'Hash Map Lookup (O(1))',
      icon: '🗺️',
      explain:
        'Lưu trữ giá trị đã duyệt (hoặc phần bù target - x) vào Hash Map để tra cứu trong O(1) trung bình thay vì duyệt lại mảng.',
      tip: 'Luôn kiểm tra map.has(complement) trước khi chèn phần tử hiện tại để tránh dùng trùng chính nó.',
      example: 'const seen = new Map(); if (seen.has(target - x)) return [seen.get(target - x), i];'
    },
    {
      name: 'Canonical Key Grouping',
      icon: '🔑',
      explain:
        'Biến đổi mỗi phần tử thành một khóa đại diện duy nhất (ví dụ: sắp xếp ký tự hoặc đếm tần suất 26 chữ cái) để gom nhóm bằng Hash Map.',
      tip: 'Đếm tần suất 26 ký tự cho độ phức tạp O(k) thay vì O(k log k) khi sort chuỗi.',
      example: 'const key = str.split("").sort().join("");'
    },
    {
      name: 'Opposite-Direction Two Pointers',
      icon: '↔️',
      explain:
        'Đặt hai con trỏ left = 0 và right = n - 1 ở hai đầu mảng, dịch chuyển con trỏ có giá trị nhỏ hơn/bất lợi hơn vào trong.',
      tip: 'Trong Container With Most Water, luôn dịch con trỏ có chiều cao thấp hơn vì chiều rộng đang giảm.',
      example: 'while (left < right) { if (h[left] < h[right]) left++; else right--; }'
    },
    {
      name: 'Hash Set Sequence Start',
      icon: '🔗',
      explain:
        'Để tìm dãy liên tiếp dài nhất trong O(n), chỉ bắt đầu đếm từ phần tử x khi !set.has(x - 1).',
      tip: 'Điều kiện !set.has(x - 1) đảm bảo mỗi phần tử chỉ được duyệt tối đa 2 lần.',
      example: 'if (!set.has(num - 1)) { let cur = num; while (set.has(cur + 1)) cur++; }'
    },
    {
      name: 'Frequency Counter & Prefix Sum',
      icon: '📊',
      explain:
        'Kết hợp mảng cộng dồn (Prefix Sum) với Hash Map để đếm số mảng con có tổng bằng K trong O(n).',
      tip: 'Khởi tạo map với {0: 1} để xử lý các mảng con bắt đầu từ index 0.',
      example: 'count += freq.get(sum - k) || 0; freq.set(sum, (freq.get(sum) || 0) + 1);'
    }
  ],
  demos: [
    {
      title: 'Java: Two Sum với HashMap O(n)',
      language: 'java',
      code:
        'import java.util.*;\n\n' +
        'public class TwoSumDemo {\n' +
        '    public static int[] twoSum(int[] nums, int target) {\n' +
        '        Map<Integer, Integer> seen = new HashMap<>();\n' +
        '        for (int i = 0; i < nums.length; i++) {\n' +
        '            int comp = target - nums[i];\n' +
        '            if (seen.containsKey(comp)) {\n' +
        '                return new int[]{seen.get(comp), i};\n' +
        '            }\n' +
        '            seen.put(nums[i], i);\n' +
        '        }\n' +
        '        return new int[]{};\n' +
        '    }\n' +
        '}'
    },
    {
      title: 'JS: Container With Most Water (Two Pointers)',
      language: 'javascript',
      code:
        'function maxArea(height) {\n' +
        '  let left = 0, right = height.length - 1, best = 0;\n' +
        '  while (left < right) {\n' +
        '    const w = right - left;\n' +
        '    const h = Math.min(height[left], height[right]);\n' +
        '    best = Math.max(best, w * h);\n' +
        '    if (height[left] < height[right]) left++;\n' +
        '    else right--;\n' +
        '  }\n' +
        '  return best;\n' +
        '}\n' +
        'console.log("Max area:", maxArea([1, 8, 6, 2, 5, 4, 8, 3, 7]));'
    }
  ],
  codingChallenges: [
    {
      id: 'two-sum',
      title: 'Two Sum',
      task: 'Cho mảng số nguyên nums và target, trả về mảng 2 chỉ số [i, j] sao cho nums[i] + nums[j] === target.',
      fnName: 'twoSum',
      starterCode:
        'function twoSum(nums, target) {\n' +
        '  // TODO: dùng Map để đạt O(n)\n' +
        '  return [];\n' +
        '}',
      solution:
        'function twoSum(nums, target) {\n' +
        '  const seen = new Map();\n' +
        '  for (let i = 0; i < nums.length; i++) {\n' +
        '    const comp = target - nums[i];\n' +
        '    if (seen.has(comp)) return [seen.get(comp), i];\n' +
        '    seen.set(nums[i], i);\n' +
        '  }\n' +
        '  return [];\n' +
        '}',
      hint: 'Lưu nums[i] -> i vào Map, kiểm tra target - nums[i] trước khi set.',
      testCases: [
        { name: 'Cặp ở đầu mảng', args: [[2, 7, 11, 15], 9], expected: [0, 1] },
        { name: 'Cặp ở giữa/cuối', args: [[3, 2, 4], 6], expected: [1, 2] },
        { name: 'Hai số giống nhau', args: [[3, 3], 6], expected: [0, 1] }
      ],
      java: {
        starterCode:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public int[] twoSum(int[] nums, int target) {\n' +
          '        // TODO\n' +
          '        return new int[]{};\n' +
          '    }\n' +
          '}',
        solution:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public int[] twoSum(int[] nums, int target) {\n' +
          '        Map<Integer, Integer> map = new HashMap<>();\n' +
          '        for (int i = 0; i < nums.length; i++) {\n' +
          '            int comp = target - nums[i];\n' +
          '            if (map.containsKey(comp)) return new int[]{map.get(comp), i};\n' +
          '            map.put(nums[i], i);\n' +
          '        }\n' +
          '        return new int[]{};\n' +
          '    }\n' +
          '}',
        checks: {
          mustContain: [
            { pattern: 'HashMap', label: 'Sử dụng HashMap để tra cứu O(1)' },
            { pattern: 'containsKey', label: 'Kiểm tra phần bù bằng containsKey' }
          ]
        },
        junitTest:
          'import static org.junit.jupiter.api.Assertions.*;\n' +
          'import org.junit.jupiter.api.Test;\n' +
          'class SolutionTest {\n' +
          '    @Test void testTwoSum() {\n' +
          '        assertArrayEquals(new int[]{0, 1}, new Solution().twoSum(new int[]{2, 7, 11, 15}, 9));\n' +
          '    }\n' +
          '}'
      }
    },
    {
      id: 'group-anagrams',
      title: 'Group Anagrams',
      task: 'Nhóm các chuỗi là anagram của nhau thành mảng 2 chiều (mỗi nhóm giữ thứ tự xuất hiện).',
      fnName: 'groupAnagrams',
      starterCode:
        'function groupAnagrams(strs) {\n' +
        '  // TODO\n' +
        '  return [];\n' +
        '}',
      solution:
        'function groupAnagrams(strs) {\n' +
        '  const groups = new Map();\n' +
        '  for (const s of strs) {\n' +
        '    const key = s.split("").sort().join("");\n' +
        '    if (!groups.has(key)) groups.set(key, []);\n' +
        '    groups.get(key).push(s);\n' +
        '  }\n' +
        '  return Array.from(groups.values());\n' +
        '}',
      hint: 'Dùng chuỗi đã sort ký tự làm key trong Map.',
      testCases: [
        {
          name: 'Nhiều nhóm anagram',
          args: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']],
          expected: [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]
        },
        { name: 'Chuỗi rỗng', args: [['']], expected: [['']] },
        { name: 'Một chuỗi', args: [['a']], expected: [['a']] }
      ],
      java: {
        starterCode:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public List<List<String>> groupAnagrams(String[] strs) {\n' +
          '        return new ArrayList<>();\n' +
          '    }\n' +
          '}',
        solution:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public List<List<String>> groupAnagrams(String[] strs) {\n' +
          '        Map<String, List<String>> map = new HashMap<>();\n' +
          '        for (String s : strs) {\n' +
          '            char[] arr = s.toCharArray();\n' +
          '            Arrays.sort(arr);\n' +
          '            String key = new String(arr);\n' +
          '            map.computeIfAbsent(key, k -> new ArrayList<>()).add(s);\n' +
          '        }\n' +
          '        return new ArrayList<>(map.values());\n' +
          '    }\n' +
          '}',
        checks: {
          mustContain: [
            { pattern: 'HashMap', label: 'Sử dụng HashMap để gom nhóm' },
            { pattern: 'Arrays.sort', label: 'Chuẩn hóa key bằng Arrays.sort' }
          ]
        },
        junitTest:
          'import static org.junit.jupiter.api.Assertions.*;\n' +
          'import org.junit.jupiter.api.Test;\n' +
          'class SolutionTest {\n' +
          '    @Test void testGroup() {\n' +
          '        assertEquals(3, new Solution().groupAnagrams(new String[]{"eat","tea","tan","ate","nat","bat"}).size());\n' +
          '    }\n' +
          '}'
      }
    },
    {
      id: 'max-area',
      title: 'Container With Most Water',
      task: 'Cho mảng height, tìm diện tích nước lớn nhất có thể chứa giữa 2 cột bất kỳ.',
      fnName: 'maxArea',
      starterCode:
        'function maxArea(height) {\n' +
        '  // TODO: Two Pointers\n' +
        '  return 0;\n' +
        '}',
      solution:
        'function maxArea(height) {\n' +
        '  let left = 0, right = height.length - 1, best = 0;\n' +
        '  while (left < right) {\n' +
        '    const area = (right - left) * Math.min(height[left], height[right]);\n' +
        '    if (area > best) best = area;\n' +
        '    if (height[left] < height[right]) left++;\n' +
        '    else right--;\n' +
        '  }\n' +
        '  return best;\n' +
        '}',
      hint: 'Đặt left = 0, right = n - 1, luôn dịch con trỏ có height nhỏ hơn.',
      testCases: [
        { name: 'Mảng chuẩn', args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], expected: 49 },
        { name: 'Hai cột bằng nhau', args: [[1, 1]], expected: 1 },
        { name: 'Tăng dần', args: [[1, 2, 3, 4, 5]], expected: 6 }
      ],
      java: {
        starterCode:
          'class Solution {\n' +
          '    public int maxArea(int[] height) {\n' +
          '        return 0;\n' +
          '    }\n' +
          '}',
        solution:
          'class Solution {\n' +
          '    public int maxArea(int[] height) {\n' +
          '        int left = 0, right = height.length - 1, best = 0;\n' +
          '        while (left < right) {\n' +
          '            int area = (right - left) * Math.min(height[left], height[right]);\n' +
          '            best = Math.max(best, area);\n' +
          '            if (height[left] < height[right]) left++;\n' +
          '            else right--;\n' +
          '        }\n' +
          '        return best;\n' +
          '    }\n' +
          '}',
        checks: {
          mustContain: [
            { pattern: 'while', label: 'Dùng vòng lặp Two Pointers' },
            { pattern: 'Math.min', label: 'Tính chiều cao giới hạn bằng Math.min' }
          ]
        },
        junitTest:
          'import static org.junit.jupiter.api.Assertions.*;\n' +
          'import org.junit.jupiter.api.Test;\n' +
          'class SolutionTest {\n' +
          '    @Test void testMaxArea() {\n' +
          '        assertEquals(49, new Solution().maxArea(new int[]{1,8,6,2,5,4,8,3,7}));\n' +
          '    }\n' +
          '}'
      }
    },
    {
      id: 'longest-consecutive',
      title: 'Longest Consecutive Sequence',
      task: 'Tìm độ dài dãy số nguyên liên tiếp dài nhất trong mảng chưa sắp xếp với độ phức tạp O(n).',
      fnName: 'longestConsecutive',
      starterCode:
        'function longestConsecutive(nums) {\n' +
        '  // TODO: dùng Set\n' +
        '  return 0;\n' +
        '}',
      solution:
        'function longestConsecutive(nums) {\n' +
        '  const set = new Set(nums);\n' +
        '  let best = 0;\n' +
        '  for (const num of set) {\n' +
        '    if (!set.has(num - 1)) {\n' +
        '      let cur = num;\n' +
        '      while (set.has(cur + 1)) cur++;\n' +
        '      best = Math.max(best, cur - num + 1);\n' +
        '    }\n' +
        '  }\n' +
        '  return best;\n' +
        '}',
      hint: 'Chỉ bắt đầu đếm từ num nếu !set.has(num - 1).',
      testCases: [
        { name: 'Dãy 1..4', args: [[100, 4, 200, 1, 3, 2]], expected: 4 },
        { name: 'Có trùng lặp', args: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], expected: 9 },
        { name: 'Mảng rỗng', args: [[]], expected: 0 }
      ],
      java: {
        starterCode:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public int longestConsecutive(int[] nums) {\n' +
          '        return 0;\n' +
          '    }\n' +
          '}',
        solution:
          'import java.util.*;\n' +
          'class Solution {\n' +
          '    public int longestConsecutive(int[] nums) {\n' +
          '        Set<Integer> set = new HashSet<>();\n' +
          '        for (int n : nums) set.add(n);\n' +
          '        int best = 0;\n' +
          '        for (int n : set) {\n' +
          '            if (!set.contains(n - 1)) {\n' +
          '                int cur = n;\n' +
          '                while (set.contains(cur + 1)) cur++;\n' +
          '                best = Math.max(best, cur - n + 1);\n' +
          '            }\n' +
          '        }\n' +
          '        return best;\n' +
          '    }\n' +
          '}',
        checks: {
          mustContain: [
            { pattern: 'HashSet', label: 'Sử dụng HashSet để tra cứu O(1)' },
            { pattern: 'contains', label: 'Chỉ đếm từ đầu dãy liên tiếp' }
          ]
        },
        junitTest:
          'import static org.junit.jupiter.api.Assertions.*;\n' +
          'import org.junit.jupiter.api.Test;\n' +
          'class SolutionTest {\n' +
          '    @Test void testLongest() {\n' +
          '        assertEquals(4, new Solution().longestConsecutive(new int[]{100,4,200,1,3,2}));\n' +
          '    }\n' +
          '}'
      }
    }
  ],
  quiz: [
    {
      q: 'Vì sao kiểm tra !set.has(num - 1) giúp Longest Consecutive Sequence đạt O(n)?',
      options: [
        'Vì nó sắp xếp mảng trước khi duyệt',
        'Vì mỗi chuỗi liên tiếp chỉ được duyệt từ phần tử nhỏ nhất, mỗi số thăm tối đa 2 lần',
        'Vì HashSet tự động loại bỏ số âm',
        'Vì vòng lặp while luôn chạy tối đa 1 lần'
      ],
      answer: 1,
      explain: 'Mỗi phần tử chỉ được kiểm tra 1 lần ở vòng ngoài và tối đa 1 lần trong vòng while khi nó thuộc một chuỗi.'
    },
    {
      q: 'Trong Container With Most Water, tại sao ta dịch con trỏ có chiều cao nhỏ hơn?',
      options: [
        'Vì giữ cột thấp hơn và thu hẹp chiều rộng không thể tạo diện tích lớn hơn',
        'Vì cột cao hơn luôn là đáp án cuối cùng',
        'Để mảng trở thành mảng tăng dần',
        'Để tránh tràn số nguyên'
      ],
      answer: 0,
      explain: 'Diện tích bị giới hạn bởi min(h[L], h[R]). Khi chiều rộng giảm, cách duy nhất để tăng diện tích là tìm cột cao hơn thay cho cột thấp.'
    },
    {
      q: 'Độ phức tạp thời gian trung bình của Two Sum dùng HashMap là bao nhiêu?',
      options: ['O(n²)', 'O(n log n)', 'O(n)', 'O(1)'],
      answer: 2,
      explain: 'Duyệt mảng 1 lần O(n) và mỗi thao tác tra cứu/chèn HashMap mất O(1) trung bình.'
    },
    {
      q: 'Cách chuẩn hóa key nào tối ưu hơn về thời gian cho Group Anagrams với chuỗi dài k?',
      options: [
        'Sort chuỗi O(k log k)',
        'Đếm tần suất 26 chữ cái O(k)',
        'So sánh từng cặp chuỗi O(n² * k)',
        'Dùng đệ quy hoán vị O(k!)'
      ],
      answer: 1,
      explain: 'Đếm tần suất 26 ký tự mất O(k), nhanh hơn O(k log k) khi chuỗi dài.'
    }
  ]
};
