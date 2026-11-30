export default {
  slug: 'os-concurrency',
  order: 2,
  emoji: '🧵',
  title: 'OS, Concurrency & Memory',
  subtitle: 'Process, Thread, Event Loop, Lock, Deadlock và quản lý bộ nhớ',
  overview:
    'Hiểu cách hệ điều hành lập lịch CPU, quản lý bộ nhớ và xử lý đồng thời giúp bạn tránh race condition, deadlock và bottleneck hiệu năng trong hệ thống backend lẫn frontend.',
  concepts: [
    {
      title: '1. Process vs Thread',
      summary:
        'Process là đơn vị cấp phát tài nguyên độc lập (không gian địa chỉ riêng); Thread là đơn vị thực thi nhỏ nhất nằm trong Process và dùng chung bộ nhớ heap.',
      keyPoints: [
        'Process: cô lập cao (crash 1 process không làm chết process khác), giao tiếp qua IPC tốn kém.',
        'Thread: chia sẻ heap/global variables, giao tiếp nhanh nhưng dễ gặp race condition.',
        'Context switch giữa các Thread rẻ hơn Process vì không cần đổi Page Table.'
      ],
      tradeoff: 'Multi-process an toàn và tận dụng đa nhân dễ (tránh GIL ở Python) nhưng tốn RAM; Multi-thread nhẹ hơn nhưng cần đồng bộ hóa chặt chẽ.'
    },
    {
      title: '2. Event Loop & Non-blocking I/O',
      summary:
        'Thay vì tạo 1 thread cho mỗi kết nối, Event Loop dùng 1 luồng chính kết hợp cơ chế OS (epoll/kqueue) để xử lý hàng chục nghìn I/O đồng thời.',
      keyPoints: [
        'Call Stack thực thi code đồng bộ; Microtask Queue (Promise.then, queueMicrotask) chạy hết sau mỗi task.',
        'Macrotask Queue (setTimeout, I/O callback) chỉ chạy 1 task mỗi vòng lặp sau khi Microtask Queue rỗng.',
        'CPU-bound task nặng trên Event Loop sẽ block toàn bộ request khác.'
      ],
      tradeoff: 'Tuyệt vời cho I/O-bound (API gateway, chat server), nhưng kém hiệu quả cho CPU-bound nếu không đẩy sang Worker Thread.'
    },
    {
      title: '3. Mutex, Semaphore & Race Condition',
      summary:
        'Race condition xảy ra khi kết quả phụ thuộc vào thứ tự thực thi của các luồng trên dữ liệu dùng chung (critical section).',
      keyPoints: [
        'Mutex (Mutual Exclusion): khóa nhị phân, chỉ 1 thread sở hữu tại 1 thời điểm; thread nào lock thì thread đó unlock.',
        'Semaphore: bộ đếm cho phép tối đa N thread truy cập tài nguyên đồng thời (ví dụ connection pool).',
        'Atomic operations (CAS - Compare And Swap): đồng bộ ở mức phần cứng không cần lock.'
      ],
      tradeoff: 'Lock quá thô (coarse-grained) gây contention giảm throughput; lock quá mịn dễ gây deadlock.'
    },
    {
      title: '4. Deadlock & 4 điều kiện Coffman',
      summary:
        'Deadlock xảy ra khi 2 hay nhiều luồng chờ đợi tài nguyên của nhau vô thời hạn.',
      keyPoints: [
        '1. Mutual Exclusion: tài nguyên không thể chia sẻ.',
        '2. Hold and Wait: giữ tài nguyên A trong khi chờ tài nguyên B.',
        '3. No Preemption: không thể cưỡng chế thu hồi tài nguyên.',
        '4. Circular Wait: tồn tại chu trình chờ đợi khép kín (A chờ B, B chờ A).'
      ],
      tradeoff: 'Phá vỡ Circular Wait bằng cách luôn lock tài nguyên theo thứ tự cố định (lock ordering) là cách thực tế và ít tốn kém nhất.'
    },
    {
      title: '5. Memory Management & Garbage Collection',
      summary:
        'Stack lưu biến cục bộ và call frame (LIFO, cực nhanh); Heap lưu object động và cần giải phóng thủ công hoặc qua Garbage Collector.',
      keyPoints: [
        'Mark-and-Sweep: đánh dấu object còn reachable từ GC Roots, quét bỏ phần còn lại.',
        'Generational GC (V8/JVM): chia Young Gen (chết sớm, quét nhanh) và Old Gen.',
        'Memory Leak trong JS/Java: giữ reference thừa trong global, closure, event listener hoặc cache không giới hạn.'
      ],
      tradeoff: 'GC giúp tránh dangling pointer/use-after-free nhưng gây Stop-The-World pause nếu heap quá lớn.'
    },
    {
      title: '6. Context Switch & CPU Cache',
      summary:
        'Context Switch là quá trình lưu trạng thái thanh ghi/PC của luồng cũ và nạp luồng mới vào CPU.',
      keyPoints: [
        'Direct cost: lưu/nạp registers, kernel mode transition.',
        'Indirect cost: làm lạnh L1/L2 CPU cache và TLB flush, khiến các lệnh tiếp theo bị cache miss.',
        'Số thread tối ưu cho CPU-bound thường bằng số CPU cores.'
      ],
      tradeoff: 'Tạo quá nhiều thread (thread explosion) khiến CPU dành phần lớn thời gian để switch thay vì xử lý việc thật.'
    }
  ],
  demos: [
    {
      title: 'Mô phỏng Event Loop: Call Stack, Microtask & Macrotask',
      description: 'Chạy đồng bộ để thấy thứ tự ưu tiên: Sync -> Microtasks -> Macrotask.',
      code:
        "function simulateEventLoop() {\n" +
        "  const log = [];\n" +
        "  const microtasks = [];\n" +
        "  const macrotasks = [];\n" +
        "  log.push('1. Sync start');\n" +
        "  macrotasks.push(() => log.push('4. Macrotask (setTimeout)'));\n" +
        "  microtasks.push(() => {\n" +
        "    log.push('3. Microtask 1 (Promise.then)');\n" +
        "    microtasks.push(() => log.push('3b. Nested Microtask'));\n" +
        "  });\n" +
        "  log.push('2. Sync end');\n" +
        "  while (microtasks.length > 0) microtasks.shift()();\n" +
        "  while (macrotasks.length > 0) {\n" +
        "    macrotasks.shift()();\n" +
        "    while (microtasks.length > 0) microtasks.shift()();\n" +
        "  }\n" +
        "  return log;\n" +
        "}\n" +
        "console.log(simulateEventLoop().join('\\n'));"
    },
    {
      title: 'Phát hiện Deadlock bằng đồ thị chờ đợi (Wait-For Graph)',
      description: 'Kiểm tra chu trình (Circular Wait) giữa các thread bằng DFS 3 màu.',
      code:
        "function hasDeadlock(waitFor) {\n" +
        "  const state = {}; // 0: unvisited, 1: visiting, 2: visited\n" +
        "  function dfs(node) {\n" +
        "    state[node] = 1;\n" +
        "    for (const next of waitFor[node] || []) {\n" +
        "      if (state[next] === 1) return true;\n" +
        "      if (!state[next] && dfs(next)) return true;\n" +
        "    }\n" +
        "    state[node] = 2;\n" +
        "    return false;\n" +
        "  }\n" +
        "  return Object.keys(waitFor).some((n) => !state[n] && dfs(n));\n" +
        "}\n" +
        "console.log('Cycle T1->T2->T1:', hasDeadlock({ T1: ['T2'], T2: ['T1'] }));\n" +
        "console.log('No cycle T1->T2->T3:', hasDeadlock({ T1: ['T2'], T2: ['T3'], T3: [] }));"
    }
  ],
  exercises: [
    {
      title: 'Sửa lỗi Deadlock bằng Lock Ordering',
      description: 'Hàm transfer() bị deadlock logic khi A chuyển cho B đồng thời B chuyển cho A vì thứ tự lock ngược nhau. Hãy sửa lại bằng cách lock theo thứ tự id tăng dần.',
      buggyCode:
        "function transfer(from, to, amount) {\n" +
        "  const locks = [from.id, to.id];\n" +
        "  console.log('Locking order:', locks.join(' -> '));\n" +
        "}\n" +
        "transfer({ id: 2 }, { id: 1 }, 50);",
      expectedOutput: 'Locking order: 1 -> 2',
      solution:
        "function transfer(from, to, amount) {\n" +
        "  const first = from.id < to.id ? from.id : to.id;\n" +
        "  const second = from.id < to.id ? to.id : from.id;\n" +
        "  const locks = [first, second];\n" +
        "  console.log('Locking order:', locks.join(' -> '));\n" +
        "}\n" +
        "transfer({ id: 2 }, { id: 1 }, 50);",
      hint: 'So sánh from.id và to.id để luôn lock id nhỏ hơn trước, id lớn hơn sau.'
    }
  ],
  quiz: [
    {
      question: 'Điều kiện nào trong 4 điều kiện Coffman thường dễ phá vỡ nhất trong thực tế để phòng tránh Deadlock?',
      options: [
        'Circular Wait (bằng cách quy định thứ tự lock cố định)',
        'Mutual Exclusion (cho phép mọi thread ghi đè cùng lúc)',
        'No Preemption (tự ý kill thread bất kỳ)',
        'Xóa bỏ hoàn toàn Mutex khỏi hệ điều hành'
      ],
      answer: 0,
      explain: 'Lock Ordering (luôn lock tài nguyên có ID nhỏ trước) phá vỡ Circular Wait mà không làm mất tính toàn vẹn dữ liệu.'
    },
    {
      question: 'Trong Event Loop, Microtask Queue được xử lý khi nào?',
      options: [
        'Chỉ chạy sau khi toàn bộ Macrotask Queue đã rỗng',
        'Chạy ngay sau mỗi task đồng bộ/macrotask kết thúc, trước khi sang macrotask tiếp theo',
        'Chạy song song trên một CPU core khác',
        'Chỉ chạy khi bộ nhớ heap đầy'
      ],
      answer: 1,
      explain: 'Sau khi Call Stack rỗng, Event Loop xả toàn bộ Microtask Queue trước khi lấy 1 Macrotask tiếp theo.'
    },
    {
      question: 'Sự khác biệt chính giữa Mutex và Semaphore là gì?',
      options: [
        'Mutex nhanh hơn Semaphore 10 lần',
        'Mutex chỉ dùng cho Process, Semaphore chỉ dùng cho Thread',
        'Mutex là khóa sở hữu 1-1 (ai lock người đó unlock), Semaphore là bộ đếm cho phép N luồng truy cập',
        'Semaphore không thể gây ra Deadlock'
      ],
      answer: 2,
      explain: 'Mutex có khái niệm ownership (1 luồng giữ khóa), còn Semaphore là signaling/counting mechanism cho phép tối đa N luồng.'
    },
    {
      question: 'Nguyên nhân phổ biến gây Memory Leak trong ứng dụng JavaScript dài hạn là gì?',
      options: [
        'Dùng quá nhiều biến cục bộ trong hàm',
        'Giữ reference trong closure, global map hoặc quên gỡ event listener',
        'Dùng const thay vì let',
        'Gọi JSON.parse nhiều lần'
      ],
      answer: 1,
      explain: 'Garbage Collector chỉ thu hồi object không còn reachable từ GC Roots; event listener hoặc cache không giới hạn giữ reference khiến GC không thể dọn.'
    }
  ]
};
