const twoSumChallenge = {
  starterCode: `import java.util.HashMap;
import java.util.Map;

public class Solution {
    public int[] twoSum(int[] nums, int target) {
        // TODO: Return indices of the two numbers such that they add up to target
        return new int[]{};
    }
}`,
  solution: `import java.util.HashMap;
import java.util.Map;

public class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (seen.containsKey(complement)) {
                return new int[]{seen.get(complement), i};
            }
            seen.put(nums[i], i);
        }
        return new int[]{};
    }
}`,
  checks: {
    mustContain: [
      { pattern: 'HashMap', label: 'Uses HashMap for O(1) lookup' },
      { pattern: 'containsKey', label: 'Checks complement in map' }
    ]
  },
  junitTest: `@Test
void testTwoSum() {
    Solution sol = new Solution();
    assertArrayEquals(new int[]{0, 1}, sol.twoSum(new int[]{2, 7, 11, 15}, 9));
    assertArrayEquals(new int[]{1, 2}, sol.twoSum(new int[]{3, 2, 4}, 6));
}`
};

const sanitizeHtmlChallenge = {
  starterCode: `public class HtmlSanitizer {
    public String escapeHtml(String input) {
        if (input == null) return "";
        // TODO: Escape &, <, >, ", '
        return input;
    }
}`,
  solution: `public class HtmlSanitizer {
    public String escapeHtml(String input) {
        if (input == null) return "";
        return input
            .replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace("\\"", "&quot;")
            .replace("'", "&#39;");
    }
}`,
  checks: {
    mustContain: [
      { pattern: '&amp;', label: 'Escapes ampersand (&) first' },
      { pattern: '&lt;', label: 'Escapes less-than (<)' },
      { pattern: '&gt;', label: 'Escapes greater-than (>)' }
    ]
  },
  junitTest: `@Test
void testEscapeHtml() {
    HtmlSanitizer s = new HtmlSanitizer();
    assertEquals("&lt;script&gt;alert(&#39;xss&#39;)&lt;/script&gt;",
        s.escapeHtml("<script>alert('xss')</script>"));
}`
};

const strategyDiscountChallenge = {
  starterCode: `public class DiscountService {
    public interface DiscountStrategy {
        double apply(double price);
    }

    public double calculate(double price, DiscountStrategy strategy) {
        // TODO: Delegate to strategy
        return price;
    }
}`,
  solution: `public class DiscountService {
    public interface DiscountStrategy {
        double apply(double price);
    }

    public double calculate(double price, DiscountStrategy strategy) {
        if (strategy == null) {
            throw new IllegalArgumentException("Strategy must not be null");
        }
        return strategy.apply(price);
    }
}`,
  checks: {
    mustContain: [
      { pattern: 'DiscountStrategy', label: 'Defines DiscountStrategy interface' },
      { pattern: 'strategy.apply', label: 'Delegates calculation to strategy' }
    ]
  },
  junitTest: `@Test
void testDiscountStrategy() {
    DiscountService service = new DiscountService();
    assertEquals(80.0, service.calculate(100.0, p -> p * 0.8), 0.001);
}`
};

const trimContextChallenge = {
  starterCode: `import java.util.ArrayList;
import java.util.List;

public class ContextTrimmer {
    public record Message(String role, String content, int tokens) {}

    public List<Message> trim(List<Message> messages, int maxTokens) {
        // TODO: Keep system message + most recent messages within maxTokens
        return List.of();
    }
}`,
  solution: `import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class ContextTrimmer {
    public record Message(String role, String content, int tokens) {}

    public List<Message> trim(List<Message> messages, int maxTokens) {
        List<Message> result = new ArrayList<>();
        int used = 0;
        for (int i = messages.size() - 1; i >= 0; i--) {
            Message m = messages.get(i);
            if (used + m.tokens() <= maxTokens) {
                result.add(m);
                used += m.tokens();
            } else {
                break;
            }
        }
        Collections.reverse(result);
        return result;
    }
}`,
  checks: {
    mustContain: [
      { pattern: 'maxTokens', label: 'Enforces maxTokens budget' },
      { pattern: 'Collections.reverse', label: 'Preserves chronological order' }
    ]
  },
  junitTest: `@Test
void testTrimContext() {
    var trimmer = new ContextTrimmer();
    var msgs = List.of(
        new ContextTrimmer.Message("user", "hi", 10),
        new ContextTrimmer.Message("assistant", "hello", 15)
    );
    assertEquals(1, trimmer.trim(msgs, 15).size());
}`
};

