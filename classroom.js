// classroom.js — CSIE 課程各門課小教室的目錄與登記處。
// 每一頁是 classroom/<課程>/<id>.js 一個檔：講義內容、沙盒的純函式、畫圖，載入時用 add 登記；登記了就是寫好的頁。
// 畫面在 classroom-view.js，四種語言的程式碼用 scripts/run-classroom-code.js 真的跑過。
(function (root) {
  // 每門課的目錄（鍵是 csie.js 的課程 id）。資料結構：初階篇照教科書由淺到深，附錄、進階篇（研究所範圍）、彩蛋
  const TOC = { ds: [
    { group: '初階篇', items: [
      { id: 'array', name: 'Array', zh: '陣列' },
      { id: 'linked_list', name: 'Linked List', zh: '鏈結串列' },
      { id: 'stack', name: 'Stack', zh: '堆疊' },
      { id: 'queue', name: 'Queue', zh: '佇列' },
      { id: 'circular_queue', name: 'Circular Queue', zh: '環狀佇列' },
      { id: 'deque', name: 'Deque', zh: '雙向佇列' },
      { id: 'tree', name: 'Tree', zh: '樹' },
      { id: 'graph', name: 'Graph', zh: '圖' },
    ] },
    { group: '附錄', items: [
      { id: 'hashing', name: 'Hashing', zh: '雜湊' },
      { id: 'searching', name: 'Searching', zh: '搜尋' },
      { id: 'sorting', name: 'Sorting', zh: '排序' },
      { id: 'disjoint_set', name: 'Disjoint Set', zh: '互斥集合' },
      { id: 'complexity', name: 'Big-O', zh: '時間複雜度' },
    ] },
    { group: '進階篇', items: [
      { id: 'heap', name: 'Heap', zh: '堆積' },
      { id: 'trie', name: 'Trie', zh: '字典樹' },
      { id: 'avl', name: 'AVL Tree', zh: 'AVL 樹' },
      { id: 'red_black', name: 'Red-Black Tree', zh: '紅黑樹' },
      { id: 'b_tree', name: 'B-Tree', zh: 'B 樹' },
      { id: 'topological_sort', name: 'Topological Sort', zh: '拓樸排序' },
      { id: 'shortest_path', name: 'Shortest Path', zh: '最短路徑' },
      { id: 'mst', name: 'MST', zh: '最小生成樹' },
    ] },
    { group: '彩蛋', items: [{ id: 'null', name: 'null', zh: '還沒初始化' }] },
  ],
  // APCS 程式設計：照 APCS 程式實作的等級由淺到深
  programming: [
    { group: '基礎', items: [
      { id: 'variables', name: 'Variables', zh: '變數與資料型態' },
      { id: 'expressions', name: 'Expressions', zh: '運算式' },
      { id: 'io', name: 'Input & Output', zh: '輸入與輸出' },
      { id: 'selection', name: 'if / else', zh: '條件判斷' },
      { id: 'loops', name: 'Loops', zh: '迴圈' },
    ] },
    { group: '陣列與字串', items: [
      { id: 'arrays', name: 'Arrays', zh: '陣列與串列' },
      { id: 'strings', name: 'Strings', zh: '字元與字串' },
    ] },
    { group: '函式', items: [
      { id: 'functions', name: 'Functions', zh: '函式' },
      { id: 'recursion', name: 'Recursion', zh: '遞迴' },
      { id: 'structs', name: 'Structs', zh: '自訂資料型態' },
    ] },
    { group: '附錄', items: [
      { id: 'parameter_passing', name: 'Pass by Value & Reference', zh: '傳值與傳參考' },
    ] },
  ],
  // 演算法：基礎篇對準 APCS 程式實作的中高級；資料結構已經教過的搜尋、排序、圖的演算法不重複
  algorithms: [
    { group: '基礎篇', items: [
      { id: 'prefix_sum', name: 'Prefix Sum', zh: '前綴和' },
      { id: 'two_pointers', name: 'Two Pointers', zh: '雙指標' },
      { id: 'binary_answer', name: 'Binary Search on Answer', zh: '二分搜尋答案' },
      { id: 'backtracking', name: 'Backtracking', zh: '回溯' },
      { id: 'divide_conquer', name: 'Divide and Conquer', zh: '分治法' },
      { id: 'greedy', name: 'Greedy', zh: '貪婪法' },
      { id: 'dp', name: 'Dynamic Programming', zh: '動態規劃' },
    ] },
    // 經典應用：一題一頁，每頁連回用到的方法頁
    { group: '經典應用', items: [
      { id: 'integral_image', name: 'Integral Image', zh: '積分影像' },
      { id: 'sliding_window', name: 'Sliding Window', zh: '滑動視窗' },
      { id: 'n_queens', name: 'N-Queens', zh: '八皇后' },
      { id: 'inversions', name: 'Counting Inversions', zh: '逆序數對' },
      { id: 'huffman', name: 'Huffman Coding', zh: '霍夫曼編碼' },
      { id: 'knapsack', name: '0/1 Knapsack', zh: '背包問題' },
    ] },
    // 進階篇：研究所考試的範圍，先學會估遞迴要跑多久，再看排序的極限、分析的方法、幾個經典演算法，最後是難題的分類
    { group: '進階篇', items: [
      { id: 'master_theorem', name: 'Recurrences & Master Theorem', zh: '遞迴式與主定理' },
      { id: 'sorting_lower_bound', name: 'Lower Bound of Comparison Sorting', zh: '比較排序的下界' },
      { id: 'counting_sort', name: 'Counting Sort', zh: '計數排序' },
      { id: 'radix_sort', name: 'Radix Sort', zh: '基數排序' },
      { id: 'randomized', name: 'Randomization & Expected Time', zh: '隨機化與期望時間' },
      { id: 'amortized', name: 'Amortized Analysis', zh: '攤銷分析' },
      { id: 'kmp', name: 'KMP String Matching', zh: 'KMP 字串比對' },
      { id: 'max_flow', name: 'Network Flow', zh: '網路流' },
      { id: 'np_complete', name: 'NP-Completeness', zh: 'NP 完全' },
    ] },
  ],
  // 作業系統：先認識行程，再排隊用 CPU、搶共用的東西，最後管記憶體
  os: [
    { group: '基礎篇', items: [
      { id: 'process', name: 'Process', zh: '行程' },
      { id: 'thread', name: 'Thread', zh: '執行緒' },
      { id: 'cpu_scheduling', name: 'CPU Scheduling', zh: 'CPU 排程' },
      { id: 'priority_scheduling', name: 'Priority Scheduling', zh: '優先權排程與飢餓' },
      { id: 'race_condition', name: 'Race Condition', zh: '競爭情況與互斥鎖' },
      { id: 'deadlock', name: 'Deadlock', zh: '死結' },
      { id: 'paging', name: 'Paging', zh: '分頁' },
      { id: 'page_replacement', name: 'Page Replacement', zh: '分頁替換' },
    ] },
  ],
  // 計算機組織：數字怎麼存、指令長怎樣、處理器怎麼跑、怎麼跑更快
  co: [
    { group: '基礎篇', items: [
      { id: 'twos_complement', name: "Two's Complement", zh: '2 的補數' },
      { id: 'floating_point', name: 'Floating Point', zh: '浮點數' },
      { id: 'instruction', name: 'Instructions', zh: '指令與機器語言' },
      { id: 'datapath', name: 'Datapath', zh: '處理器怎麼執行一道指令' },
      { id: 'performance', name: 'Performance', zh: "效能與 Amdahl 定律" },
      { id: 'pipeline', name: 'Pipelining', zh: '管線' },
      { id: 'pipeline_hazard', name: 'Pipeline Hazards', zh: '管線危障' },
      { id: 'cache', name: 'Cache', zh: '快取' },
    ] },
  ],
  // 離散數學：先學怎麼把話說準、怎麼證明，再認識集合和關係，然後學怎麼數，最後是圖
  discrete: [
    { group: '邏輯與證明', items: [
      { id: 'proposition', name: 'Proposition & Truth Table', zh: '命題與真值表' },
      { id: 'implication', name: 'Implication', zh: '若 P 則 Q' },
      { id: 'proof', name: 'Proof Methods', zh: '證明的三種走法' },
      { id: 'induction', name: 'Mathematical Induction', zh: '數學歸納法' },
    ] },
    { group: '集合、關係、函數', items: [
      { id: 'set', name: 'Set', zh: '集合' },
      { id: 'relation', name: 'Relation', zh: '關係與等價關係' },
      { id: 'function', name: 'Function', zh: '函數：一對一與映成' },
    ] },
    { group: '計數', items: [
      { id: 'pigeonhole', name: 'Pigeonhole Principle', zh: '鴿籠原理' },
      { id: 'counting', name: 'Permutation & Combination', zh: '排列與組合' },
      { id: 'inclusion_exclusion', name: 'Inclusion–Exclusion', zh: '排容原理' },
      { id: 'recurrence', name: 'Recurrence Relation', zh: '遞迴關係' },
    ] },
    { group: '圖論', items: [
      { id: 'euler_path', name: 'Euler Path', zh: '一筆畫與尤拉路徑' },
    ] },
  ],
  // 線性代數：先用箭頭和格線看懂矩陣是一個動作，再學手算（消去法、行列式、反矩陣），最後是空間有多大和特別的方向
  linear: [
    { group: '基礎篇', items: [
      { id: 'vector', name: 'Vector', zh: '向量' },
      { id: 'linear_combination', name: 'Linear Combination & Span', zh: '線性組合與生成' },
      { id: 'linear_transformation', name: 'Linear Transformation', zh: '線性變換與矩陣' },
      { id: 'matrix_multiplication', name: 'Matrix Multiplication', zh: '矩陣乘法' },
      { id: 'gaussian_elimination', name: 'Gaussian Elimination', zh: '線性方程組與高斯消去法' },
      { id: 'determinant', name: 'Determinant', zh: '行列式' },
      { id: 'inverse', name: 'Inverse Matrix', zh: '反矩陣' },
      { id: 'basis', name: 'Basis & Dimension', zh: '線性獨立、基底與維度' },
      { id: 'rank', name: 'Rank & Null Space', zh: '秩與零空間' },
      { id: 'dot_product', name: 'Dot Product & Projection', zh: '內積、正交與投影' },
      { id: 'eigen', name: 'Eigenvalue & Eigenvector', zh: '特徵值與特徵向量' },
    ] },
  ],
  // 計算機網路：基礎篇從上層往下走（應用、傳輸、網路、鏈結），最後是安全；進階篇是資料通訊、無線、再深入的網路層、架構與管理
  network: [
    { group: '基礎篇・全貌與應用層', items: [
      { id: 'layers', name: 'Layering & Encapsulation', zh: '分層與封裝' },
      { id: 'http', name: 'HTTP', zh: 'HTTP：請求與回應' },
      { id: 'dns', name: 'DNS', zh: 'DNS：網域名稱怎麼變成 IP 位址' },
    ] },
    { group: '基礎篇・傳輸層', items: [
      { id: 'tcp_udp', name: 'TCP, UDP & Ports', zh: 'TCP、UDP 與通訊埠' },
      { id: 'reliable', name: 'Reliable Transfer', zh: '可靠傳輸：三向交握與重送' },
      { id: 'congestion', name: 'Flow & Congestion Control', zh: '流量控制與壅塞控制' },
    ] },
    { group: '基礎篇・網路層', items: [
      { id: 'ip_address', name: 'IP Address & Subnet', zh: 'IP 位址與子網路' },
      { id: 'routing', name: 'Routing', zh: '路由：封包怎麼一站一站走' },
    ] },
    { group: '基礎篇・鏈結層', items: [
      { id: 'link', name: 'MAC Address & LAN', zh: 'MAC 位址與區域網路' },
      { id: 'error_detection', name: 'Error Detection', zh: '錯誤偵測' },
    ] },
    { group: '基礎篇・安全', items: [
      { id: 'tls', name: 'HTTPS & TLS', zh: 'HTTPS 與 TLS' },
    ] },
    { group: '進階篇・資料通訊', items: [
      { id: 'signal_encoding', name: 'Signal & Encoding', zh: '訊號與編碼' },
      { id: 'channel_capacity', name: 'Channel Capacity', zh: '頻寬與通道容量' },
      { id: 'multiplexing', name: 'Multiplexing', zh: '多工' },
    ] },
    { group: '進階篇・無線與行動網路', items: [
      { id: 'wifi', name: 'Wi-Fi & CSMA/CA', zh: 'Wi-Fi 與碰撞避免' },
      { id: 'cellular', name: 'Cellular Network', zh: '行動網路' },
      { id: 'bluetooth_nfc', name: 'Bluetooth & NFC', zh: '藍牙與 NFC：近距離的無線' },
    ] },
    { group: '進階篇・網路層再深入', items: [
      { id: 'nat', name: 'NAT', zh: 'NAT：網路位址轉譯' },
      { id: 'ipv6', name: 'IPv6', zh: 'IPv6' },
      { id: 'routing_protocols', name: 'Routing Protocols', zh: '路由協定' },
    ] },
    { group: '進階篇・應用與架構', items: [
      { id: 'socket', name: 'Socket Programming', zh: 'Socket 程式設計' },
      { id: 'cdn', name: 'CDN & Load Balancing', zh: 'CDN 與負載平衡' },
    ] },
    { group: '進階篇・安全與管理', items: [
      { id: 'firewall_vpn', name: 'Firewall & VPN', zh: '防火牆與 VPN' },
      { id: 'network_management', name: 'Network Management', zh: '網路管理' },
    ] },
  ],
  // 資料探勘：先看懂資料，再學沒有標準答案時怎麼找規律，最後是有標準答案時的分類
  data_mining: [
    { group: '基礎篇・先看懂資料', items: [
      { id: 'overview', name: 'Data Mining', zh: '資料探勘在做什麼' },
      { id: 'data_quality', name: 'Knowing Your Data', zh: '資料長什麼樣子' },
      { id: 'preprocessing', name: 'Preprocessing', zh: '資料前處理' },
      { id: 'similarity', name: 'Similarity', zh: '相似度與距離' },
    ] },
    { group: '基礎篇・找規律', items: [
      { id: 'association', name: 'Association Rules', zh: '關聯規則' },
      { id: 'apriori', name: 'Apriori', zh: '找出常一起出現的組合' },
      { id: 'kmeans', name: 'k-means Clustering', zh: '分群：k-means' },
      { id: 'hierarchical', name: 'Hierarchical Clustering', zh: '階層式分群與分幾群' },
      { id: 'anomaly', name: 'Anomaly Detection', zh: '異常偵測' },
    ] },
    { group: '基礎篇・學會分類', items: [
      { id: 'decision_tree', name: 'Decision Tree', zh: '決策樹' },
      { id: 'knn_bayes', name: 'k-NN & Naive Bayes', zh: 'k 最近鄰與單純貝氏' },
      { id: 'evaluation', name: 'Evaluation', zh: '找到的規律是真的嗎' },
      { id: 'recommender', name: 'Recommender Systems', zh: '推薦系統' },
    ] },
  ],
  // 數位素養：不分年齡的短頁（layout: 'short'）。這門課不放英文，所以每一頁只有中文名
  digital: [
    { group: '網路上有什麼', items: [
      { id: 'who_wrote', zh: '網路上的東西是誰寫的？' },
      { id: 'ads', zh: '這是廣告嗎？' },
      { id: 'feed', zh: '為什麼一直看到差不多的東西？' },
    ] },
    { group: '真的還是假的', items: [
      { id: 'photo', zh: '這張照片是真的嗎？' },
      { id: 'video', zh: '影片裡的人真的這樣說嗎？' },
      { id: 'ask_ai', zh: '問 AI，它說的就一定對嗎？' },
      { id: 'fact_check', zh: '想知道是不是真的，要去哪裡查？' },
    ] },
    { group: '不被牽著走', items: [
      { id: 'angry', zh: '為什麼看了這麼生氣？' },
      { id: 'hurry', zh: '再不處理就來不及了？' },
      { id: 'same_words', zh: '為什麼大家都說一樣的話？' },
      { id: 'half_truth', zh: '沒有說謊，也會騙人' },
    ] },
    { group: '換我說話的時候', items: [
      { id: 'before_share', zh: '按下轉傳之前' },
      { id: 'keep_private', zh: '哪些事不要放上網？' },
      { id: 'bullying', zh: '有人在網路上欺負人，怎麼辦？' },
      { id: 'family_talk', zh: '家人傳了假消息，怎麼開口？' },
    ] },
  ],
  // 機率統計：前半是機率（從規則算結果），後半是統計（從資料回推）
  probability: [
    { group: '基礎篇・機率', items: [
      { id: 'probability', name: 'Probability', zh: '機率是什麼' },
      { id: 'conditional', name: 'Conditional Probability', zh: '條件機率與獨立' },
      { id: 'bayes', name: "Bayes' Theorem", zh: '貝氏定理' },
      { id: 'expectation', name: 'Expected Value', zh: '隨機變數與期望值' },
      { id: 'variance', name: 'Variance', zh: '變異數與標準差' },
      { id: 'binomial', name: 'Binomial Distribution', zh: '二項分布' },
      { id: 'normal', name: 'Normal Distribution', zh: '連續分布與常態分布' },
    ] },
    { group: '基礎篇・統計', items: [
      { id: 'data_summary', name: 'Describing Data', zh: '一組資料怎麼描述' },
      { id: 'sampling', name: 'Sampling', zh: '抽樣與中央極限定理' },
      { id: 'confidence_interval', name: 'Confidence Interval', zh: '信賴區間' },
      { id: 'hypothesis_test', name: 'Hypothesis Testing', zh: '假設檢定與 p 值' },
      { id: 'correlation', name: 'Correlation & Regression', zh: '相關與迴歸直線' },
      { id: 'likelihood', name: 'Maximum Likelihood', zh: '最大概似估計' },
    ] },
  ],
  // 微積分：一瞬間（極限）→ 變化有多快（微分）→ 找最好的 → 累積多少（積分）→ 很多個變數，最後走到梯度下降
  calculus: [
    { group: '基礎篇', items: [
      { id: 'limit', name: 'Limit', zh: '極限' },
      { id: 'derivative', name: 'Derivative', zh: '導數' },
      { id: 'differentiation_rules', name: 'Differentiation Rules', zh: '微分公式' },
      { id: 'chain_rule', name: 'Chain Rule', zh: '連鎖律' },
      { id: 'exponential', name: 'e, Exponential & Logarithm', zh: '常數 e、指數與對數的微分' },
      { id: 'extrema', name: 'Optimization', zh: '極值與最佳化' },
      { id: 'integral', name: 'Definite Integral', zh: '定積分與黎曼和' },
      { id: 'fundamental_theorem', name: 'Fundamental Theorem', zh: '微積分基本定理' },
      { id: 'gradient', name: 'Partial Derivative & Gradient', zh: '偏導數與梯度' },
      { id: 'gradient_descent', name: 'Gradient Descent', zh: '梯度下降' },
    ] },
  ],
  // 計算機概論：先看電腦裡面有什麼、0 和 1 怎麼表示東西、軟體和網路，最後是這個領域的故事
  intro: [
    { group: '電腦裡面有什麼', items: [
      { id: 'basics', name: 'Input, Process, Store, Output', zh: '電腦怎麼做一件事' },
      { id: 'memory_storage', name: 'Memory & Storage', zh: '記憶體和儲存空間' },
      { id: 'specs', name: 'Reading the Specs', zh: '看懂規格表' },
      { id: 'build_pc', name: 'Building a PC', zh: '打開主機' },
      { id: 'ports', name: 'Ports & Peripherals', zh: '接頭和周邊' },
    ] },
    { group: '0 和 1 怎麼表示東西', items: [
      { id: 'binary', name: 'Binary', zh: '二進位' },
      { id: 'text_encoding', name: 'Text & Encoding', zh: '文字和亂碼' },
      { id: 'image_audio', name: 'Images & Sound', zh: '圖片和聲音' },
    ] },
    { group: '軟體和網路', items: [
      { id: 'os_apps', name: 'Operating System & Apps', zh: '作業系統和 App' },
      { id: 'how_code_runs', name: 'How Code Runs', zh: '程式怎麼變成電腦懂的' },
      { id: 'open_url', name: 'Opening a Web Page', zh: '按下網址之後' },
    ] },
    { group: '故事', items: [
      { id: 'before_machines', name: 'Before Computers', zh: '機器出現以前' },
      { id: 'room_to_chip', name: 'From Rooms to Chips', zh: '從一整間到一片晶片' },
      { id: 'home_pocket', name: 'Into Homes & Pockets', zh: '走進家裡和口袋' },
      { id: 'taiwan', name: 'Taiwan & Computing', zh: '台灣和電腦' },
    ] },
  ],
  // 人工智慧概論：先看全貌，再照「搜尋 → 對手與限制 → 知識與不確定 → 學習」走一遍這個領域
  ai_intro: [
    { group: '基礎篇・全貌', items: [
      { id: 'what_is_ai', name: 'What Counts as AI', zh: '什麼算是人工智慧' },
      { id: 'ai_ethics', name: 'AI Ethics & Law', zh: '人工智慧的責任與法規' },
      { id: 'ai_debate', name: 'The AI Debate', zh: '為什麼要發展AI？' },
      { id: 'ai_map', name: 'The Map of AI', zh: '人工智慧的地圖：搜尋、推理、學習' },
      { id: 'agent', name: 'Agent', zh: '代理人' },
    ] },
    { group: '基礎篇・搜尋', items: [
      { id: 'state_space', name: 'State Space', zh: '把問題變成狀態空間' },
      { id: 'a_star', name: 'Heuristics & A* Search', zh: '啟發式與 A* 搜尋' },
      { id: 'local_search', name: 'Local Search', zh: '局部搜尋：爬山法與模擬退火' },
    ] },
    { group: '基礎篇・對手與限制', items: [
      { id: 'minimax', name: 'Minimax', zh: '對弈：極小極大' },
      { id: 'alpha_beta', name: 'Alpha–Beta Pruning', zh: 'α-β 剪枝' },
      { id: 'csp', name: 'Constraint Satisfaction', zh: '限制滿足問題' },
    ] },
    { group: '基礎篇・知識與不確定', items: [
      { id: 'expert_system', name: 'Rules & Expert Systems', zh: '規則與專家系統' },
      { id: 'uncertainty', name: 'Reasoning under Uncertainty', zh: '不確定的推理' },
    ] },
    { group: '基礎篇・學習', items: [
      { id: 'learning', name: 'Learning from Examples', zh: '從例子學：機器學習在哪裡' },
      { id: 'reinforcement', name: 'Reinforcement Learning', zh: '強化學習' },
      { id: 'generative', name: 'Generative AI', zh: '生成式人工智慧在哪裡' },
    ] },
  ],
  // 資訊安全：前三組是每個人每天用得到的，第四組講背後的道理，最後一組是故事頁
  security: [
    { group: '守住帳號', items: [
      { id: 'passwords', name: 'Passwords', zh: '密碼怎麼設' },
      { id: 'reuse', name: 'Password Reuse', zh: '一組密碼用到底' },
      { id: 'two_step', name: 'Two-Step Verification', zh: '兩步驟驗證' },
      { id: 'hacked', name: 'When an Account Is Hacked', zh: '帳號被盜了，先做什麼' },
    ] },
    { group: '認出假的', items: [
      { id: 'phishing', name: 'Phishing', zh: '釣魚訊息' },
      { id: 'scams', name: 'Why Scams Work', zh: '詐騙為什麼有效' },
      { id: 'public_wifi', name: 'Public Wi-Fi', zh: '公共 Wi-Fi 能不能用' },
      { id: 'personal_data', name: 'Personal Data', zh: '你的資料怎麼流出去的' },
    ] },
    { group: '守住裝置和資料', items: [
      { id: 'updates', name: 'Software Updates', zh: '為什麼一直要更新' },
      { id: 'malware', name: 'Malware', zh: '惡意程式從哪裡來' },
      { id: 'backup', name: 'Ransomware & Backup', zh: '勒索軟體和備份' },
      { id: 'lost_phone', name: 'A Lost Phone', zh: '手機掉了' },
    ] },
    { group: '背後的道理', items: [
      { id: 'cia', name: 'Confidentiality, Integrity, Availability', zh: '資安在保護哪三件事' },
      { id: 'encryption', name: 'Encryption', zh: '加密：鑰匙怎麼交給對方' },
      { id: 'hashing', name: 'Hashing', zh: '網站不知道你的密碼' },
      { id: 'quantum', name: 'Quantum Computers', zh: '量子電腦來了，鎖還鎖得住嗎' },
      { id: 'web_safety', name: 'Web Safety', zh: '寫網站的人怎麼防' },
      { id: 'captcha', name: 'CAPTCHA', zh: '我不是機器人' },
    ] },
    { group: '故事', items: [
      { id: 'incidents', name: 'Incidents That Taught Us', zh: '那些讓大家學會防備的事件' },
    ] },
    { group: '接下來', items: [
      { id: 'cve', name: 'CVE & CVSS', zh: '新聞裡的 CVE 是什麼' },
      { id: 'ai_attacks', name: 'AI & Attacks', zh: 'AI 讓攻擊變多了嗎' },
      { id: 'stay_updated', name: 'Updating Yourself', zh: '人類也要更新' },
    ] },
  ] };
  // 結算卡印章（verdict.js 的 kind）→ 資料結構小教室哪一頁
  const STAMP_PAGE = { stack: 'stack', queue: 'queue', deque: 'deque', tree: 'tree', mixed: 'linked_list', null: 'null' };
  // 結算卡上印的是顯示名（例如 Linked List），names 是 verdict.js 的 NAMES
  const pageForStamp = (name, names) => { const kind = Object.keys(names).find(k => names[k].name === name); return kind ? STAMP_PAGE[kind] : null; };
  // 每門課實作用的語言：資料結構照常用的四種；APCS 程式設計、演算法照程式實作能用的四種（C、C++、Java、Python），作業系統也用這四種（JavaScript 沒有共用記憶體的執行緒），計算機組織跟著用（考題和系統程式以 C 為主）
  const APCS_LANGS = [['c', 'C'], ['cpp', 'C++'], ['java', 'Java'], ['python', 'Python']];
  const LANGS = {
    ds: [['python', 'Python'], ['js', 'JavaScript'], ['java', 'Java'], ['cpp', 'C++']],
    programming: APCS_LANGS,
    algorithms: APCS_LANGS,
    os: APCS_LANGS,
    co: APCS_LANGS,
    discrete: APCS_LANGS,
    network: APCS_LANGS,
    ai_intro: APCS_LANGS,
    linear: APCS_LANGS,
    calculus: APCS_LANGS,
    probability: APCS_LANGS,
    data_mining: APCS_LANGS,
    intro: [],   // 計算機概論不放程式
    security: [],   // 資訊安全也不放程式
  };

  // 一般講義頁的段落順序（鍵是段落名，畫面和靜態頁共用；靜態頁沒有圖解和沙盒，略過）。extra 是課外補充，有寫的頁才出現。
  // review（複習：前測和這一頁的目標）、tryit（試試看：不帶程式的四選一）也是有寫才出現，計算機網路先用
  // 資料結構的圖一看就懂，所以先上圖；作業系統、計算機組織的圖滿是還沒講的名詞，先給定義、講完觀念再看圖
  const LESSON_ORDER = {
    default: ['analogy', 'frames', 'uses', 'concept', 'game', 'sandbox', 'traps', 'code', 'complexity', 'summary'],
    os: ['definition', 'analogy', 'uses', 'concept', 'frames', 'sandbox', 'traps', 'code', 'complexity', 'summary'],
    co: ['definition', 'analogy', 'uses', 'concept', 'frames', 'sandbox', 'traps', 'code', 'complexity', 'summary', 'extra'],
    network: ['definition', 'analogy', 'review', 'uses', 'concept', 'frames', 'sandbox', 'traps', 'code', 'tryit', 'complexity', 'summary', 'extra'],
    ai_intro: ['definition', 'analogy', 'review', 'uses', 'concept', 'frames', 'sandbox', 'traps', 'code', 'tryit', 'complexity', 'summary', 'extra', 'sources'],
    // 數學課（layout: 'math'）：多了例題（examples）和試試看（tryit），實作每種語言一份、有才放。
    // 兩門都照教學怪物數學教案的排法：先有畫面（圖解、觀念、動手）再進手算，常見誤解在例題前面，生活應用是收尾、放後段。
    // 離散數學的圖本身就是符號（真值表的欄名、文氏圖的 ∪∩），所以先給定義、觀念在圖解前面；線性代數的圖是平面上的箭頭，先上圖
    discrete: ['definition', 'analogy', 'concept', 'frames', 'sandbox', 'traps', 'examples', 'tryit', 'code', 'uses', 'summary', 'extra'],
    linear: ['analogy', 'review', 'frames', 'concept', 'sandbox', 'traps', 'examples', 'tryit', 'code', 'uses', 'summary', 'extra'],
    calculus: ['analogy', 'review', 'frames', 'concept', 'sandbox', 'traps', 'examples', 'tryit', 'code', 'uses', 'summary', 'extra'],
    probability: ['analogy', 'review', 'frames', 'concept', 'sandbox', 'traps', 'examples', 'tryit', 'code', 'uses', 'summary', 'extra'],
    // 資料探勘跟機率統計同一個順序；有幾頁會引用真實的事件，所以最後多一段資料來源（有寫 sources 才出現）
    data_mining: ['analogy', 'review', 'frames', 'concept', 'sandbox', 'traps', 'examples', 'tryit', 'code', 'uses', 'summary', 'sources', 'extra'],
  };
  // 計算機概論（童童定：照 BOPPPS 編排）：先猜猜看（guess）是前測，選了先不說對錯、接著標出這一頁的目標；試試看有一題是它的延伸，答完那一題才揭曉一開始猜得對不對。
  // 一般頁用 layout: 'math'，講歷史的故事頁用 layout: 'story'（沒有圖解和沙盒，多了故事和資料來源）
  LESSON_ORDER.intro = ['analogy', 'guess', 'frames', 'concept', 'sandbox', 'handson', 'traps', 'tryit', 'summary', 'extra'];
  LESSON_ORDER['intro/story'] = ['analogy', 'guess', 'story', 'traps', 'tryit', 'summary', 'sources', 'extra'];
  // 資訊安全沿用計算機概論的編排；它的一般頁也會引用來源，所以多一段資料來源（有寫 sources 才出現），位置跟故事頁一樣在總結後面
  LESSON_ORDER.security = LESSON_ORDER.intro.flatMap(key => (key === 'extra' ? ['sources', 'extra'] : [key]));
  LESSON_ORDER['security/story'] = LESSON_ORDER['intro/story'];
  // 那一頁的段落順序：那門課的那種版面有自己的順序就用它（鍵是「課程/版面」），沒有就用那門課的，再沒有用預設的
  const lessonOrder = (course, layout) => LESSON_ORDER[`${course}/${layout}`] || LESSON_ORDER[course] || LESSON_ORDER.default;
  // 段落的標題：那門課有自己的叫法就用它
  const SECTION_TITLE = { intro: { analogy: '生活應用' }, security: { analogy: '生活應用' } };
  const sectionTitle = (course, key, usual) => (SECTION_TITLE[course] || {})[key] || usual;
  // 引用編號（故事頁，以及有寫 sources 的一般講義頁）：頁檔裡只寫來源的代號，段落裡的一條可以帶 cite: ['id', …]；
  // 編號照畫面上第一次出現的順序排，同一個來源用同一個號碼。order 是那一頁的段落順序（lessonOrder），
  // 會帶引用的段落是 CITED 這幾個。回傳 { numberOf: { 代號: 編號 }, ordered: 照編號排好的來源 }；沒被引用到的來源排在最後
  const CITED = ['story', 'uses', 'concept', 'traps', 'extra'];
  function citations(page, order = CITED) {
    const numberOf = {};
    for (const part of order.filter(key => CITED.includes(key)).flatMap(key => page[key] || [])) {
      for (const id of (part && part.cite) || []) if (!numberOf[id]) numberOf[id] = Object.keys(numberOf).length + 1;
    }
    for (const src of page.sources || []) if (!numberOf[src.id]) numberOf[src.id] = Object.keys(numberOf).length + 1;
    const ordered = [...(page.sources || [])].sort((a, b) => numberOf[a.id] - numberOf[b.id]);
    return { numberOf, ordered };
  }
  // 頁首的提醒（選填 notice: { text, updated }）：內容變動快的頁（例如法規）用它說明僅供參考。updated 是 'YYYY-MM-DD'，
  // 畫面上寫成「2026 年 12 月 25 日」；寫錯或不是真的日期回傳 null
  function dateText(updated) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(updated || ''); if (!m) return null;
    const [year, month, day] = m.slice(1).map(Number); const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? `${year} 年 ${month} 月 ${day} 日` : null;
  }
  // 動手做（handson）的裝置：鍵固定這四個，畫面上照這個順序排
  const DEVICES = [['ios', 'iPhone／iPad'], ['android', 'Android'], ['windows', 'Windows'], ['mac', 'Mac']];
  // 數學課「實作」那段的標題：離散數學的程式是拿來檢查結論的
  const CODE_TITLE = { discrete: '用程式驗算' };
  const codeTitle = (course) => CODE_TITLE[course] || '實作';
  // 那門課的講義頁另外要載的套件（相對網站根目錄）：線性代數、微積分用 KaTeX 排式子、用 JSXGraph 畫座標圖
  const MATH_VENDOR = { scripts: ['vendor/katex/katex.min.js', 'vendor/jsxgraph/jsxgraphcore.js'], styles: ['vendor/katex/katex.min.css', 'vendor/jsxgraph/jsxgraph.css'] };
  const VENDOR = { linear: MATH_VENDOR, calculus: MATH_VENDOR, probability: MATH_VENDOR, data_mining: MATH_VENDOR };
  const vendorOf = (course) => VENDOR[course] || { scripts: [], styles: [] };
  // 數學頁的一段文字切成一般文字和式子：$…$ 包起來的是 TeX（交給 KaTeX 排），要寫錢字號寫 \$
  function mathParts(s) {
    const parts = []; let text = '';
    const push = (part) => { if (part.text !== '' && part.tex !== '') parts.push(part); };
    for (let i = 0; i < s.length; i += 1) {
      if (s[i] === '\\' && s[i + 1] === '$') { text += '$'; i += 1; continue; }
      const end = s[i] === '$' ? s.indexOf('$', i + 1) : -1;
      if (end < 0) { text += s[i]; continue; }
      push({ text }); text = ''; push({ tex: s.slice(i + 1, end) }); i = end;
    }
    push({ text });
    return parts;
  }
  // 例題的一步、試試看的題目可以寫一行（字串）或好幾行（字串陣列）
  const linesOf = (x) => [].concat(x);

  // 登記好的頁：PAGES[課程][頁 id]
  const PAGES = {};
  const add = (course, id, page) => { (PAGES[course] ||= {})[id] = page; };
  // 照一串操作從頭跑那頁的沙盒，回傳每一步之後的狀態（分格靜態圖用）
  function replay(course, id, ops) {
    const box = PAGES[course][id].sandbox; let s = box.init();
    return ops.map((op) => { s = box.apply(s, op); return { op, state: s, label: box.label(op, s) }; });
  }

  // 從一頁講義（csie/<from>/<頁>.html）連到另一頁的相對網址：同一門課只寫檔名，別門課多一層 ../<課>/
  const href = (from, course, id) => `${course === from ? '' : `../${course}/`}${id}.html`;
  const items = (course) => (TOC[course] || []).flatMap(g => g.items);
  const item = (course, id) => items(course).find(i => i.id === id) || null;
  // 翻頁用：這一頁的上一頁、下一頁（跳過還沒寫好的頁，沒有就是 undefined），和它在整份目錄的第幾頁
  const neighbors = (course, id) => {
    const all = items(course); const ready = all.filter(it => (PAGES[course] || {})[it.id]); const at = ready.findIndex(it => it.id === id);
    return { prev: ready[at - 1], next: ready[at + 1], number: all.findIndex(it => it.id === id) + 1, total: all.length };
  };
  // 想再深入：一門課讀完之後可以接著看的外部資源（公開的課程、書），列在那門課的目錄頁最下面。
  // 每一筆只寫客觀的資訊：title 名稱、by 誰開的或誰寫的、note 有什麼內容和跟這門課的關係、url
  const FURTHER = {
    calculus: [
      { title: '微積分（一）【字幕版】', by: '國立中興大學 李林滄老師・教師開放式課程', url: 'https://course.video.nchu.edu.tw/km/1090',
        note: '17 支上課錄影，有字幕，免費公開。從函數、導數、微分的應用、積分，講到指數、對數、反三角函數和積分技巧。這門課的十頁先建立直覺；想把大一的微積分完整學一遍，可以接著看它。' },
    ],
  };
  // ── 中文內文一句結束就換行（童童定的排版規則，全文在 frontend-dev skill「中文段落碰到句號就換行」）──
  // sentenceLines 把一段文字在句尾（。？！，半形的 ? ! 接在中文後面也算）後面切開，回傳每一行；畫面上行跟行之間放 <br>。
  // 前後兩句都很短（各 SHORT 個字以內）的留在同一行；連在一起的標點（？！、！！、。……）當成一個句尾，在整串後面才切；
  // 句尾後面緊接引號、括號的不切，引號和括號裡面的也不切（一段對話不從中間斷開）。
  // more 是這段文字後面在同一段裡還有別的內容（粗體、式子）：這時結尾的句尾後面也換行，回傳的最後一行是空字串
  const SHORT = 8; const OPENERS = '「『（(【《〈“‘'; const CLOSERS = '」』）)】》〉”’'; const ENDS = '。？！?!'; const TRAILS = '。？！?!…';
  const sentenceEnds = (text) => {
    const stops = []; let depth = 0;
    for (let i = 0; i < text.length; i += 1) {
      const ch = text[i];
      if (OPENERS.includes(ch)) depth += 1; else if (CLOSERS.includes(ch)) depth = Math.max(0, depth - 1);
      if (!ENDS.includes(ch)) continue;
      if ((ch === '?' || ch === '!') && !(i > 0 && text.charCodeAt(i - 1) > 0x2e7f)) continue;   // 半形的只認接在中文字後面的（n!、a != b、網址裡的 ? 不算）
      let last = i; while (TRAILS.includes(text[last + 1] || '\n')) last += 1;                     // 連在一起的標點算一個句尾
      i = last;
      if (depth > 0 || CLOSERS.includes(text[last + 1] || '\n')) continue;
      stops.push(last);
    }
    return stops;
  };
  const sentenceLines = (text, more = false) => {
    const size = (s) => s.replace(/\s/g, '').length; const stops = sentenceEnds(text);
    const lines = []; let lineStart = 0; let sentenceStart = 0;
    stops.forEach((at, k) => {
      const rest = text.slice(at + 1); const before = size(text.slice(sentenceStart, at)); sentenceStart = at + 1;
      if (!rest.trim()) { if (more) { lines.push(text.slice(lineStart, at + 1)); lineStart = text.length; } return; }
      const after = size(text.slice(at + 1, k + 1 < stops.length ? stops[k + 1] : text.length));
      if (before <= SHORT && after <= SHORT) return;
      lines.push(text.slice(lineStart, at + 1)); lineStart = at + 1;
    });
    lines.push(text.slice(lineStart));
    return lines.map((line, k) => (k ? line.replace(/^\s+/, '') : line));
  };
  const hasSentenceEnd = (text) => /[。？！?!]/.test(text);
  // 哪些文字要照這條規則換行：在 blocks 這幾種段落裡，而且不在 skip 的東西裡（標題、按鈕、程式、式子、表格、自己已經分行的說明）。
  // tails 是接在一段文字最後面的小東西（引用編號、翻到別頁的連結），不算「後面還有內容」
  const BREAKS = {
    blockTags: ['p', 'li', 'blockquote', 'aside'], blockClasses: ['sp-next'],
    skipTags: ['button', 'pre', 'code', 'svg', 'math', 'h1', 'h2', 'h3', 'h4', 'nav', 'summary', 'table', 'figcaption', 'small', 'time', 'a'],
    skipClasses: ['katex', 'mono', 'cr-sub', 'cr-note', 'cr-lines', 'cr-out', 'cr-sr', 'cr-drag-hint', 'cr-try-opts', 'cr-sources', 'cr-tracer', 'cr-big-o', 'stamp', 'cr-stamp-line', 'sp-keep', 'sp-say', 'sp-who', 'sp-turn'],
    tails: ['cr-cites', 'cr-see', 'cr-cite-back', 'cr-notice-date'],
    inlineTags: ['strong', 'em', 'b', 'span'],   // 句號在這些行內元素的最後面時，要往元素外面看後面還有沒有內容
  };
  // 一頁的名字：英文名加中文名；不放英文的課（數位素養）只有中文名
  const label = (it, gap = '　') => (it.name ? `${it.name}${gap}${it.zh}` : it.zh);
  // 短頁（layout: 'short'）的共用小工具。boldParts 把「前面**粗體**後面」切成 [{ text, bold }]；
  // zoomButtons 是拉遠圖那顆按鈕依序的三個字：還沒按、按到中間、看到最後一段
  const boldParts = (s) => s.split('**').map((text, k) => ({ text, bold: k % 2 === 1 })).filter(part => part.text);
  const ZOOM_BUTTONS = ['拉遠一點看', '再拉遠一點', '再看一次'];
  const zoomButtons = (zoom) => zoom.buttons || ZOOM_BUTTONS;
  // 短頁的四格示意圖：cells 是四格的 [標題, 內容, 底色]，回傳每一格要畫的東西（位置和字級）。
  // 每格 320×180，跟整張圖同一個比例，所以拉遠圖可以一格一格看（取景 '0 0 320 180'、'320 0 320 180'…）
  const sceneCells = (cells) => cells.map(([title, words, color], k) => {
    const x = (k % 2) * 320; const y = Math.floor(k / 2) * 180;
    return { box: [x + 8, y + 8, 304, 164, color], title: [x + 160, y + 62, title, 46], words: [x + 160, y + 122, words, 30] };
  });
  // 短頁的圖畫在這麼大的畫布上；圖裡的字至少這麼大，在 390px 寬的手機上才有 15px
  const SCENE = { width: 640, height: 360, minText: 30 };
  // 附錄 Big-O 的總表：照目錄順序，那門課每一頁的時間複雜度
  const complexityTable = (course) => items(course).filter(it => PAGES[course]?.[it.id]?.complexity)
    .map(it => ({ id: it.id, name: it.name, zh: it.zh, rows: PAGES[course][it.id].complexity }));

  // 程式設計課的程式追蹤器（頁的 trace：四種語言的程式、Python 行號對到各語言的行號、build-traces.js 產生的每一步）
  // 每一步的欄位見 scripts/trace_python.py。程式裡的 {{n}} 換成挑的那組輸入（讀 stdin 的程式可以沒有 values）
  const fill = (code, values = {}) => Object.entries(values).reduce((s, [k, v]) => s.split(`{{${k}}}`).join(String(v)), code);
  // Python 的第幾行，在那種語言是第幾行
  const traceLine = (trace, lang, pyLine) => (lang === 'python' ? pyLine : trace.lines[lang][pyLine]);
  // 程式自己定義的資料型態的值：{ __type: 型態名, 欄位: 值, ... }
  const isRecord = (v) => v !== null && typeof v === 'object' && !Array.isArray(v) && '__type' in v;
  const fieldsOf = (v) => Object.keys(v).filter(k => k !== '__type');
  const showValue = (v) => (typeof v === 'string' ? `"${v}"`
    : Array.isArray(v) ? `[${v.map(showValue).join(', ')}]`
    : isRecord(v) ? `${v.__type}(${fieldsOf(v).map(k => `${k}: ${showValue(v[k])}`).join(', ')})`
    : String(v));
  // 呼叫堆疊：第幾層（主程式是 1）、那一步那一層的變數
  const depthOf = (step) => (step.stack ? step.stack.length : 1);
  const frameVars = (step, depth) => (step.stack ? step.stack[depth - 1]?.vars : depth === 1 ? step.vars : undefined);
  // 這一步之前，正在跑的那一層的變數（剛呼叫函式的那一步是新的一層，之前沒有）
  const varsBefore = (prev, step) => (prev && !step.call ? frameVars(prev, depthOf(step)) : undefined);
  // 這一步改了哪些變數（第一次出現的也算）；比的是同一層
  const changedVars = (prev, step) => { const before = varsBefore(prev, step); return Object.keys(step.vars).filter(k => !before || showValue(before[k]) !== showValue(step.vars[k])); };
  // 一個變數怎麼變的：資料型態只改了幾個欄位就寫欄位（a.score：72 → 73），其他寫整個值
  function changeText(k, before, now) {
    if (before === undefined) return [`${k} = ${showValue(now)}`];
    if (isRecord(before) && isRecord(now) && before.__type === now.__type) {
      const fields = fieldsOf(now).filter(f => showValue(before[f]) !== showValue(now[f]));
      if (fields.length < fieldsOf(now).length) return fields.map(f => `${k}.${f}：${showValue(before[f])} → ${showValue(now[f])}`);
    }
    return [`${k}：${showValue(before)} → ${showValue(now)}`];
  }
  // 條件：while (i <= n) {、if (x > 0) {、while i <= n: 取出括號或冒號前面那段
  const CONDITION = /^(?:\}\s*)?(while|if|else if|elif)\s*\(?(.*?)\)?\s*[{:]?$/;
  // 追蹤器第 i 步的說明：條件那行代入變數的值、寫成立或不成立；其他行寫讀進什麼、哪個變數變了、印了什麼；
  // 呼叫函式、函式回傳、定義函式或資料型態各有一句。lang 決定條件照哪種語言寫
  function stepNote(trace, label, i, lang) {
    const run = trace.runs[label], step = run[i], prev = run[i - 1];
    const input = trace.inputs.find(x => x.label === label);
    const source = (l) => fill(trace.code[l], input.values).split('\n')[traceLine(trace, l, step.line) - 1].trim();
    if (step.call) {
      const args = Object.entries(step.vars).map(([k, v]) => `${k} = ${showValue(v)}`).join('、');
      return `呼叫 ${step.call}${args ? `（${args}）` : ''}`;
    }
    const parts = [];
    if ('cond' in step) {
      const m = CONDITION.exec(source(lang));
      if (!m) parts.push(step.cond ? '還有下一個，進迴圈' : '走完了，離開迴圈');   // for 迴圈
      else {
        const scope = { ...(step.stack ? step.stack[0].vars : {}), ...step.vars };
        // 代入值：a.score 這種取欄位的整串一起代成那個欄位的值
        const lookup = (path) => path.split('.').reduce((v, k) => (v !== undefined && v !== null && typeof v === 'object' && k in v ? v[k] : undefined), scope);
        // 取不到欄位的（Java 的 name.length()）只代前面的變數
        const plug = (w) => {
          if (lookup(w) !== undefined) return showValue(lookup(w));
          const [head, ...rest] = w.split('.');
          return head in scope ? [showValue(scope[head]), ...rest].join('.') : w;
        };
        const plugged = m[2].replace(/\b[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*\b/g, plug);
        const loop = m[1] === 'while' ? (step.cond ? '，進迴圈' : '，離開迴圈') : '';
        parts.push(`${m[2]}（${plugged}）${step.cond ? '成立' : '不成立'}${loop}`);
      }
    } else {
      const read = input.stdin === undefined ? '' : input.stdin.slice(prev ? prev.read : 0, step.read).trim();
      if (read) parts.push(`讀進 ${read}`);
      const before = varsBefore(prev, step);
      for (const k of changedVars(prev, step)) parts.push(...changeText(k, before && before[k], step.vars[k]));
      const printed = step.out.slice(prev ? prev.out.length : 0).trim();
      if (printed) parts.push(`印出 ${printed}`);
      for (const name of [].concat(step.def || [])) parts.push(`${/^class\b/.test(source('python')) ? '定義資料型態' : '定義函式'} ${name}`);
    }
    if ('ret' in step) {
      const fn = step.stack[step.stack.length - 1].fn;
      parts.push(step.ret === null ? `${fn} 跑完了，回到呼叫它的地方` : `${fn} 回傳 ${showValue(step.ret)}`);
    }
    return parts.join('；');
  }

  const api = { sentenceLines, hasSentenceEnd, BREAKS, FURTHER, sceneCells, neighbors, label, boldParts, zoomButtons, SCENE, TOC, STAMP_PAGE, LANGS, LESSON_ORDER, lessonOrder, sectionTitle, citations, CITED, dateText, DEVICES, codeTitle, vendorOf, mathParts, linesOf, PAGES, add, replay, complexityTable, pageForStamp, href, items, item, fill, traceLine, isRecord, fieldsOf, showValue, depthOf, frameVars, changedVars, stepNote };
  if (typeof module !== 'undefined') {
    module.exports = api;
    // node（測試、實跑程式）沒有 script 標籤：classroom/<課程>/ 底下每一頁都載進來
    const fs = require('fs'), path = require('path'), dir = path.join(__dirname, 'classroom');
    for (const course of fs.readdirSync(dir)) for (const file of fs.readdirSync(path.join(dir, course))) {
      if (file.endsWith('.js')) add(course, path.basename(file, '.js'), require(path.join(dir, course, file)));
    }
  } else root.Classroom = api;
})(typeof window !== 'undefined' ? window : globalThis);
