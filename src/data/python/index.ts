export const topics = [
  '變數與型別',
  '算術運算',
  '條件判斷',
  '迴圈',
  '串列與字典',
  '函式',
  'NumPy',
  '影像處理',
  '機器人運算',
] as const
export type Snippet = {
  id: string
  category: string
  difficulty: number
  code: string
  explanation: string
  concepts: string[]
  output: string
}
type Row = [string, string, string, string]
const lessons: Row[][] = [
  [
    ['name = "Knight"\nprint(name)', '儲存並印出角色名稱。', '字串 賦值', 'Knight'],
    ['level = 1\nprint(type(level).__name__)', '查看等級變數的型別。', '整數 type', 'int'],
    ['speed = 2.5\nprint(speed)', '用浮點數記錄速度。', '浮點數', '2.5'],
    ['ready = True\nprint(not ready)', '反轉布林值。', '布林值 not', 'False'],
    ['gold = "24"\nprint(int(gold) + 1)', '把金幣字串轉成整數。', '型別轉換', '25'],
    ['x, y = 2, 5\nx, y = y, x\nprint(x, y)', '交換兩個座標。', '解包 賦值', '5 2'],
    ['hp = 90\nprint(f"HP: {hp}")', '將生命值放進格式化字串。', 'f-string', 'HP: 90'],
  ],
  [
    ['a = 12\nb = 5\nprint(a + b)', '計算兩個數的和。', '加法', '17'],
    ['print(72 - 18)', '扣除受到的傷害。', '減法', '54'],
    ['print(7 * 8)', '計算矩形面積。', '乘法', '56'],
    ['distance = 18\nprint(distance / 4)', '計算平均速度。', '除法', '4.5'],
    ['print(17 // 3, 17 % 3)', '同時取得商和餘數。', '整除 取餘', '5 2'],
    ['side = 3\nprint(side ** 3)', '計算正方體體積。', '次方', '27'],
    [
      'values = [5, 9, 12]\nprint(round(sum(values) / len(values), 2))',
      '將平均值四捨五入到小數點後兩位。',
      'round sum len',
      '8.67',
    ],
  ],
  [
    ['hp = 80\nif hp > 0:\n    print("ready")', '檢查角色是否仍有生命值。', 'if 比較', 'ready'],
    [
      'x = 7\nif x % 2 == 0:\n    print("even")\nelse:\n    print("odd")',
      '判斷整數的奇偶性。',
      'else 取餘',
      'odd',
    ],
    ['age = 5\nprint("young" if age < 10 else "old")', '用條件運算式選擇標籤。', '條件運算式', 'young'],
    ['x = 8\nif 0 <= x < 10:\n    print("inside")', '用連鎖比較檢查範圍。', '連鎖比較', 'inside'],
    [
      'bag = ["map", "key"]\nif "key" in bag:\n    print("open")',
      '檢查背包中是否有鑰匙。',
      'in 串列',
      'open',
    ],
    [
      'charge = 40\nif charge < 20:\n    print("low")\nelif charge < 80:\n    print("ok")\nelse:\n    print("full")',
      '依照電量顯示不同狀態。',
      'elif 分支',
      'ok',
    ],
    [
      'rain = False\nlight = True\nif light and not rain:\n    print("go")',
      '結合兩個出發條件。',
      'and not',
      'go',
    ],
  ],
  [
    ['for i in range(3):\n    print(i)', '從零開始列出三個整數。', 'for range', '0\n1\n2'],
    ['for c in "map":\n    print(c)', '逐一印出字元。', '字串 迭代', 'm\na\np'],
    [
      'total = 0\nfor i in range(1, 5):\n    total += i\nprint(total)',
      '累加一到四的整數。',
      '累加 range',
      '10',
    ],
    ['n = 3\nwhile n > 0:\n    print(n)\n    n -= 1', '以條件迴圈倒數。', 'while', '3\n2\n1'],
    [
      'for i in range(6):\n    if i == 2:\n        break\n    print(i)',
      '符合條件時結束迴圈。',
      'break 巢狀縮排',
      '0\n1',
    ],
    ['for i in range(2, 7, 2):\n    print(i)', '每次前進兩步。', '步長 range', '2\n4\n6'],
    [
      'for i, v in enumerate([4, 8]):\n    print(i, v)',
      '同時取得索引和值。',
      'enumerate 解包',
      '0 4\n1 8',
    ],
  ],
  [
    ['items = ["key", "map"]\nprint(items[0])', '讀取第一個物品。', '索引', 'key'],
    ['bag = []\nbag.append(3)\nprint(bag)', '在串列尾端加入數字。', 'append', '[3]'],
    ['data = [2, 4, 6, 8]\nprint(data[1:3])', '取出中間兩個元素。', '切片', '[4, 6]'],
    ['hero = {"hp": 90}\nprint(hero["hp"])', '依鍵名查詢生命值。', '字典', '90'],
    ['stock = {}\nprint(stock.get("gem", 0))', '找不到鍵時回傳預設值。', 'get 預設值', '0'],
    ['print([x * x for x in range(4)])', '建立平方數串列。', '串列生成式', '[0, 1, 4, 9]'],
    ['cost = {"a": 2, "b": 3}\nprint(sum(cost.values()))', '加總字典中的價格。', 'values sum', '5'],
  ],
  [
    [
      'def double(x):\n    return x * 2\n\nprint(double(4))',
      '定義回傳兩倍值的函式。',
      'def return',
      '8',
    ],
    [
      'def greet(name):\n    print("Hi", name)\n\ngreet("Ada")',
      '把名字傳給問候函式。',
      '參數',
      'Hi Ada',
    ],
    ['def add(a, b=1):\n    return a + b\n\nprint(add(8))', '為第二個參數提供預設值。', '預設參數', '9'],
    [
      'def area(w, h):\n    return w * h\n\nprint(area(h=4, w=5))',
      '使用具名引數計算面積。',
      '關鍵字引數',
      '20',
    ],
    [
      'def clamp(x):\n    return min(10, max(0, x))\n\nprint(clamp(14))',
      '將數值限制在零到十之間。',
      'min max',
      '10',
    ],
    [
      'def ends(seq):\n    return seq[0], seq[-1]\n\nprint(ends("abc"))',
      '回傳頭尾兩個字元。',
      '元組 負索引',
      "('a', 'c')",
    ],
    [
      'def scale(*args):\n    return [x * 2 for x in args]\n\nprint(scale(3, 5))',
      '處理數量可變的引數。',
      '可變參數',
      '[6, 10]',
    ],
  ],
  [
    ['a = np.array([1, 2, 3])\nprint(a.size)', '取得陣列元素數量。', 'array size', '3'],
    [
      'a = np.arange(6).reshape(2, 3)\nprint(a.shape)',
      '重排陣列並查看維度。',
      'reshape shape',
      '(2, 3)',
    ],
    ['print(np.zeros((2, 3)).sum())', '建立零矩陣並加總。', 'zeros sum', '0.0'],
    ['print(np.mean([2, 4, 9]))', '計算三筆數據的平均值。', 'mean', '5.0'],
    ['a = np.array([2, 4])\nprint((a * 3).tolist())', '將每個元素放大三倍。', '向量運算', '[6, 12]'],
    ['v = np.array([1, 2, 3])\nprint(v @ v)', '計算向量與自己的內積。', '內積', '14'],
    ['a = np.arange(8)\nprint(a[a > 4].tolist())', '篩選大於四的元素。', '布林遮罩', '[5, 6, 7]'],
  ],
  [
    [
      'image = np.arange(1, 31).reshape(5, 6)\nprint(image.shape)',
      '查看灰階影像的高度和寬度。',
      'shape',
      '(5, 6)',
    ],
    [
      'px = np.array([0, 40, 255])\nprint((255 - px).tolist())',
      '反轉灰階亮度。',
      '負片',
      '[255, 215, 0]',
    ],
    ['img = np.array([20, 150, 200])\nprint((img > 100).sum())', '統計高於門檻的像素。', '二值化', '2'],
    ['rgb = np.array([50, 90, 100])\nprint(rgb.mean())', '求三個色彩通道的平均值。', '色彩通道', '80.0'],
    [
      'img = np.arange(16).reshape(4, 4)\nprint(img[:2, :2].tolist())',
      '裁切左上角區域。',
      '影像切片',
      '[[0, 1], [4, 5]]',
    ],
    [
      'row = np.array([10, 240])\nprint(np.clip(row + 25, 0, 255).tolist())',
      '提亮並限制像素範圍。',
      'clip',
      '[35, 255]',
    ],
    [
      'img = np.array([[1, 2], [3, 4]])\nprint(np.fliplr(img).tolist())',
      '水平翻轉影像。',
      'fliplr',
      '[[2, 1], [4, 3]]',
    ],
  ],
  [
    ['import math\n\nprint(math.hypot(3, 4))', '求平面位移的長度。', '歐氏距離', '5.0'],
    [
      'import math\n\nangle = math.radians(45)\nx = 100 * math.cos(angle)\ny = 100 * math.sin(angle)\nprint(round(x), round(y))',
      '將極座標轉換成平面座標。',
      '三角函數 弧度',
      '71 71',
    ],
    ['radius = 0.1\nomega = 5\nprint(radius * omega)', '由輪子角速度求線速度。', '輪速', '0.5'],
    ['left, right = 2, 4\nprint((left + right) / 2)', '計算左右輪平均速度。', '差速驅動', '3.0'],
    [
      'import math\n\nprint(math.degrees(math.atan2(1, 1)))',
      '求指向目標的方向角。',
      'atan2 角度',
      '45.0',
    ],
    [
      'target = 10\nreading = 6\ngain = 0.5\nprint(gain * (target - reading))',
      '用誤差與比例增益求控制量。',
      '比例控制',
      '2.0',
    ],
    ['ticks = 180\nper_turn = 360\nprint(ticks / per_turn)', '將編碼器脈衝轉成圈數。', '編碼器', '0.5'],
  ],
]
export const snippets: Snippet[] = lessons.flatMap((rows, i) =>
  rows.map(([body, explanation, keys, output], j) => ({
    id: 'py-' + (i + 1) + '-' + (j + 1),
    category: topics[i],
    difficulty: Math.min(3, 1 + Number(i >= 5) + Math.floor(j / 3)),
    code: (i === 6 || i === 7 ? 'import numpy as np\n\n' : '') + body,
    explanation,
    concepts: keys.split(' '),
    output,
  })),
)