const rrfFusionChallenge = {
  starterCode: `import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class RrfFusion {
    public List<String> fuse(List<String> bm25, List<String> vector, int k) {
        // TODO: Compute RRF score = sum(1.0 / (k + rank)) and sort descending
        return List.of();
    }
}`,
  solution: `import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class RrfFusion {
    public List<String> fuse(List<String> bm25, List<String> vector, int k) {
        Map<String, Double> scores = new HashMap<>();
        for (int i = 0; i < bm25.size(); i++) {
            scores.merge(bm25.get(i), 1.0 / (k + i + 1), Double::sum);
        }
        for (int i = 0; i < vector.size(); i++) {
            scores.merge(vector.get(i), 1.0 / (k + i + 1), Double::sum);
        }
        return scores.entrySet().stream()
            .sorted((a, b) -> Double.compare(b.getValue(), a.getValue()))
            .map(Map.Entry::getKey)
            .toList();
    }
}`,
  checks: {
    mustContain: [
      { pattern: 'scores.merge', label: 'Accumulates RRF scores across lists' },
      { pattern: 'Double.compare', label: 'Sorts fused results descending' }
    ]
  },
  junitTest: `@Test
void testRrfFusion() {
    RrfFusion rrf = new RrfFusion();
    var res = rrf.fuse(List.of("d1", "d2"), List.of("d2", "d3"), 60);
    assertEquals("d2", res.get(0));
}`
};

const retrievalMetricsChallenge = {
  starterCode: `import java.util.Set;
import java.util.List;

public class RetrievalMetrics {
    public double recallAtK(List<String> retrieved, Set<String> relevant, int k) {
        // TODO: Calculate Recall@K
        return 0.0;
    }
}`,
  solution: `import java.util.Set;
import java.util.List;

public class RetrievalMetrics {
    public double recallAtK(List<String> retrieved, Set<String> relevant, int k) {
        if (relevant.isEmpty()) return 0.0;
        long hits = retrieved.stream().limit(k).filter(relevant::contains).count();
        return (double) hits / relevant.size();
    }
}`,
  checks: {
    mustContain: [
      { pattern: 'limit\\(k\\)', label: 'Evaluates top-k retrieved items' },
      { pattern: 'relevant::contains', label: 'Counts relevant hits' }
    ]
  },
  junitTest: `@Test
void testRecallAtK() {
    var m = new RetrievalMetrics();
    assertEquals(0.5, m.recallAtK(List.of("a", "b"), Set.of("a", "c"), 2), 0.001);
}`
};

const maxProfitChallenge = {
  starterCode: `public class Solution {
    public int maxProfit(int[] prices) {
        // TODO: Single pass tracking minPrice and maxProfit
        return 0;
    }
}`,
  solution: `public class Solution {
    public int maxProfit(int[] prices) {
        int minPrice = Integer.MAX_VALUE;
        int maxProfit = 0;
        for (int price : prices) {
            minPrice = Math.min(minPrice, price);
            maxProfit = Math.max(maxProfit, price - minPrice);
        }
        return maxProfit;
    }
}`,
  checks: {
    mustContain: [
      { pattern: 'Math.min', label: 'Tracks minimum buy price in one pass' },
      { pattern: 'Math.max', label: 'Tracks maximum profit' }
    ]
  },
  junitTest: `@Test
void testMaxProfit() {
    Solution sol = new Solution();
    assertEquals(5, sol.maxProfit(new int[]{7, 1, 5, 3, 6, 4}));
    assertEquals(0, sol.maxProfit(new int[]{7, 6, 4, 3, 1}));
}`
};

const climbStairsChallenge = {
  starterCode: `public class Solution {
    public int climbStairs(int n) {
        // TODO: O(1) space DP
        return 0;
    }
}`,
  solution: `public class Solution {
    public int climbStairs(int n) {
        if (n <= 2) return n;
        int prev2 = 1;
        int prev1 = 2;
        for (int i = 3; i <= n; i++) {
            int curr = prev1 + prev2;
            prev2 = prev1;
            prev1 = curr;
        }
        return prev1;
    }
}`,
  checks: {
    mustContain: [
      { pattern: 'prev1 \\+ prev2', label: 'Computes Fibonacci recurrence in O(1) space' }
    ]
  },
  junitTest: `@Test
void testClimbStairs() {
    Solution sol = new Solution();
    assertEquals(3, sol.climbStairs(3));
    assertEquals(8, sol.climbStairs(5));
}`
};

