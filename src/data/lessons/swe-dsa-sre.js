export default {
  'software-engineering:dsa-patterns': {
    mentalModel: {
      summary:
        'Các bài toán Cấu trúc dữ liệu & Giải thuật (DSA) hiếm khi đòi hỏi bạn phải phát minh ra thuật toán mới từ đầu; thay vào đó, chúng là các biến thể của khoảng 12–15 mẫu tư duy (patterns) cốt lõi. Mỗi mẫu là một cách khai thác cấu trúc dữ liệu hoặc tính chất toán học (như tính đơn điệu, tính đối xứng, hoặc chia để trị) để giảm độ phức tạp từ vét cạn O(n^2) / O(2^n) xuống O(n) hoặc O(n log n). Việc nhận diện đúng mẫu dựa trên ràng buộc đầu vào (input constraints) và đầu ra mong muốn quan trọng hơn việc thuộc lòng lời giải từng bài. Khi nắm vững bản chất của từng mẫu, bạn có thể lắp ghép chúng linh hoạt cho các bài toán phức tạp trong phỏng vấn lẫn hệ thống thực tế.',
      analogyTitle: 'Hộp dụng cụ của thợ sửa ống nước',
      analogy:
        'Một người thợ giỏi không chế tạo cờ lê mới cho mỗi lần sửa ống, mà nhìn vào kích thước đai ốc và không gian hẹp để rút đúng dụng cụ từ hộp đồ nghề. Trong DSA, ràng buộc kích thước mảng (n <= 10^5 hay n <= 20) chính là kích thước đai ốc, còn mẫu thuật toán (Two Pointers, Sliding Window, DP, Graph) là các loại cờ lê chuyên dụng. Chọn đúng dụng cụ ngay từ đầu giúp bạn giải quyết vấn đề nhanh gọn thay vì loay hoay thử sai.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Đọc ràng buộc kích thước (Constraints Analysis)',
        detail:
          'Kiểm tra giới hạn n để suy ra độ phức tạp mục tiêu: n <= 20 gợi ý Backtracking/Bitmask O(2^n); n <= 10^3 gợi ý O(n^2); n <= 10^5 bắt buộc O(n log n) hoặc O(n); n >= 10^9 gợi ý Binary Search hoặc công thức O(log n) / O(1).'
      },
      {
        step: 2,
        title: 'Nhận diện cấu trúc dữ liệu & tính chất ẩn',
        detail:
          'Quan sát xem dữ liệu đã sắp xếp chưa, có cần tìm kiếm nhanh (Hash Map), giữ thứ tự (Stack/Queue), truy vấn cực trị động (Heap), hay biểu diễn quan hệ mạng lưới (Graph/Tree).'
      },
      {
        step: 3,
        title: 'Ánh xạ sang Pattern chủ đạo',
        detail:
          'Khớp dấu hiệu bài toán với pattern tương ứng: mảng liên tiếp tối ưu -> Sliding Window; mảng đã sort tìm cặp -> Two Pointers; tìm phương án tối ưu có bài toán con gối nhau -> Dynamic Programming.'
      },
      {
        step: 4,
        title: 'Xây dựng bất biến (Invariant) và điều kiện biên',
        detail:
          'Xác định rõ quy tắc luôn đúng trong suốt vòng lặp (ví dụ: cửa sổ [left, right] luôn chứa tối đa k phần tử khác nhau) và xử lý các trường hợp biên như mảng rỗng, 1 phần tử, hoặc giá trị âm.'
      },
      {
        step: 5,
        title: 'Kiểm chứng độ phức tạp Time & Space',
        detail:
          'Tính toán chi phí thời gian và bộ nhớ phụ trợ (auxiliary space), đảm bảo không vượt quá giới hạn bộ nhớ hoặc gây Time Limit Exceeded (TLE) trên dữ liệu lớn nhất.'
      }
    ],
    comparison: {
      title: 'Ánh xạ nhanh: Ràng buộc đầu vào & Pattern mục tiêu',
      headers: ['Tiêu chí', 'Độ phức tạp mục tiêu', 'Pattern / Kỹ thuật tiêu biểu'],
      rows: [
        ['n <= 10^5 - 10^6', 'O(n) hoặc O(n log n)', 'Two Pointers, Sliding Window, Hash Map, Binary Search, Heap'],
        ['n <= 10^3', 'O(n^2)', '2D Dynamic Programming, Nested Loops có tối ưu, Graph BFS/DFS'],
        ['n <= 20', 'O(2^n) hoặc O(n!)', 'Backtracking, Recursion, Bitmask DP'],
        ['n >= 10^9', 'O(log n) hoặc O(1)', 'Binary Search on Answer, Toán học, Bit Manipulation']
      ]
    },
    whenToUse: [
      'Khi mới tiếp cận một bài toán mới và cần thu hẹp không gian tìm kiếm giải pháp trong 2–3 phút đầu.',
      'Khi cần tối ưu một đoạn code xử lý dữ liệu lớn đang chạy chậm (ví dụ từ O(n^2) xuống O(n log n)).',
      'Khi luyện tập phỏng vấn kỹ thuật để hệ thống hóa kiến thức thay vì giải rời rạc hàng trăm bài.'
    ],
    whenNotToUse: [
      'Không ép một bài toán vào pattern quen thuộc nếu cấu trúc dữ liệu thực tế không thỏa mãn giả định (ví dụ dùng Two Pointers trên mảng chưa sort khi bài toán cần giữ nguyên index gốc).',
      'Không tối ưu hóa quá sớm (premature optimization) bằng thuật toán phức tạp nếu dữ liệu thực tế chỉ có vài chục phần tử.',
      'Không bỏ qua bước đọc kỹ đề bài chỉ vì thấy từ khóa quen thuộc (ví dụ thấy "subarray" liền dùng Sliding Window dù mảng có số âm).'
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần học thuộc lòng code của 150 bài LeetCode phổ biến là đủ.',
        reality:
          'Đề thi thực tế thường thay đổi nhẹ điều kiện biên hoặc kết hợp 2 patterns. Hiểu bản chất bất biến (invariant) của pattern mới giúp bạn tự viết lại được khi biến thể xuất hiện.'
      },
      {
        myth: 'Thuật toán O(n) lúc nào cũng nhanh hơn O(n log n) trong thực tế.',
        reality:
          'Với n nhỏ hoặc vừa, hằng số ẩn (constant factor) của Hash Map (hashing, cấp phát bộ nhớ, cache miss) có thể chậm hơn một vòng lặp sắp xếp cục bộ trên mảng liên tiếp.'
      },
      {
        myth: 'DSA chỉ dùng để đi phỏng vấn, đi làm không bao giờ đụng tới.',
        reality:
          'Dù ít khi tự viết lại QuickSort, tư duy về độ phức tạp, bộ nhớ đệm, chỉ mục (indexing), hàng đợi ưu tiên và đồ thị xuất hiện hàng ngày khi tối ưu query, rate limiter, cache và pipeline.'
      }
    ]
  },

  'software-engineering:dsa-arrays-hashing-two-pointers': {
    mentalModel: {
      summary:
        'Arrays, Hashing và Two Pointers là bộ ba nền tảng xử lý dữ liệu tuyến tính hiệu quả nhất. Hash Map/Set đánh đổi bộ nhớ O(n) để đạt tốc độ tra cứu, chèn và kiểm tra tồn tại O(1) trung bình, giúp triệt tiêu vòng lặp lồng nhau. Ngược lại, Two Pointers giữ nguyên bộ nhớ O(1) bằng cách tận dụng thứ tự sắp xếp hoặc tính đối xứng của mảng để di chuyển hai con trỏ cùng lúc, loại bỏ hàng loạt cặp không hợp lệ chỉ trong một bước.',
      analogyTitle: 'Tìm hai người có tổng tuổi bằng 50 trong danh sách đã xếp hàng',
      analogy:
        'Cách dùng Hash Map giống như hỏi từng người và ghi tuổi của họ vào sổ tay tra cứu nhanh để xem "50 trừ tuổi bạn" đã có ai đứng đó chưa. Cách dùng Two Pointers giống như xếp mọi người theo thứ tự từ trẻ đến già, rồi đặt một người ở đầu hàng và một người ở cuối hàng: nếu tổng tuổi lớn hơn 50 thì người cuối hàng bước lùi lại, nhỏ hơn 50 thì người đầu hàng bước lên.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Xác định bài toán tra cứu hay bài toán cặp/đoạn',
        detail:
          'Nếu cần đếm tần suất, nhóm phần tử (anagram), hoặc tìm phần tử bù (Two Sum trên mảng chưa sort), ưu tiên Hash Map/Set. Nếu mảng đã sort hoặc cần thao tác tại chỗ (in-place), ưu tiên Two Pointers.'
      },
      {
        step: 2,
        title: 'Áp dụng Hash Map / Prefix Sum',
        detail:
          'Duyệt mảng một lần, lưu giá trị hoặc tổng tiền tố (prefix sum) làm key và index hoặc số lần xuất hiện làm value để tra cứu O(1) ở các bước sau.'
      },
      {
        step: 3,
        title: 'Thiết lập Two Pointers (Đối xứng hoặc Cùng chiều)',
        detail:
          'Dùng left = 0, right = n - 1 cho bài toán tìm cặp/palindrome; hoặc dùng slow = 0, fast = 0 cho bài toán loại bỏ phần tử trùng lặp hoặc phân vùng mảng tại chỗ.'
      },
      {
        step: 4,
        title: 'Cập nhật con trỏ theo điều kiện đơn điệu',
        detail:
          'Mỗi bước lặp phải đảm bảo ít nhất một con trỏ tiến về phía trước (hoặc tiến lại gần nhau) để tổng số bước tối đa là n, giữ độ phức tạp thời gian ở mức O(n).'
      }
    ],
    comparison: {
      title: 'So sánh Hashing và Two Pointers',
      headers: ['Tiêu chí', 'Hashing (Hash Map / Set)', 'Two Pointers'],
      rows: [
        ['Độ phức tạp thời gian', 'O(n) trung bình', 'O(n) (hoặc O(n log n) nếu phải sort trước)'],
        ['Độ phức tạp bộ nhớ phụ', 'O(n)', 'O(1)'],
        ['Yêu cầu dữ liệu đầu vào', 'Không cần sắp xếp', 'Thường cần mảng đã sort hoặc cấu trúc đối xứng'],
        ['Giữ nguyên thứ tự/index gốc', 'Có, dễ dàng lưu index gốc', 'Không, nếu phải sort lại mảng trước khi chạy']
      ]
    },
    whenToUse: [
      'Dùng Hash Map khi cần đếm tần suất, kiểm tra trùng lặp, hoặc tìm cặp có tổng bằng K trên mảng chưa sắp xếp.',
      'Dùng Two Pointers đối xứng khi mảng đã sắp xếp và cần tìm cặp, bộ ba (3Sum), hoặc kiểm tra chuỗi đối xứng (Palindrome).',
      'Dùng Two Pointers cùng chiều (slow/fast) khi cần nén mảng, xóa phần tử trùng tại chỗ với bộ nhớ O(1).'
    ],
    whenNotToUse: [
      'Không dùng Two Pointers để tìm cặp tổng bằng K trên mảng chưa sắp xếp nếu bạn không được phép sort hoặc cần giữ nguyên index ban đầu.',
      'Không dùng Hash Map nếu bộ nhớ bị giới hạn nghiêm ngặt O(1) và dữ liệu đã được sắp xếp sẵn.',
      'Cẩn thận với Hash Collision trong các bài toán có key phức tạp hoặc dữ liệu đầu vào cố tình gây xung đột.'
    ],
    misconceptions: [
      {
        myth: 'Hash Map luôn có thời gian O(1) trong mọi tình huống.',
        reality:
          'O(1) là độ phức tạp trung bình (amortized). Trong trường hợp xấu nhất do xung đột hash (collision), thời gian tra cứu có thể suy biến thành O(n).'
      },
      {
        myth: 'Two Pointers chỉ dùng được cho mảng số nguyên.',
        reality:
          'Two Pointers áp dụng được cho chuỗi ký tự (kiểm tra palindrome, đảo ngược từ), danh sách liên kết (tìm chu trình, tìm điểm giữa) và nhiều cấu trúc tuần tự khác.'
      },
      {
        myth: 'Prefix Sum chỉ dùng để tính tổng đoạn [L, R].',
        reality:
          'Kết hợp Prefix Sum với Hash Map là kỹ thuật chuẩn để đếm số lượng subarray có tổng bằng K (kể cả khi mảng chứa số âm).'
      }
    ]
  },

  'software-engineering:dsa-sliding-window-stack-bsearch': {
    mentalModel: {
      summary:
        'Sliding Window, Monotonic Stack và Binary Search đều khai thác tính liên tục hoặc tính đơn điệu để tránh tính toán lại. Sliding Window duy trì một đoạn con [left, right] hợp lệ và trượt qua mảng trong O(n). Monotonic Stack giữ các phần tử theo thứ tự tăng/giảm dần để tìm phần tử lớn hơn/nhỏ hơn gần nhất trong O(n). Binary Search không chỉ tìm kiếm trên mảng đã sort mà còn tìm kiếm trên không gian đáp án (Binary Search on Answer) miễn là hàm kiểm tra có tính đơn điệu (False...False, True...True).',
      analogyTitle: 'Khung cửa sổ trượt, chồng đĩa theo kích thước và trò chơi đoán số',
      analogy:
        'Sliding Window giống như bạn nhìn qua một khung cửa sổ có thể co giãn khi đi dọc đoàn tàu: khi thấy đủ cảnh đẹp (điều kiện thỏa), bạn thu hẹp mép trái lại để tìm khung nhỏ nhất. Monotonic Stack giống như xếp các chiếc đĩa: nếu gặp chiếc đĩa to hơn, bạn nhấc hết các đĩa nhỏ hơn ở trên ra để giữ chồng đĩa luôn theo thứ tự. Binary Search giống trò đoán số từ 1 đến 100: mỗi lần đoán sai ở giữa, bạn vứt bỏ hoàn toàn một nửa khoảng tìm kiếm.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Sliding Window: Mở rộng right, thu hẹp left',
        detail:
          'Duyệt con trỏ right từ 0 đến n - 1 để thêm phần tử vào cửa sổ. Khi cửa sổ vi phạm điều kiện (hoặc đã đạt điều kiện cần tối ưu), dùng vòng while tăng left để khôi phục tính hợp lệ và cập nhật kết quả.'
      },
      {
        step: 2,
        title: 'Monotonic Stack: Duy trì tính đơn điệu',
        detail:
          'Khi duyệt phần tử x, pop các phần tử ở đỉnh stack nếu chúng vi phạm tính đơn điệu (ví dụ stack giảm dần mà x > stack.top()). Lúc pop chính là lúc bạn tìm thấy "phần tử lớn hơn tiếp theo" cho phần tử bị pop.'
      },
      {
        step: 3,
        title: 'Binary Search: Xác định không gian tìm kiếm [low, high]',
        detail:
          'Với mảng đã sort, tìm vị trí mục tiêu. Với bài toán tối ưu (Minimax / Maximin), đặt low và high là giá trị nhỏ nhất và lớn nhất có thể của đáp án.'
      },
      {
        step: 4,
        title: 'Tránh lỗi off-by-one trong Binary Search',
        detail:
          'Tính mid = low + Math.floor((high - low) / 2) để tránh tràn số, chọn nhất quán giữa vòng lặp low <= high hay low < high, và kiểm tra kỹ cách cập nhật low = mid + 1 hoặc high = mid.'
      }
    ],
    comparison: {
      title: 'Phân biệt Sliding Window, Monotonic Stack và Binary Search',
      headers: ['Tiêu chí', 'Sliding Window', 'Monotonic Stack', 'Binary Search'],
      rows: [
        ['Bài toán điển hình', 'Subarray/Substring liên tiếp dài nhất/ngắn nhất', 'Next Greater Element, diện tích hình chữ nhật lớn nhất', 'Tìm kiếm trên mảng sort, tối ưu ngưỡng đáp án'],
        ['Điều kiện áp dụng', 'Mở rộng làm tăng/giảm đơn điệu (thường không có số âm)', 'Cần quan hệ lớn/nhỏ hơn gần nhất bên trái/phải', 'Dữ liệu hoặc hàm kiểm tra có tính đơn điệu'],
        ['Độ phức tạp thời gian', 'O(n)', 'O(n) (mỗi phần tử push/pop tối đa 1 lần)', 'O(log n) hoặc O(n log(Range))']
      ]
    },
    whenToUse: [
      'Dùng Sliding Window cho bài toán đoạn con liên tiếp có điều kiện đơn điệu (ví dụ: tổng <= K với số dương, chuỗi chứa ít nhất K ký tự khác nhau).',
      'Dùng Monotonic Stack khi thấy từ khóa "lớn hơn tiếp theo" (Next Greater), "nhỏ hơn gần nhất", hoặc tính lượng nước đọng / hình chữ nhật trong histogram.',
      'Dùng Binary Search on Answer khi đề bài hỏi "tìm giá trị nhỏ nhất của X để có thể hoàn thành công việc" và việc kiểm tra một giá trị X cụ thể mất O(n).'
    ],
    whenNotToUse: [
      'Không dùng Sliding Window cho bài toán tổng đoạn con bằng K nếu mảng có số âm (vì thu hẹp left có thể làm tổng tăng lên thay vì giảm xuống).',
      'Không dùng Binary Search nếu không gian tìm kiếm không có ranh giới đơn điệu (True/False xen kẽ nhau).',
      'Không dùng Stack thường nếu bạn cần truy cập phần tử ở giữa cấu trúc dữ liệu.'
    ],
    misconceptions: [
      {
        myth: 'Vòng lặp while bên trong for của Sliding Window làm độ phức tạp thành O(n^2).',
        reality:
          'Cả hai con trỏ left và right chỉ di chuyển tiến lên từ 0 đến n, không bao giờ lùi lại. Tổng số lần thực hiện vòng while trong suốt thuật toán tối đa là n, nên độ phức tạp vẫn là O(n).'
      },
      {
        myth: 'Binary Search chỉ dùng được khi đề bài cho sẵn một mảng đã sắp xếp.',
        reality:
          'Rất nhiều bài toán khó dùng Binary Search trên khoảng giá trị đáp án (ví dụ: tốc độ ăn chuối nhỏ nhất, công suất tàu nhỏ nhất) mà đầu vào không hề sắp xếp.'
      },
      {
        myth: 'Stack chỉ dùng để kiểm tra dấu ngoặc hợp lệ.',
        reality:
          'Monotonic Stack là ứng dụng cực mạnh của Stack để giải các bài toán hình học, chuỗi thời gian (stock span) và biểu thức toán học trong thời gian tuyến tính.'
      }
    ]
  },

  'software-engineering:dsa-trees-graphs-bfs-dfs': {
    mentalModel: {
      summary:
        'Tree (Cây) là một trường hợp đặc biệt của Graph (Đồ thị) liên thông và không có chu trình, nơi mọi cặp đỉnh chỉ có duy nhất một đường đi. Hai chiến lược duyệt cốt lõi là DFS (Depth-First Search - đi sâu hết mức rồi quay lui, dùng đệ quy/Stack) và BFS (Breadth-First Search - loang theo từng lớp khoảng cách, dùng Queue). Trên đồ thị tổng quát, bạn bắt buộc phải duy trì tập `visited` để tránh lặp vô tận do chu trình, còn trên cây nhị phân tìm kiếm (BST), tính chất trái < gốc < phải giúp cắt tỉa nhánh tìm kiếm xuống O(h).',
      analogyTitle: 'Tìm đường trong mê cung: đi hết một ngõ hay loang theo vòng tròn',
      analogy:
        'DFS giống như một người thám hiểm đi vào mê cung: cứ thấy ngã rẽ là đi thẳng vào sâu nhất có thể, gặp ngõ cụt mới quay lại ngã rẽ trước đó để thử hướng khác. BFS giống như thả một giọt mực xuống mặt nước: vết mực loang ra thành các vòng tròn đồng tâm, chạm tới mọi điểm cách tâm 1 bước trước, rồi mới tới 2 bước, 3 bước.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Biểu diễn cấu trúc dữ liệu',
        detail:
          'Với Tree, dùng Node { val, left, right }. Với Graph, ưu tiên Adjacency List (danh sách kề) thay vì Adjacency Matrix nếu đồ thị thưa để tiết kiệm bộ nhớ.'
      },
      {
        step: 2,
        title: 'Chọn DFS cho bài toán đường đi, cấu trúc, chu trình',
        detail:
          'Dùng DFS (Preorder, Inorder, Postorder) để tính chiều cao cây, kiểm tra tính hợp lệ của BST, tìm tất cả đường đi, hoặc phát hiện chu trình.'
      },
      {
        step: 3,
        title: 'Chọn BFS cho bài toán đường đi ngắn nhất không trọng số',
        detail:
          'Đưa đỉnh xuất phát vào Queue và đánh dấu visited ngay khi push vào Queue (không đợi lúc pop) để tránh đưa trùng một đỉnh vào hàng đợi nhiều lần.'
      },
      {
        step: 4,
        title: 'Topological Sort cho đồ thị có hướng không chu trình (DAG)',
        detail:
          'Với bài toán phụ thuộc (ví dụ lịch học môn tiên quyết), dùng thuật toán Kahn (BFS theo bậc vào in-degree = 0) hoặc DFS Postorder để sắp xếp thứ tự thực hiện.'
      }
    ],
    comparison: {
      title: 'So sánh DFS và BFS',
      headers: ['Tiêu chí', 'DFS (Depth-First Search)', 'BFS (Breadth-First Search)'],
      rows: [
        ['Cấu trúc dữ liệu', 'Recursion / Stack', 'Queue (Hàng đợi)'],
        ['Tìm đường ngắn nhất (không trọng số)', 'Không đảm bảo tìm ra đường ngắn nhất đầu tiên', 'Đảm bảo tìm ra đường ngắn nhất ngay lần đầu chạm đích'],
        ['Bộ nhớ phụ trợ', 'O(H) với H là chiều cao/độ sâu tối đa', 'O(W) với W là bề rộng tối đa của một tầng'],
        ['Ứng dụng điển hình', 'Backtracking, kiểm tra chu trình, Topological Sort', 'Shortest Path, Level-order Traversal, loang lưới (Grid)']
      ]
    },
    whenToUse: [
      'Dùng BFS khi đề bài hỏi "số bước ít nhất", "khoảng cách ngắn nhất" trên đồ thị không trọng số hoặc ma trận 2D.',
      'Dùng DFS khi cần duyệt toàn bộ cây, tìm đường đi thỏa mãn điều kiện, hoặc giải bài toán thành phần liên thông (Connected Components).',
      'Dùng Topological Sort khi có quan hệ phụ thuộc A phải làm trước B (build system, task scheduling).'
    ],
    whenNotToUse: [
      'Không dùng BFS thông thường để tìm đường đi ngắn nhất nếu các cạnh có trọng số khác nhau (hãy dùng Dijkstra hoặc Bellman-Ford).',
      'Không dùng DFS đệ quy quá sâu (ví dụ n = 10^5 dạng đường thẳng) nếu ngôn ngữ không tối ưu tail-call, vì dễ gây lỗi Stack Overflow.',
      'Quên đánh dấu `visited` trên Graph có chu trình sẽ dẫn đến vòng lặp vô tận.'
    ],
    misconceptions: [
      {
        myth: 'DFS lúc nào cũng tốn ít bộ nhớ hơn BFS.',
        reality:
          'Trên một cây bị lệch hoàn toàn thành một đường thẳng (skewed tree), DFS tốn O(n) stack trong khi BFS chỉ tốn O(1) queue. Ngược lại, trên cây nhị phân đầy đủ, BFS tốn O(n/2) ở tầng cuối còn DFS chỉ tốn O(log n).'
      },
      {
        myth: 'Đánh dấu visited lúc pop khỏi Queue cũng giống lúc push vào Queue trong BFS.',
        reality:
          'Nếu đợi đến lúc pop mới đánh dấu visited, cùng một đỉnh có thể bị các đỉnh lân cận push vào Queue nhiều lần, gây bùng nổ bộ nhớ và TLE trên đồ thị dày.'
      },
      {
        myth: 'Mọi bài toán trên lưới (Grid) đều phải dựng Adjacency List.',
        reality:
          'Trên lưới 2D, 4 hướng di chuyển (lên, xuống, trái, phải) đã đóng vai trò là các cạnh kề, không cần tốn thêm bộ nhớ dựng danh sách kề.'
      }
    ]
  },

  'software-engineering:dsa-heap-intervals-dp': {
    mentalModel: {
      summary:
        'Heap (Priority Queue), Intervals và Dynamic Programming (DP) giải quyết các bài toán tối ưu hóa và lập lịch. Heap duy trì phần tử lớn nhất hoặc nhỏ nhất trong O(log n) khi dữ liệu đến liên tục. Bài toán Intervals thường được giải bằng cách sắp xếp theo điểm bắt đầu hoặc kết thúc để đưa về bài toán tham lam (Greedy). Trong khi đó, DP giải quyết các bài toán tối ưu có hai tính chất: cấu trúc con tối ưu (Optimal Substructure) và các bài toán con gối nhau (Overlapping Subproblems), bằng cách lưu kết quả đã tính để không tính lại.',
      analogyTitle: 'Phòng cấp cứu, lịch phòng họp và sổ ghi chép bài toán cũ',
      analogy:
        'Heap giống như phòng cấp cứu bệnh viện: bệnh nhân nặng nhất luôn được gọi vào trước bất kể đến lúc nào. Intervals giống như xếp lịch phòng họp: bạn sắp xếp các cuộc họp theo giờ kết thúc sớm nhất để nhồi được nhiều cuộc họp nhất. DP giống như làm bài toán lớn bằng cách ghi đáp án các phép tính nhỏ vào sổ nháp: lần sau gặp lại phép tính đó, bạn mở sổ ra đọc luôn thay vì tính lại từ đầu.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Heap: Duy trì Top-K hoặc luồng dữ liệu động',
        detail:
          'Để tìm K phần tử lớn nhất, dùng Min-Heap kích thước K (đẩy phần tử mới vào, nếu size > K thì pop phần tử nhỏ nhất ra). Để tìm trung vị động, dùng 1 Max-Heap cho nửa nhỏ và 1 Min-Heap cho nửa lớn.'
      },
      {
        step: 2,
        title: 'Intervals: Sắp xếp trước khi gộp hoặc đếm chồng lấn',
        detail:
          'Sắp xếp các khoảng [start, end] theo `start` tăng dần (để gộp khoảng) hoặc theo `end` tăng dần (để chọn số lượng khoảng không giao nhau tối đa).'
      },
      {
        step: 3,
        title: 'DP: Định nghĩa State và Công thức chuyển trạng thái',
        detail:
          'Xác định `dp[i]` (hoặc `dp[i][j]`) đại diện cho ý nghĩa gì, tìm công thức liên hệ `dp[i]` với các trạng thái trước đó, và thiết lập giá trị cơ sở (base cases).'
      },
      {
        step: 4,
        title: 'DP: Chọn Top-Down (Memoization) hay Bottom-Up (Tabulation)',
        detail:
          'Top-Down dùng đệ quy + cache dễ viết theo tư duy tự nhiên; Bottom-Up dùng vòng lặp khử đệ quy giúp tránh Stack Overflow và dễ tối ưu bộ nhớ từ O(n^2) xuống O(n) hoặc O(1).'
      }
    ],
    comparison: {
      title: 'So sánh Greedy (Tham lam) và Dynamic Programming (DP)',
      headers: ['Tiêu chí', 'Greedy (Heap / Intervals)', 'Dynamic Programming'],
      rows: [
        ['Chiến lược', 'Chọn phương án tốt nhất tại thời điểm hiện tại', 'Xét mọi lựa chọn, lưu kết quả bài toán con để chọn tối ưu toàn cục'],
        ['Tính đúng đắn', 'Chỉ đúng nếu chứng minh được tính chất tham lam', 'Luôn đúng nếu định nghĩa đúng state và chuyển trạng thái'],
        ['Độ phức tạp', 'Thường nhanh hơn: O(n log n) hoặc O(n)', 'Thường tốn nhiều thời gian/bộ nhớ hơn: O(n^2), O(n*W)']
      ]
    },
    whenToUse: [
      'Dùng Heap khi cần lấy phần tử lớn nhất/nhỏ nhất liên tục, tìm Top-K, hoặc trộn K danh sách đã sắp xếp.',
      'Dùng kỹ thuật sort Intervals khi bài toán liên quan đến khoảng thời gian, lịch họp, hoặc gộp các đoạn số.',
      'Dùng DP khi bài toán hỏi "có bao nhiêu cách", "giá trị lớn nhất/nhỏ nhất", và lựa chọn hiện tại ảnh hưởng đến các lựa chọn tương lai.'
    ],
    whenNotToUse: [
      'Không dùng Greedy cho bài toán cái túi 0/1 (0/1 Knapsack) hoặc đổi tiền với mệnh giá bất kỳ vì chọn tham lam sẽ sai.',
      'Không dùng Heap nếu bạn chỉ cần tìm Top-K một lần duy nhất trên mảng tĩnh (dùng Quickselect O(n) sẽ nhanh hơn).',
      'Không dùng DP nếu các bài toán con hoàn toàn độc lập không gối nhau (đó là Divide & Conquer như Merge Sort).'
    ],
    misconceptions: [
      {
        myth: 'Tìm K phần tử lớn nhất thì phải dùng Max-Heap.',
        reality:
          'Dùng Min-Heap kích thước K hiệu quả hơn nhiều: bộ nhớ chỉ tốn O(K) thay vì O(n), và thời gian là O(n log K) thay vì O(n + K log n).'
      },
      {
        myth: 'Mọi bài toán tối ưu đều phải giải bằng Dynamic Programming.',
        reality:
          'Nhiều bài toán như Merge Intervals hay Activity Selection giải được bằng Greedy trong O(n log n), nhanh và gọn hơn DP rất nhiều.'
      },
      {
        myth: 'DP bắt buộc phải viết bằng mảng 2 chiều phức tạp.',
        reality:
          'Rất nhiều bài DP 2D thực chất chỉ phụ thuộc vào hàng trước đó, nên có thể nén không gian (space optimization) xuống chỉ còn mảng 1D hoặc vài biến đơn.'
      }
    ]
  },

  'software-engineering:dsa-linkedlist-trie-backtracking-uf': {
    mentalModel: {
      summary:
        'Nhóm cấu trúc và kỹ thuật chuyên biệt này giải quyết các bài toán cấu trúc động và tìm kiếm tổ hợp. Linked List cho phép chèn/xóa O(1) khi đã có con trỏ, và dùng kỹ thuật Fast/Slow pointer để tìm chu trình hoặc điểm giữa. Trie (Prefix Tree) lưu trữ chuỗi theo từng ký tự để tìm kiếm tiền tố trong O(L). Backtracking là kỹ thuật thử-sai có kiểm soát trên cây quyết định để liệt kê tổ hợp/hoán vị. Union-Find (Disjoint Set Union) quản lý các tập hợp rời nhau, kiểm tra hai phần tử có cùng nhóm hay không gần như O(1) nhờ Path Compression và Union by Rank.',
      analogyTitle: 'Toa tàu hỏa, từ điển tra theo chữ cái, thử chìa khóa và nhóm bạn thân',
      analogy:
        'Linked List giống đoàn tàu hỏa: muốn nối thêm toa ở giữa chỉ cần tháo móc nối và gắn lại, không cần đẩy cả đoàn tàu như mảng. Trie giống mục lục từ điển: đi theo nhánh "c" -> "a" -> "t" để tìm mọi từ bắt đầu bằng "cat". Backtracking giống đi tìm đường ra khỏi mê cung bằng cách đánh dấu vết phấn và xóa đi khi quay lui. Union-Find giống việc gộp các nhóm bạn: chỉ cần biết ai là "trưởng nhóm" của mỗi người để biết họ có chung nhóm hay không.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Linked List: Dùng Dummy Node và Fast/Slow Pointers',
        detail:
          'Tạo một `dummy` node trỏ tới `head` để xử lý đồng nhất các thao tác xóa/chèn ở đầu danh sách. Dùng con trỏ `fast` đi 2 bước, `slow` đi 1 bước để tìm điểm giữa hoặc phát hiện chu trình (Floyd Cycle Detection).'
      },
      {
        step: 2,
        title: 'Trie: Lưu chuỗi theo cây ký tự',
        detail:
          'Mỗi node chứa mảng/map các node con (26 chữ cái) và cờ `isEndOfWord`. Tìm kiếm hoặc kiểm tra tiền tố chỉ phụ thuộc vào độ dài từ L, không phụ thuộc số lượng từ trong từ điển.'
      },
      {
        step: 3,
        title: 'Backtracking: Chọn -> Đệ quy -> Hoàn tác (Undo)',
        detail:
          'Tại mỗi bước, duyệt qua các lựa chọn hợp lệ, thêm lựa chọn vào đường đi hiện tại, gọi đệ quy cho bước tiếp theo, và quan trọng nhất là xóa lựa chọn đó (backtrack) khi đệ quy trả về.'
      },
      {
        step: 4,
        title: 'Union-Find: Path Compression & Union by Rank',
        detail:
          'Trong hàm `find(x)`, gán trực tiếp `parent[x] = find(parent[x])` để làm phẳng cây. Trong `union(x, y)`, nối gốc của cây thấp hơn vào gốc của cây cao hơn để giữ độ phức tạp gần như O(1) (hàm Ackermann ngược).'
      }
    ],
    comparison: {
      title: 'Khi nào dùng cấu trúc nào?',
      headers: ['Tiêu chí', 'Cấu trúc / Kỹ thuật', 'Độ phức tạp đặc trưng'],
      rows: [
        ['Chèn/xóa ở đầu hoặc giữa khi đã có con trỏ', 'Linked List (kết hợp Dummy Node)', 'O(1) thao tác con trỏ, O(n) tìm kiếm'],
        ['Autocomplete, kiểm tra tiền tố hàng loạt chuỗi', 'Trie (Prefix Tree)', 'O(L) với L là độ dài từ'],
        ['Liệt kê tất cả hoán vị, tổ hợp, giải Sudoku', 'Backtracking', 'O(2^n) hoặc O(n!) tùy nhánh'],
        ['Kiểm tra kết nối động, tìm chu trình đồ thị vô hướng', 'Union-Find (DSU)', 'O(alpha(n)) ~ O(1) mỗi thao tác']
      ]
    },
    whenToUse: [
      'Dùng Linked List (kết hợp Hash Map) khi xây dựng LRU Cache để đạt O(1) cho cả get và put.',
      'Dùng Trie khi cần gợi ý từ khóa (autocomplete), kiểm tra chính tả, hoặc tìm kiếm nhiều từ trong bảng chữ cái (Word Search II).',
      'Dùng Backtracking khi đề bài yêu cầu trả về *tất cả* các phương án hợp lệ và kích thước đầu vào nhỏ (n <= 20).',
      'Dùng Union-Find khi các cạnh được thêm vào liên tục và cần hỏi hai đỉnh có thuộc cùng một thành phần liên thông hay không.'
    ],
    whenNotToUse: [
      'Không dùng Linked List nếu cần truy cập ngẫu nhiên theo chỉ số `arr[i]` (tốn O(n) và kém thân thiện với CPU cache).',
      'Không dùng Backtracking nếu chỉ cần đếm *số lượng* cách hoặc tìm *giá trị tối ưu* mà bài toán có cấu trúc con gối nhau (hãy dùng DP).',
      'Không dùng Union-Find để tìm đường đi cụ thể giữa hai đỉnh (hãy dùng BFS/DFS).'
    ],
    misconceptions: [
      {
        myth: 'Trie lúc nào cũng tiết kiệm bộ nhớ hơn Hash Set khi lưu chuỗi.',
        reality:
          'Nếu các chuỗi không có nhiều tiền tố chung, mỗi node Trie tốn nhiều bộ nhớ cho con trỏ/map hơn việc lưu trực tiếp chuỗi trong Hash Set.'
      },
      {
        myth: 'Backtracking và DFS là hai thuật toán hoàn toàn khác nhau.',
        reality:
          'Backtracking thực chất là DFS trên cây không gian trạng thái (state-space tree) có thêm bước cắt tỉa (pruning) và hoàn tác trạng thái (undo).'
      },
      {
        myth: 'Union-Find có thể dùng cho đồ thị có hướng.',
        reality:
          'Union-Find chỉ biểu diễn quan hệ tương đương (vô hướng). Để phát hiện chu trình trên đồ thị có hướng, bạn cần dùng DFS (3 màu) hoặc Kahn Topological Sort.'
      }
    ]
  },

  'software-engineering:sre-incident-management-postmortem': {
    mentalModel: {
      summary:
        'Incident Management (Quản lý sự cố) trong SRE không phải là cuộc đua xem ai sửa bug nhanh nhất một cách hỗn loạn, mà là một quy trình phối hợp có cấu trúc nhằm khôi phục dịch vụ nhanh nhất có thể (giảm MTTR) trước khi đi tìm nguyên nhân gốc rễ. Khi sự cố kết thúc, Blameless Postmortem (Hậu kiểm không đổ lỗi) giúp tổ chức học hỏi từ sai sót hệ thống thay vì trừng phạt cá nhân, biến mỗi sự cố thành đòn bẩy nâng cao độ tin cậy thông qua các Action Items cụ thể.',
      analogyTitle: 'Đội cứu hỏa dập lửa trước khi điều tra nguyên nhân cháy',
      analogy:
        'Khi một tòa nhà bốc cháy, đội cứu hỏa không đứng ngoài tranh cãi xem ai đã quên tắt bếp; họ phân công ngay Chỉ huy hiện trường (Incident Commander), người phun nước, người sơ tán để dập lửa trước. Chỉ sau khi đám cháy tắt hoàn toàn và mọi người an toàn, đội điều tra mới vào xem xét hệ thống báo cháy và quy trình an toàn để ngăn vụ cháy tương tự trong tương lai.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Phát hiện và Phân loại mức độ (Detection & Triage)',
        detail:
          'Hệ thống giám sát (Alerting dựa trên SLO/Error Budget) kích hoạt cảnh báo. Kỹ sư trực (On-call) xác nhận sự cố và đánh giá mức độ nghiêm trọng (SEV1 - hệ thống sập hoàn toàn, SEV2 - suy giảm nghiêm trọng, SEV3 - ảnh hưởng cục bộ).'
      },
      {
        step: 2,
        title: 'Phân vai rõ ràng (Command Structure)',
        detail:
          'Chỉ định Incident Commander (IC - điều phối chung, không trực tiếp gõ lệnh sửa), Operations Lead (người trực tiếp kiểm tra log/rollback/fix), và Communications Lead (cập nhật trạng thái cho khách hàng và ban lãnh đạo).'
      },
      {
        step: 3,
        title: 'Giảm thiểu tác động trước (Mitigation over Root Cause)',
        detail:
          'Ưu tiên các hành động khôi phục dịch vụ nhanh nhất như Rollback bản deploy gần nhất, tắt Feature Flag, tăng tài nguyên (scale up), hoặc chuyển hướng traffic (failover) thay vì cố debug code ngay tại hiện trường.'
      },
      {
        step: 4,
        title: 'Viết Blameless Postmortem',
        detail:
          'Trong vòng 24–48 giờ sau sự cố, tổng hợp dòng thời gian (Timeline), tác động lên người dùng, nguyên nhân gốc rễ (5 Whys), những gì đã làm tốt/chưa tốt, và tạo các Action Items có người chịu trách nhiệm cùng deadline rõ ràng.'
      }
    ],
    comparison: {
      title: 'Phân biệt Mitigation (Giảm thiểu) và Root Cause Fix (Sửa tận gốc)',
      headers: ['Tiêu chí', 'Mitigation (Trong sự cố)', 'Root Cause Fix (Sau sự cố)'],
      rows: [
        ['Mục tiêu chính', 'Khôi phục dịch vụ cho user nhanh nhất (giảm MTTR)', 'Loại bỏ hoàn toàn nguyên nhân kỹ thuật/quy trình'],
        ['Hành động tiêu biểu', 'Rollback, tắt Feature Flag, restart, scale out', 'Sửa bug logic, thêm circuit breaker, viết test tự động'],
        ['Áp lực thời gian', 'Khẩn cấp (tính bằng phút)', 'Bình tĩnh, có review kỹ (tính bằng ngày/tuần)']
      ]
    },
    whenToUse: [
      'Áp dụng quy trình Incident Management ngay khi phát hiện lỗi ảnh hưởng đến người dùng cuối hoặc vi phạm SLO.',
      'Áp dụng cấu trúc phân vai (IC, Ops, Comms) khi sự cố kéo dài quá 15 phút hoặc cần nhiều team phối hợp.',
      'Viết Blameless Postmortem cho mọi sự cố SEV1/SEV2, hoặc các sự cố suýt xảy ra (near-miss) có nguy cơ cao.'
    ],
    whenNotToUse: [
      'Không cần kích hoạt quy trình SEV1 cồng kềnh cho các lỗi nhỏ trên môi trường dev/staging chưa ảnh hưởng đến khách hàng.',
      'Không biến buổi họp Postmortem thành phiên tòa xét xử cá nhân (blaming), vì điều đó khiến kỹ sư giấu lỗi thay vì báo cáo sớm.',
      'Không đóng Postmortem nếu các Action Items chỉ là lời hứa chung chung như "lần sau cẩn thận hơn" mà không có thay đổi kỹ thuật cụ thể.'
    ],
    misconceptions: [
      {
        myth: 'Incident Commander phải là người giỏi kỹ thuật nhất và tự tay gõ lệnh sửa lỗi.',
        reality:
          'IC là người giữ cái đầu lạnh để điều phối, theo dõi thời gian và ra quyết định. Nếu IC tự tay debug, họ sẽ mất bức tranh toàn cảnh.'
      },
      {
        myth: 'Blameless Postmortem nghĩa là không ai phải chịu trách nhiệm gì cả.',
        reality:
          'Blameless giả định kỹ sư hành động với thiện chí dựa trên thông tin họ có lúc đó; trách nhiệm là ở việc cùng nhau sửa lại hệ thống, quy trình và công cụ để lỗi đó không thể lặp lại.'
      },
      {
        myth: 'Mục tiêu của SRE là đạt 100% uptime (không bao giờ có sự cố).',
        reality:
          '100% uptime là bất khả thi và quá đắt đỏ. SRE dùng Error Budget (ngân sách lỗi) để cân bằng giữa tốc độ ra tính năng mới và độ ổn định của hệ thống.'
      }
    ]
  }
};
