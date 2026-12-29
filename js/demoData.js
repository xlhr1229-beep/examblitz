/**
 * Built-in high-quality bilingual demo courses so users can experience
 * ExamBlitz immediately without configuring an API key.
 */

export function createDemoCourses() {
  return [
    {
      id: 'demo-ac-circuits',
      name: 'AC Power & Signals · 交流电路与功率分析',
      createdAt: Date.now() - 3600 * 1000 * 4,
      examHours: 24,
      targetLevel: 'high',
      currentBase: 'zero',
      outputLang: 'bilingual',
      isDemo: true,
      overview:
        '本课程期末高频大题 80% 集中在「有效值 RMS 转换」「复功率三角形 $S=P+jQ$」「功率因数校正 (Power Factor Correction)」以及「最大平均功率传输 $Z_L = Z_{Th}^*$」。先背通核心公式表，再刷完 6 道典型坑题即可稳过冲 85+。',
      topics: [
        {
          id: 't1',
          title: '平均有功功率 (Average / Real Power)',
          tier: 'must',
          weight: '必考 · 约 25% 分值',
          summary:
            '稳态正弦电路中，电阻真正消耗掉的功率（单位 $\\text{W}$）。纯电感与纯电容在一个周期内平均功率恒为 $0$。',
          formula: '$$P = \\frac{1}{2} V_m I_m \\cos(\\theta_v - \\theta_i) = V_{\\text{rms}} I_{\\text{rms}} \\cos(\\theta_v - \\theta_i)$$',
          examTip: '超级易错坑：看清题目给的是峰值 $V_m$ 还是有效值 $V_{\\text{rms}}$！用峰值必须乘 $\\frac{1}{2}$，用有效值绝不能乘 $\\frac{1}{2}$。',
        },
        {
          id: 't2',
          title: '复功率与功率三角形 (Complex Power)',
          tier: 'must',
          weight: '必考 · 约 25% 分值',
          summary:
            '用相量统一表示有功 $P$（$\\text{W}$）、无功 $Q$（$\\text{VAR}$）与视在功率 $|S|$（$\\text{VA}$）。注意电流必须取共轭 $I^*$！',
          formula: '$$S = \\mathbf{V}_{\\text{rms}} \\mathbf{I}_{\\text{rms}}^* = \\frac{1}{2} \\mathbf{V}_m \\mathbf{I}_m^* = P + jQ$$',
          examTip: '记忆口诀：感性负载 (Lagging) $Q > 0$（吸收无功）；容性负载 (Leading) $Q < 0$（提供无功）。忘记对 $I$ 取共轭会导致 $Q$ 符号全反！',
        },
        {
          id: 't3',
          title: '功率因数校正 (Power Factor Correction)',
          tier: 'must',
          weight: '大题压轴 · 约 20% 分值',
          summary:
            '在感性负载两端**并联电容 $C$**，在不改变负载原有有功功率 $P$ 的前提下，抵消部分感性无功 $Q_L$，把功率因数提高到目标值。',
          formula: '$$Q_C = P(\\tan\\theta_1 - \\tan\\theta_2), \\quad C = \\frac{Q_C}{\\omega V_{\\text{rms}}^2}$$',
          examTip: '别忘了单位换算：$\\omega = 2\\pi f$（北美 60Hz，国内 50Hz），且并联电容后 $P$ 不变、总电流 $I$ 减小。',
        },
        {
          id: 't4',
          title: '最大平均功率传输 (Max Average Power Transfer)',
          tier: 'high',
          weight: '高频 · 约 15% 分值',
          summary:
            '将负载左侧化简为戴维南等效电路 $(V_{Th}, Z_{Th})$ 后，负载阻抗取戴维南阻抗的**共轭复数**时获得最大有功功率。',
          formula: '$$Z_L = Z_{Th}^* = R_{Th} - jX_{Th}, \\quad P_{\\max} = \\frac{|V_{Th,\\text{rms}}|^2}{4 R_{Th}} = \\frac{|V_{Th,m}|^2}{8 R_{Th}}$$',
          examTip: '如果题目限定负载是纯电阻 $R_L$（没有虚部可调），则条件变为 $R_L = |Z_{Th}| = \\sqrt{R_{Th}^2 + X_{Th}^2}$，千万别直接套共轭公式！',
        },
        {
          id: 't5',
          title: '有效值计算 (RMS Value)',
          tier: 'high',
          weight: '高频 · 约 10% 分值',
          summary:
            '周期信号在相同电阻上产生同等热效应的直流等效值。多频率正交正弦叠加时，总有效值满足平方和开根号。',
          formula: '$$I_{\\text{rms}} = \\sqrt{\\frac{1}{T}\\int_0^T i^2(t)\\,dt}, \\quad I_{\\text{rms,total}} = \\sqrt{I_0^2 + \\frac{I_1^2}{2} + \\frac{I_2^2}{2} + \\dots}$$',
          examTip: '直流分量 $I_0$ 平方后**不除以 2**，只有正弦/余弦交流峰值才除以 2！',
        },
        {
          id: 't6',
          title: '功率守恒定律 (Conservation of AC Power)',
          tier: 'nice',
          weight: '验算神器 · 约 5% 分值',
          summary:
            '电路中所有元件的复功率之和恒为零：$S_{\\text{total}} = \\sum S_k$，因此可以分别将 $P$ 相加、$Q$ 相加，但**视在功率 $|S|$ 不能直接代数相加**。',
          formula: '$$P_{\\text{tot}} = \\sum P_k, \\quad Q_{\\text{tot}} = \\sum Q_k, \\quad |S_{\\text{tot}}| = \\sqrt{P_{\\text{tot}}^2 + Q_{\\text{tot}}^2}$$',
          examTip: '选择题常考陷阱：两个负载视在功率分别是 $3\\text{kVA}$ 和 $4\\text{kVA}$，总视在功率不一定是 $7\\text{kVA}$，必须按向量叠加！',
        },
      ],
      formulas: [
        {
          name: '正弦有效值与峰值转换',
          expr: '$$V_{\\text{rms}} = \\frac{V_m}{\\sqrt{2}} \\approx 0.707 V_m$$',
          note: '仅适用于纯正弦/余弦波；方波/三角波必须用积分定义求。',
        },
        {
          name: '功率因数 (Power Factor)',
          expr: '$$\\text{pf} = \\cos(\\theta_v - \\theta_i) = \\frac{P}{|S|} = \\frac{R}{|Z|}$$',
          note: '范围 $[0, 1]$，答题必须同时写明 Lagging（滞后/感性）还是 Leading（超前/容性）。',
        },
        {
          name: '阻抗角度求功率',
          expr: '$$S = |I_{\\text{rms}}|^2 Z = \\frac{|V_{\\text{rms}}|^2}{Z^*}$$',
          note: '已知阻抗和电压求复功率时，分母必须是 $Z^*$（共轭）！',
        },
        {
          name: '并联校正电容公式',
          expr: '$$C = \\frac{P(\\tan\\theta_1 - \\tan\\theta_2)}{\\omega V_{\\text{rms}}^2}$$',
          note: '$\\theta_1 = \\arccos(\\text{pf}_1)$，注意计算器角度制/弧度制。',
        },
      ],
      pitfalls: [
        {
          concept: '峰值相量 vs 有效值相量',
          trap: '直接写 $S = V I^*$ 忘了前面乘 $\\frac{1}{2}$',
          fix: '拿到题目第一步就圈出是 $\\text{V}$ 还是 $\\text{V}_{\\text{rms}}$；若是时域 $v(t)=100\\cos(\\omega t)$，峰值 $V_m=100$，必须乘 $\\frac{1}{2}$。',
        },
        {
          concept: 'Lagging vs Leading',
          trap: '把感性和容性的正负号搞混',
          fix: '记口诀「ELI the ICE man」：电感 L 电压超前电流（电流滞后 Lagging，$Q>0$）；电容 C 电流超前电压（Leading，$Q<0$）。',
        },
        {
          concept: '纯电阻负载最大功率',
          trap: '无脑套 $R_L = R_{Th}$',
          fix: '当负载只能选纯电阻且存在电抗 $X_{Th}$ 时，必须取 $R_L = |Z_{Th}| = \\sqrt{R_{Th}^2 + X_{Th}^2}$。',
        },
        {
          concept: '多频率混合波 RMS',
          trap: '把直流分量也除以 2',
          fix: '直流 $I_{dc}$ 的有效值就是它本身，平方不除 2；不同频率正弦波峰值平方才除 2。',
        },
      ],
      sprintPlan: [
        {
          id: 'sp1',
          title: '第 1 关：搞定 RMS 与有功/无功符号（25 分钟）',
          desc: '精读一页纸中「平均功率」「复功率」两张卡片，记住 ELI-ICE 口诀与共轭规则。',
          durationMin: 25,
          priority: 'must',
        },
        {
          id: 'sp2',
          title: '第 2 关：攻克功率因数校正计算套路（30 分钟）',
          desc: '背熟 $C = P(\\tan\\theta_1 - \\tan\\theta_2)/(\\omega V_{\\text{rms}}^2)$，手算 1 道 60Hz 校正例题。',
          durationMin: 30,
          priority: 'must',
        },
        {
          id: 'sp3',
          title: '第 3 关：吃透最大功率传输两种题型（25 分钟）',
          desc: '区分「任意复阻抗负载 $Z_L=Z_{Th}^*$」和「纯电阻负载 $R_L=|Z_{Th}|$」。',
          durationMin: 25,
          priority: 'high',
        },
        {
          id: 'sp4',
          title: '第 4 关：刷完模拟题库并清空错题急救箱（30 分钟）',
          desc: '切换到「刷题闯关」连对过关，把做错的题看懂人话解析后重刷至全绿。',
          durationMin: 30,
          priority: 'must',
        },
        {
          id: 'sp5',
          title: '第 5 关：考前 2 小时闪电翻卡冲刺（15 分钟）',
          desc: '进入「闪电翻卡」把所有标红卡片过两轮，打印或导出 A4 一页纸考前扫一眼。',
          durationMin: 15,
          priority: 'high',
        },
      ],
      quizzes: [
        {
          id: 'q1',
          type: 'single',
          topic: '复功率与共轭',
          stem: '某负载两端有效值电压 $\\mathbf{V}_{\\text{rms}} = 120\\angle 30^\\circ\\,\\text{V}$，流入的有效值电流 $\\mathbf{I}_{\\text{rms}} = 5\\angle -10^\\circ\\,\\text{A}$，该负载吸收的复功率 $S$ 为？',
          options: [
            '$600\\angle 20^\\circ\\,\\text{VA}$（感性）',
            '$600\\angle 40^\\circ\\,\\text{VA}$（感性，Lagging）',
            '$300\\angle 40^\\circ\\,\\text{VA}$（感性）',
            '$600\\angle -40^\\circ\\,\\text{VA}$（容性，Leading）',
          ],
          answerIndex: 1,
          explanation:
            '说人话：题目已经给的是**有效值 RMS**，所以前面**不要乘 $\\frac{1}{2}$**！直接用 $S = \\mathbf{V}_{\\text{rms}} \\mathbf{I}_{\\text{rms}}^*$。记住给电流取共轭就是把电流角度变号：$-10^\\circ \\to +10^\\circ$。相乘时模相乘 $120 \\times 5 = 600$，角度相加 $30^\\circ + 10^\\circ = 40^\\circ$。角度为正说明 $Q > 0$，属于感性滞后（Lagging）。',
        },
        {
          id: 'q2',
          type: 'single',
          topic: '多频率 RMS 计算',
          stem: '已知电流波形 $i(t) = 4 + 6\\cos(100t) + 8\\sin(200t)\\,\\text{A}$，求其总有效值 $I_{\\text{rms}}$：',
          options: [
            '$\\sqrt{16 + 36 + 64} = 10.77\\,\\text{A}$',
            '$\\sqrt{16 + 18 + 32} = 8.12\\,\\text{A}$',
            '$\\sqrt{8 + 18 + 32} = 7.62\\,\\text{A}$',
            '$4 + 6/\\sqrt{2} + 8/\\sqrt{2} = 13.9\\,\\text{A}$',
          ],
          answerIndex: 1,
          explanation:
            '高频送分题也是高发翻车题！不同频率正弦波与直流分量两两正交，有效值平方相加。**直流 $4$ 不除 2**（$4^2=16$），交流峰值 $6$ 和 $8$ 平方后要除以 2（$36/2=18$，$64/2=32$），所以 $I_{\\text{rms}} = \\sqrt{16+18+32} = \\sqrt{66} \\approx 8.12\\,\\text{A}$。',
        },
        {
          id: 'q3',
          type: 'single',
          topic: '功率因数校正',
          stem: '一个工业感性负载消耗有功功率 $P = 10\\,\\text{kW}$，功率因数为 $0.8$ lagging。为了将功率因数提升到 $1.0$（单位功率因数），我们在其两端并联一个电容，请问并联电容后负载本身消耗的有功功率 $P$ 会如何变化？',
          options: [
            '增大，因为总电流变大了',
            '减小，因为电容分走了一部分功率',
            '保持 $10\\,\\text{kW}$ 不变，但干路总电流减小了',
            '变为 $0\\,\\text{kW}$',
          ],
          answerIndex: 2,
          explanation:
            '理解本质就不会错：并联电容在电源电压不变时，根本没改变加在原负载两端的电压，且理想电容不消耗有功功率 $P$！电容只是就地给感性负载提供无功 $Q$，让电网不用长途输送无功电流，因此**有功功率 $P$ 不变，但电网干路电流明显变小、线路损耗降低**。',
        },
        {
          id: 'q4',
          type: 'single',
          topic: '最大功率传输',
          stem: '某交流网络的戴维南等效阻抗为 $Z_{Th} = 6 + j8\\,\\Omega$。如果外接负载被限定为**只能是纯电阻 $R_L$**，则 $R_L$ 取何值时能获得最大平均功率？',
          options: [
            '$6\\,\\Omega$',
            '$8\\,\\Omega$',
            '$10\\,\\Omega$',
            '$6 - j8\\,\\Omega$',
          ],
          answerIndex: 2,
          explanation:
            '看清限定词！题目说负载**只能是纯电阻**，没法用 $-j8$ 去抵消电抗，所以不能选 $6\\,\\Omega$，必须让纯电阻等于戴维南阻抗的**模**：$R_L = |Z_{Th}| = \\sqrt{6^2 + 8^2} = 10\\,\\Omega$。',
        },
        {
          id: 'q5',
          type: 'single',
          topic: '视在功率叠加',
          stem: '并联在同一电源上的负载 A（感性，$P=3\\,\\text{kW}, Q=+4\\,\\text{kVAR}$）与负载 B（容性，$P=5\\,\\text{kW}, Q=-4\\,\\text{kVAR}$），整个系统的总视在功率 $|S_{\\text{total}}|$ 是多少？',
          options: [
            '$8\\,\\text{kVA}$',
            '$11.4\\,\\text{kVA}$',
            '$16\\,\\text{kVA}$',
            '$10\\,\\text{kVA}$',
          ],
          answerIndex: 0,
          explanation:
            '功率守恒直接相加：$P_{\\text{tot}} = 3 + 5 = 8\\,\\text{kW}$；无功功率一正一负刚好完全抵消：$Q_{\\text{tot}} = +4 + (-4) = 0\\,\\text{kVAR}$！所以总复功率 $S = 8 + j0$，总视在功率就是 $8\\,\\text{kVA}$。',
        },
        {
          id: 'q6',
          type: 'single',
          topic: '时域峰值功率',
          stem: '若 $v(t) = 100\\cos(377t + 20^\\circ)\\,\\text{V}$，$i(t) = 4\\cos(377t - 40^\\circ)\\,\\text{A}$，则平均有功功率 $P$ 为？',
          options: [
            '$400\\,\\text{W}$',
            '$200\\,\\text{W}$',
            '$100\\,\\text{W}$',
            '$173.2\\,\\text{W}$',
          ],
          answerIndex: 2,
          explanation:
            '套公式注意两步：① 时域表达式给的是峰值 $V_m=100, I_m=4$，必须乘 $\\frac{1}{2}$；② 相位差 $\\theta_v - \\theta_i = 20^\\circ - (-40^\\circ) = 60^\\circ$，且 $\\cos(60^\\circ)=0.5$。因此 $P = \\frac{1}{2} \\times 100 \\times 4 \\times 0.5 = 100\\,\\text{W}$。',
        },
      ],
      flashcards: [
        {
          id: 'fc1',
          front: '复功率公式（分别用峰值相量与有效值相量写出）？',
          back: '有效值：$S = \\mathbf{V}_{\\text{rms}} \\mathbf{I}_{\\text{rms}}^* = P + jQ$\n峰值：$S = \\frac{1}{2} \\mathbf{V}_m \\mathbf{I}_m^*$\n记住：电流必须取共轭（角度取负）！',
          tag: '必考公式',
        },
        {
          id: 'fc2',
          front: 'Lagging（滞后）和 Leading（超前）分别对应什么负载？$Q$ 的正负号？',
          back: '• **Lagging（滞后）**：感性负载（Inductive），电流滞后电压，$Q > 0$（吸收无功）。\n• **Leading（超前）**：容性负载（Capacitive），电流超前电压，$Q < 0$（提供无功）。',
          tag: '高频概念',
        },
        {
          id: 'fc3',
          front: '功率因数校正并联电容 $C$ 的计算公式？',
          back: '$$C = \\frac{Q_C}{\\omega V_{\\text{rms}}^2} = \\frac{P(\\tan\\theta_1 - \\tan\\theta_2)}{\\omega V_{\\text{rms}}^2}$$\n其中 $\\theta_1 = \\arccos(\\text{pf}_{\\text{old}})$，$\\theta_2 = \\arccos(\\text{pf}_{\\text{new}})$。',
          tag: '大题压轴',
        },
        {
          id: 'fc4',
          front: '最大平均功率传输：任意复阻抗负载 vs 纯电阻负载条件有何区别？',
          back: '• 任意复阻抗：$Z_L = Z_{Th}^* = R_{Th} - jX_{Th}$\n• 纯电阻限制：$R_L = |Z_{Th}| = \\sqrt{R_{Th}^2 + X_{Th}^2}$',
          tag: '易错陷阱',
        },
        {
          id: 'fc5',
          front: '不同频率正弦波 + 直流分量的总 RMS 怎么算？',
          back: '$$I_{\\text{rms}} = \\sqrt{I_{dc}^2 + \\frac{I_{m1}^2}{2} + \\frac{I_{m2}^2}{2} + \\dots}$$\n切记直流项不除以 2！',
          tag: '必考公式',
        },
        {
          id: 'fc6',
          front: '为什么功率因数低会被电力公司罚款？',
          back: '在输送相同有功功率 $P$ 时，功率因数 $\\cos\\theta$ 越低，所需干路电流 $I = \\frac{P}{V\\cos\\theta}$ 越大，导致输电线路发热损耗 $I^2 R_{\\text{line}}$ 剧增、变压器容量被无功占满。',
          tag: '简答理解',
        },
      ],
      progress: {
        completedSprints: ['sp1'],
        wrongQuizIds: [],
        answeredQuizMap: {},
        flashcardRatings: {},
        maxCombo: 0,
        pomodoroMinutes: 25,
      },
    },
    {
      id: 'demo-cog-psych',
      name: 'Cognitive Psychology · 认知心理学期末速通',
      createdAt: Date.now() - 3600 * 1000 * 12,
      examHours: 48,
      targetLevel: 'pass',
      currentBase: 'partial',
      outputLang: 'bilingual',
      isDemo: true,
      overview:
        '认知心理学选择题与简答题高度聚焦于「Baddeley 工作记忆四成分」「选择性注意过滤模型」「编码特异性与提取效应」「系统 1 vs 系统 2 启发式偏差」。背清人名 + 经典实验范式即可轻松拿高分。',
      topics: [
        {
          id: 'cp1',
          title: 'Baddeley 工作记忆模型 (Working Memory)',
          tier: 'must',
          weight: '必考 · 约 30% 分值',
          summary:
            '取代了传统的单一短时记忆盒子，拆为中央执行系统（CEO）+ 语音回路（默念声音）+ 视空画板（脑内画面）+ 情景缓冲器（整合进长时记忆）。',
          formula: 'Central Executive → Phonological Loop + Visuospatial Sketchpad + Episodic Buffer',
          examTip: '常考双任务实验：一边默念“the the the”（发音抑制）会破坏语音回路，但不影响视空画板画路线图。',
        },
        {
          id: 'cp2',
          title: '注意过滤模型：早期选择 vs 衰减理论',
          tier: 'must',
          weight: '必考 · 约 25% 分值',
          summary:
            'Broadbent 认为未注意通道被完全阻断；Treisman 衰减理论认为只是“调低了音量”，因此高阈值/熟悉词（如**鸡尾酒会效应**里别人喊你名字）仍能突破进入意识。',
          formula: 'Broadbent (全阻断) vs Treisman (调小音量/衰减) vs Late Selection (语义后筛选)',
          examTip: '看到「鸡尾酒会效应 (Cocktail Party Effect)」或双耳分听 (Dichotic Listening) 立刻联想 Treisman！',
        },
        {
          id: 'cp3',
          title: '启发式与认知偏差 (Heuristics & Biases)',
          tier: 'high',
          weight: '高频案例题 · 约 25% 分值',
          summary:
            'Kahneman & Tversky 提出：人类做判断常依赖心理捷径——**可得性启发**（越容易想起越觉得常见）与**代表性启发**（越像刻板印象越觉得概率高，如 Linda 问题）。',
          formula: 'Availability (易回想) vs Representativeness (像不像原型 → 忽略基础比率 Base-rate)',
          examTip: '新闻天天报空难让你觉得坐飞机比开车危险 → 可得性启发；猜文静戴眼镜的人是图书管理员而不是农民 → 代表性启发。',
        },
        {
          id: 'cp4',
          title: '测试效应与编码特异性 (Testing Effect)',
          tier: 'high',
          weight: '高频 · 约 20% 分值',
          summary:
            '反复被动重读笔记效果极差；主动提取（自测刷题/闪卡）能显著强化记忆痕迹。编码与提取环境越一致，回忆成绩越好（潜水员陆地/水下实验）。',
          formula: 'Active Retrieval (自测) >> Passive Rereading (死读)',
          examTip: '简答题结合自身复习方法论述时，直接搬出 Roediger & Karpicke 的测试效应研究拿满分！',
        },
      ],
      formulas: [
        {
          name: '经典人物速配表',
          expr: 'Baddeley → 工作记忆 | Treisman → 衰减模型 | Kahneman → 双系统与启发式 | Miller → $7 \\pm 2$ 组块',
          note: '选择题看到名字秒选对应理论，几乎不丢分。',
        },
        {
          name: '记忆遗忘干扰区分',
          expr: '前摄抑制 (Proactive)：**旧**知识干扰**新**知识 | 倒摄抑制 (Retroactive)：**新**知识覆盖**旧**知识',
          note: '口诀：“前”是以前学的干扰现在，“倒”是后来学的倒打一耙。',
        },
      ],
      pitfalls: [
        {
          concept: '前摄抑制 vs 倒摄抑制',
          trap: '记反哪一个是新干扰旧',
          fix: '看第一个字指向“谁是凶手”：前摄 = 前面学的搞破坏；倒摄 = 后面学的倒过来搞破坏。',
        },
        {
          concept: '可得性 vs 代表性启发',
          trap: '案例题分不清用哪个',
          fix: '问自己：是因为“脑海里立刻浮现生动新闻/画面”（可得性），还是因为“符合刻板印象/外貌特征”（代表性）？',
        },
      ],
      sprintPlan: [
        {
          id: 'csp1',
          title: '第 1 关：背熟工作记忆 4 大组件与双任务范式（20 分钟）',
          desc: '能用大白话讲清语音回路、视空画板、中央执行系统如何分工。',
          durationMin: 20,
          priority: 'must',
        },
        {
          id: 'csp2',
          title: '第 2 关：对比 3 大注意模型与 2 大启发式偏差（25 分钟）',
          desc: '结合鸡尾酒会效应与 Linda 银行职员案例做区分记忆。',
          durationMin: 25,
          priority: 'must',
        },
        {
          id: 'csp3',
          title: '第 3 关：自测模拟题 + 闪卡速刷（20 分钟）',
          desc: '利用测试效应直接刷题，错题重点回看。',
          durationMin: 20,
          priority: 'high',
        },
      ],
      quizzes: [
        {
          id: 'cq1',
          type: 'single',
          topic: '启发式偏差',
          stem: '小明看了几条鲨鱼袭击新闻后，认为去海边被鲨鱼咬死的概率比开车出车祸还高。这种判断偏差最符合以下哪种机制？',
          options: [
            '代表性启发 (Representativeness Heuristic)',
            '可得性启发 (Availability Heuristic)',
            '锚定效应 (Anchoring Effect)',
            '确认偏误 (Confirmation Bias)',
          ],
          answerIndex: 1,
          explanation:
            '说人话：新闻画面太震撼、太容易从脑子里蹦出来（可提取性高），大脑就误以为它发生频率很高——这就是典型的**可得性启发 (Availability Heuristic)**。',
        },
        {
          id: 'cq2',
          type: 'single',
          topic: '记忆干扰',
          stem: '你换了新手机号后，过了一周不仅记住了新号码，反而彻底忘了用了五年的旧手机号。这属于：',
          options: [
            '前摄抑制 (Proactive Interference)',
            '倒摄抑制 (Retroactive Interference)',
            '系列位置效应 (Serial Position Effect)',
            '顺行性遗忘 (Anterograde Amnesia)',
          ],
          answerIndex: 1,
          explanation:
            '口诀秒杀：“新”学的新号码倒过来把“旧”号码盖掉了 → **倒摄抑制 (Retroactive Interference)**。',
        },
        {
          id: 'cq3',
          type: 'single',
          topic: '工作记忆',
          stem: '在 Baddeley 工作记忆模型中，一边背电话号码一边大声重复说“啦啦啦”，成绩会大幅下降。这主要干扰了哪个子系统？',
          options: [
            '视空画板 (Visuospatial Sketchpad)',
            '语音回路 (Phonological Loop)',
            '长时程序记忆 (Procedural Memory)',
            '感觉登记器 (Sensory Register)',
          ],
          answerIndex: 1,
          explanation:
            '大声重复无关音节叫“发音抑制 (Articulatory Suppression)”，它会直接霸占你用来在脑内默念数字的**语音回路 (Phonological Loop)**。',
        },
      ],
      flashcards: [
        {
          id: 'cfc1',
          front: 'Baddeley 工作记忆模型的 4 个组成部分是？',
          back: '1. 中央执行系统 (Central Executive)\n2. 语音回路 (Phonological Loop)\n3. 视空画板 (Visuospatial Sketchpad)\n4. 情景缓冲器 (Episodic Buffer)',
          tag: '必考简答',
        },
        {
          id: 'cfc2',
          front: 'Treisman 衰减理论如何解释“鸡尾酒会效应”？',
          back: '未注意通道的信息并没有被彻底掐断，只是信号强度被**衰减（调小音量）**；像自己名字这种激活阈值极低的词，即便音量很小依然能被识别进入意识。',
          tag: '高频机制',
        },
        {
          id: 'cfc3',
          front: '什么是合取谬误 (Conjunction Fallacy / Linda 问题)？',
          back: '人们受**代表性启发**影响，错误地认为「A 且 B 同时发生（银行职员+女权主义者）」的概率高于单独「A 发生（银行职员）」的概率，违背基本概率公理 $P(A \\cap B) \\le P(A)$。',
          tag: '高频案例',
        },
      ],
      progress: {
        completedSprints: [],
        wrongQuizIds: [],
        answeredQuizMap: {},
        flashcardRatings: {},
        maxCombo: 0,
        pomodoroMinutes: 0,
      },
    },
  ];
}