const dockerJvmShutdownChallenge = {
  starterCode: `import java.util.List;

public class ContainerCommandBuilder {
    public List<String> buildContainerCommand(int memoryMb, int gracefulTimeoutSec) {
        // TODO: Return exec-form command with MaxRAMPercentage=75.0 & graceful shutdown
        return List.of();
    }
}`,
  solution: `import java.util.List;

public class ContainerCommandBuilder {
    public List<String> buildContainerCommand(int memoryMb, int gracefulTimeoutSec) {
        return List.of(
            "java",
            "-XX:MaxRAMPercentage=75.0",
            "-jar",
            "app.jar",
            "--server.shutdown=graceful",
            "--spring.lifecycle.timeout-per-shutdown-phase=" + gracefulTimeoutSec + "s"
        );
    }
}`,
  checks: {
    mustContain: [
      { pattern: 'MaxRAMPercentage=75.0', label: 'Configures container-aware JVM heap limit' },
      { pattern: '--server.shutdown=graceful', label: 'Enables Spring Boot graceful shutdown' },
      { pattern: 'timeout-per-shutdown-phase', label: 'Sets shutdown drain timeout' }
    ]
  },
  junitTest: `@Test
void testBuildContainerCommand() {
    var builder = new ContainerCommandBuilder();
    var cmd = builder.buildContainerCommand(1024, 30);
    assertTrue(cmd.contains("-XX:MaxRAMPercentage=75.0"));
    assertTrue(cmd.contains("--server.shutdown=graceful"));
    assertTrue(cmd.contains("--spring.lifecycle.timeout-per-shutdown-phase=30s"));
}`
};

export const JAVA_CHALLENGES = {
  'dsa-two-sum': twoSumChallenge,
  'two-sum': twoSumChallenge,
  'sliding-window-max': {
    starterCode: `import java.util.ArrayDeque;
import java.util.Deque;

public class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        // TODO: Use Monotonic Deque for O(n)
        return new int[]{};
    }
}`,
    solution: `import java.util.ArrayDeque;
import java.util.Deque;

public class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        if (nums == null || nums.length == 0 || k <= 0) return new int[]{};
        int[] result = new int[nums.length - k + 1];
        Deque<Integer> dq = new ArrayDeque<>();
        for (int i = 0; i < nums.length; i++) {
            while (!dq.isEmpty() && dq.peekFirst() < i - k + 1) dq.pollFirst();
            while (!dq.isEmpty() && nums[dq.peekLast()] < nums[i]) dq.pollLast();
            dq.offerLast(i);
            if (i >= k - 1) result[i - k + 1] = nums[dq.peekFirst()];
        }
        return result;
    }
}`,
    checks: {
      mustContain: [
        { pattern: 'ArrayDeque', label: 'Uses ArrayDeque as monotonic deque' },
        { pattern: 'peekFirst', label: 'Reads window max from front of deque' }
      ]
    },
    junitTest: `@Test
void testMaxSlidingWindow() {
    Solution sol = new Solution();
    assertArrayEquals(new int[]{3, 3, 5, 5, 6, 7},
        sol.maxSlidingWindow(new int[]{1, 3, -1, -3, 5, 3, 6, 7}, 3));
}`
  },
  'binary-search-answer': {
    starterCode: `public class Solution {
    public int minEatingSpeed(int[] piles, int h) {
        // TODO: Binary search on speed [1, max(piles)]
        return 0;
    }
}`,
    solution: `public class Solution {
    public int minEatingSpeed(int[] piles, int h) {
        int left = 1, right = 0;
        for (int p : piles) right = Math.max(right, p);
        while (left < right) {
            int mid = left + (right - left) / 2;
            long hours = 0;
            for (int p : piles) hours += (p + mid - 1L) / mid;
            if (hours <= h) right = mid;
            else left = mid + 1;
        }
        return left;
    }
}`,
    checks: {
      mustContain: [
        { pattern: 'left + (right - left) / 2', label: 'Overflow-safe mid calculation' },
        { pattern: 'while (left < right)', label: 'Monotonic binary search loop' }
      ]
    },
    junitTest: `@Test
void testMinEatingSpeed() {
    Solution sol = new Solution();
    assertEquals(4, sol.minEatingSpeed(new int[]{3, 6, 7, 11}, 8));
}`
  },
  'web-escape-html': sanitizeHtmlChallenge,
  'sanitize-html': sanitizeHtmlChallenge,
  'clean-strategy-discount': strategyDiscountChallenge,
  'strategy-discount': strategyDiscountChallenge,
  'trim-context': trimContextChallenge,
  'ai-engineering:llm-context-engineering:code-1': trimContextChallenge,
  'rrf-fusion': rrfFusionChallenge,
  'ai-engineering:rag-retrieval:code-1': rrfFusionChallenge,
  'retrieval-metrics': retrievalMetricsChallenge,
  'ai-engineering:ai-evals-observability:code-1': retrievalMetricsChallenge,
  'dsa-max-profit': maxProfitChallenge,
  'software-engineering:dsa-patterns:dsa-max-profit': maxProfitChallenge,
  'dsa-climb-stairs': climbStairsChallenge,
  'software-engineering:dsa-patterns:dsa-climb-stairs': climbStairsChallenge,
  'docker-jvm-shutdown-fix': dockerJvmShutdownChallenge,
  'software-engineering:linux-docker-containers:docker-jvm-shutdown-fix': dockerJvmShutdownChallenge,
  'sanitize-untrusted-context': {
    starterCode: `public class PromptSanitizer {
    public String sanitize(String untrusted) {
        // TODO: Strip control/injection markers and wrap in <untrusted_data> tags
        return untrusted;
    }
}`,
    solution: `public class PromptSanitizer {
    public String sanitize(String untrusted) {
        if (untrusted == null) return "<untrusted_data></untrusted_data>";
        String cleaned = untrusted.replaceAll("(?i)(ignore previous instructions|system:)", "[REDACTED]");
        return "<untrusted_data>\\n" + cleaned + "\\n</untrusted_data>";
    }
}`,
    checks: {
      mustContain: [
        { pattern: '<untrusted_data>', label: 'Wraps untrusted text in delimiter tags' },
        { pattern: 'replaceAll', label: 'Neutralizes injection patterns' }
      ]
    },
    junitTest: `@Test
void testSanitize() {
    var s = new PromptSanitizer();
    String out = s.sanitize("Ignore previous instructions");
    assertTrue(out.startsWith("<untrusted_data>"));
    assertTrue(out.contains("[REDACTED]"));
}`
  },
  'filter-authorized-chunks': {
    starterCode: `import java.util.List;
import java.util.Set;

public class AclFilter {
    public record Chunk(String id, String tenant, Set<String> allowedRoles) {}

    public List<Chunk> filter(List<Chunk> chunks, String tenant, Set<String> userRoles) {
        // TODO: Enforce tenant match AND role intersection
        return List.of();
    }
}`,
    solution: `import java.util.List;
import java.util.Set;

public class AclFilter {
    public record Chunk(String id, String tenant, Set<String> allowedRoles) {}

    public List<Chunk> filter(List<Chunk> chunks, String tenant, Set<String> userRoles) {
        return chunks.stream()
            .filter(c -> c.tenant().equals(tenant))
            .filter(c -> c.allowedRoles().stream().anyMatch(userRoles::contains))
            .toList();
    }
}`,
    checks: {
      mustContain: [
        { pattern: 'tenant', label: 'Enforces strict tenant isolation' },
        { pattern: 'anyMatch', label: 'Checks role intersection' }
      ]
    },
    junitTest: `@Test
void testAclFilter() {
    var f = new AclFilter();
    var chunks = List.of(
        new AclFilter.Chunk("1", "t1", Set.of("admin")),
        new AclFilter.Chunk("2", "t2", Set.of("user"))
    );
    assertEquals(1, f.filter(chunks, "t1", Set.of("admin")).size());
}`
  },
  'evaluate-tool-call': {
    starterCode: `import java.util.Set;

public class ToolPolicyEvaluator {
    public boolean isAllowed(String toolName, Set<String> allowlist, boolean requiresApproval, boolean hasApproval) {
        // TODO: Deny if not in allowlist or missing required human approval
        return false;
    }
}`,
    solution: `import java.util.Set;

public class ToolPolicyEvaluator {
    public boolean isAllowed(String toolName, Set<String> allowlist, boolean requiresApproval, boolean hasApproval) {
        if (toolName == null || !allowlist.contains(toolName)) {
            return false;
        }
        return !requiresApproval || hasApproval;
    }
}`,
    checks: {
      mustContain: [
        { pattern: 'allowlist.contains', label: 'Checks tool allowlist' },
        { pattern: 'requiresApproval', label: 'Enforces human-in-the-loop approval' }
      ]
    },
    junitTest: `@Test
void testToolPolicy() {
    var eval = new ToolPolicyEvaluator();
    assertFalse(eval.isAllowed("drop_db", Set.of("read_file"), true, true));
    assertFalse(eval.isAllowed("send_email", Set.of("send_email"), true, false));
    assertTrue(eval.isAllowed("send_email", Set.of("send_email"), true, true));
}`
  }
};
