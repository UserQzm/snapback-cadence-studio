const EXTRA_MATERIALS_EXAMS = [
  {
    id: 'mat-ielts-5', track: 'ielts', level: 'IELTS Part 4 · 神经科学',
    title: 'Neuroplasticity · How Deliberate Practice Reshapes the Brain',
    subtitle: '雅思学术讲座：刻意练习如何通过髓鞘化重塑神经通路',
    strategy: '捕捉因果链与学术高频词（myelin, cognitive load, consolidation, plateau）。',
    question: 'Why does slow, attentive practice outperform mindless repetition?',
    options: ['Because it burns fewer calories', 'Because focused error-correction triggers precise myelin wrapping along target neural circuits', 'Because it requires no sleep'],
    answerIdx: 1,
    sentences: [
      { en: 'For decades, neuroscientists assumed adult brain structure remained largely fixed after early adolescence.', zh: '几十年来，神经科学家一直以为成年人的大脑结构在青春期早期后就基本定型了。', phonetic: 'largely fixed | early adolescence', blanks: ['assumed', 'adolescence'], phrases: [{ text: 'remained largely fixed', phonetic: '/rɪˈmeɪnd ˈlɑːdʒli fɪkst/', meaning: '基本保持固定不变', tip: '雅思学术讲座经典引入句' }] },
      { en: 'Modern imaging now confirms that sustained, attentive training physically thickens myelin around active neural pathways.', zh: '现代脑成像现已证实，持续且高度专注的训练会在活跃神经通路外物理增厚髓鞘。', phonetic: 'sustained, attentive training | neural pathways', blanks: ['sustained', 'pathways'], phrases: [{ text: 'sustained, attentive training', phonetic: '/səˈsteɪnd əˈtentɪv ˈtreɪnɪŋ/', meaning: '持续且高度专注的训练', tip: 'Band 8 精准双形容词修饰' }] },
      { en: 'Crucially, mindless repetition fails to trigger this adaptation because attention acts as the biochemical switch.', zh: '关键在于，漫不经心的机械重复无法触发这种适应，因为注意力本身就是生化开关。', phonetic: 'mindless repetition | biochemical switch', blanks: ['repetition', 'switch'], phrases: [{ text: 'acts as the biochemical switch', phonetic: '/ækts æz ðə ˌbaɪəʊˈkemɪkəl swɪtʃ/', meaning: '充当生化开关', tip: '科普演讲精彩隐喻' }] },
      { en: 'Equally surprising is the role of deep sleep, during which the brain replays motor sequences at compressed speed.', zh: '同样令人惊讶的是深度睡眠的作用，大脑会在睡眠中以压缩倍速重放运动序列。', phonetic: 'motor sequences | compressed speed', blanks: ['sequences', 'compressed'], phrases: [{ text: 'replays motor sequences', phonetic: '/rɪˈpleɪz ˈməʊtə ˈsiːkwənsɪz/', meaning: '重放肌肉运动序列', tip: '认知科学高频搭配' }] },
      { en: 'In short, pushing past a skill plateau relies less on sheer hours and more on structured feedback loops.', zh: '简言之，突破技能瓶颈靠的不是盲目堆时长，而是结构化的反馈闭环。', phonetic: 'skill plateau | sheer hours', blanks: ['plateau', 'loops'], phrases: [{ text: 'pushing past a skill plateau', phonetic: '/ˈpʊʃɪŋ pɑːst ə skɪl ˈplætəʊ/', meaning: '突破技能平台期/瓶颈', tip: '雅思口语写作通用王牌词组' }] }
    ]
  },
  {
    id: 'mat-ielts-6', track: 'ielts', level: 'IELTS Part 4 · 建筑声学',
    title: 'Concert Hall Acoustics · Why Shoebox Halls Still Reign Supreme',
    subtitle: '雅思建筑讲座：鞋盒式音乐厅为何拥有无可替代的侧向反射声',
    strategy: '抓取空间与物理描述词（lateral reflection, reverberation time, envelopment, diffusion）。',
    question: 'What acoustic advantage do classic rectangular "shoebox" halls offer listeners?',
    options: ['They seat ten thousand people cheaply', 'Narrow side walls deliver early lateral reflections that create rich sonic envelopment', 'They absorb all bass frequencies'],
    answerIdx: 1,
    sentences: [
      { en: 'Despite a century of computer modeling, Vienna’s Musikverein and Amsterdam’s Concertgebouw remain acoustic benchmarks.', zh: '尽管计算机建模已发展了一个世纪，维也纳金色大厅与阿姆斯特丹音乐厅仍是声学标杆。', phonetic: 'acoustic benchmarks', blanks: ['benchmarks', 'modeling'], phrases: [{ text: 'remain acoustic benchmarks', phonetic: '/rɪˈmeɪn əˈkuːstɪk ˈbentʃmɑːks/', meaning: '依然是声学领域的标杆', tip: 'Part 4 对比开场高分句' }] },
      { en: 'Their secret lies partly in narrow side walls, which bounce early lateral reflections directly to both ears.', zh: '它们的奥秘部分在于较窄的侧墙，能将早期侧向反射声直接送达听众双耳。', phonetic: 'early lateral reflections', blanks: ['lateral', 'reflections'], phrases: [{ text: 'early lateral reflections', phonetic: '/ˈɜːli ˈlætərəl rɪˈflekʃənz/', meaning: '早期侧向反射声', tip: '建筑声学核心概念' }] },
      { en: 'This subtle time delay between ears produces what acousticians call listener envelopment—feeling surrounded by sound.', zh: '双耳间这丝微妙的时间差会产生声学家所说的“包裹感”——仿佛置身声音之中。', phonetic: 'subtle time delay | listener envelopment', blanks: ['subtle', 'envelopment'], phrases: [{ text: 'produces listener envelopment', phonetic: '/prəˈdjuːsɪz ˈlɪsənər ɪnˈveləpmənt/', meaning: '营造听众被声音包裹的沉浸感', tip: '高级说明文句型' }] },
      { en: 'Ornate plaster statues and gilded balconies aren’t mere decoration; they scatter high frequencies evenly across the room.', zh: '华丽的石膏雕像和镀金包厢绝非纯装饰，它们能把高频声波均匀散射到厅内各处。', phonetic: 'aren’t mere decoration | scatter high frequencies', blanks: ['ornate', 'scatter'], phrases: [{ text: 'aren’t mere decoration', phonetic: '/ɑːnt mɪə ˌdekəˈreɪʃən/', meaning: '绝不仅仅只是装饰', tip: '驳斥表象引出功能的高级句型' }] },
      { en: 'Modern designers now recreate these diffusing surfaces digitally while maintaining clear sightlines for larger audiences.', zh: '现代设计师如今通过数字化手段复现这种扩散表面，同时为更多听众保证开阔视野。', phonetic: 'diffusing surfaces | clear sightlines', blanks: ['diffusing', 'sightlines'], phrases: [{ text: 'maintaining clear sightlines', phonetic: '/meɪnˈteɪnɪŋ klɪə ˈsaɪtlaɪnz/', meaning: '保持清晰无遮挡的视线', tip: '建筑设计类高频词' }] }
    ]
  },
  {
    id: 'mat-ielts-7', track: 'ielts', level: 'IELTS Part 3 · 学术讨论',
    title: 'Research Tutorial · Designing an Unbiased User Survey',
    subtitle: '雅思师生讨论：社会学问卷中的引导性提问与抽样偏差',
    strategy: '辨听导师与学生的观点修正（leading question, sample bias, pilot test, corroborate）。',
    question: 'What flaw did the tutor spot in the student’s draft questionnaire?',
    options: ['It had too few pages', 'Several items used emotionally loaded wording that nudged respondents toward agreement', 'It was written in Latin'],
    answerIdx: 1,
    sentences: [
      { en: 'I’ve looked over your draft survey, and your core research question is genuinely timely and well-scoped.', zh: '我看过你的问卷初稿了，核心研究问题确实紧贴时事、范围界定也很清晰。', phonetic: 'genuinely timely | well-scoped', blanks: ['timely', 'scoped'], phrases: [{ text: 'timely and well-scoped', phonetic: '/ˈtaɪmli ænd wel skəʊpt/', meaning: '紧扣时事且范围得当', tip: '学术反馈高频褒义搭配' }] },
      { en: 'My main concern is that questions four and seven use loaded phrasing that nudges people to agree.', zh: '我主要担心第 4 题和第 7 题用了带倾向性的措辞，会暗中引导受访者表示赞同。', phonetic: 'loaded phrasing | nudges people to agree', blanks: ['loaded', 'nudges'], phrases: [{ text: 'loaded phrasing', phonetic: '/ˈləʊdɪd ˈfreɪzɪŋ/', meaning: '带有预设倾向/情绪诱导的措辞', tip: 'IELTS Part 3 高频考点' }] },
      { en: 'If we neutralize the adjectives and offer a balanced five-point scale, the findings will carry far more credibility.', zh: '如果我们把形容词中性化并提供对称的五点量表，结论的可信度会高得多。', phonetic: 'neutralize the adjectives | carry far more credibility', blanks: ['neutralize', 'credibility'], phrases: [{ text: 'carry far more credibility', phonetic: '/ˈkæri fɑː mɔː ˌkredəˈbɪləti/', meaning: '具备高得多的可信度', tip: '完美替代 be more believable' }] },
      { en: 'Also, recruiting participants solely through one campus club could skew the sample toward younger commuters.', zh: '此外，只通过一个校园社团招募受访者可能会让样本向年轻通勤群体倾斜。', phonetic: 'skew the sample | younger commuters', blanks: ['solely', 'skew'], phrases: [{ text: 'skew the sample toward', phonetic: '/skjuː ðə ˈsɑːmpəl təˈwɔːd/', meaning: '导致样本偏向……', tip: '研究方法论必背动词 skew' }] },
      { en: 'Run a quick pilot with ten volunteers first—you’ll spot ambiguous instructions within minutes.', zh: '先找十名志愿者做一次小规模预测试——几分钟内你就能发现表述模糊的指令。', phonetic: 'run a quick pilot | ambiguous instructions', blanks: ['pilot', 'ambiguous'], phrases: [{ text: 'run a quick pilot', phonetic: '/rʌn ə kwɪk ˈpaɪlət/', meaning: '做一次快速预测试/试运行', tip: '学术与职场高频动词短语' }] }
    ]
  },
  {
    id: 'mat-ielts-8', track: 'ielts', level: 'IELTS Part 4 · 环境生态',
    title: 'Urban Rewilding · Turning Concrete Corridors into Pollinator Highways',
    subtitle: '雅思生态讲座：城市野化如何利用本土野花走廊恢复生物多样性',
    strategy: '辨识生态环保核心词（biodiversity, monoculture, native perennials, runoff）。',
    question: 'Why are manicured ornamental lawns less effective for urban biodiversity?',
    options: ['Because grass grows too tall', 'Because uniform turf lacks diverse nectar sources and demands heavy watering and mowing', 'Because birds dislike green'],
    answerIdx: 1,
    sentences: [
      { en: 'Traditional municipal parks prioritized manicured turf—neat to look at, yet ecologically closer to a green desert.', zh: '传统市政公园偏爱修剪整齐的草坪——看着整洁，但在生态上几乎等于绿色荒漠。', phonetic: 'manicured turf | green desert', blanks: ['manicured', 'ecologically'], phrases: [{ text: 'ecologically closer to a green desert', phonetic: '/ˌiːkəˈlɒdʒɪkəli ˈkləʊsə tuː ə ɡriːn ˈdezət/', meaning: '在生态上近乎一片绿色荒漠', tip: '雅思环境类高分对比表达' }] },
      { en: 'By replacing strips of mown grass with native perennials, cities can stitch fragmented habitats back into pollinator highways.', zh: '用本土多年生野花替换条状草坪，城市可以把碎片化栖息地重新缝合成授粉通道。', phonetic: 'native perennials | fragmented habitats', blanks: ['perennials', 'fragmented'], phrases: [{ text: 'stitch fragmented habitats back', phonetic: '/stɪtʃ fræɡˈmentɪd ˈhæbɪtæts bæk/', meaning: '把支离破碎的栖息地重新缝合连通', tip: '极富表现力的动词 stitch' }] },
      { en: 'Deeper root systems also act like underground sponges, absorbing storm runoff and easing pressure on aging drains.', zh: '更深的根系还能像地下海绵一样吸收暴雨径流，缓解老旧排水管网的压力。', phonetic: 'underground sponges | storm runoff', blanks: ['sponges', 'runoff'], phrases: [{ text: 'easing pressure on aging drains', phonetic: '/ˈiːzɪŋ ˈpreʃər ɒn ˈeɪdʒɪŋ dreɪnz/', meaning: '缓解老旧排水系统的负荷', tip: '城市基建与环保双料短语' }] },
      { en: 'Public buy-in improves dramatically when councils place small signs explaining that unmown edges are intentional.', zh: '当市政部门竖起小牌子说明未修剪的边缘是有意为之的生态设计时，公众支持度会大幅提升。', phonetic: 'Public buy-in | intentional', blanks: ['buy-in', 'intentional'], phrases: [{ text: 'public buy-in improves dramatically', phonetic: '/ˈpʌblɪk baɪ ɪn ɪmˈpruːvz drəˈmætɪkli/', meaning: '公众认同与支持度显著提升', tip: 'Band 8 政策类地道名词 buy-in' }] },
      { en: 'Maintenance costs often drop by thirty percent within two seasons, proving ecological stewardship can be fiscally prudent.', zh: '养护成本往往在两个季节内下降 30%，证明生态管护同样符合财政审慎原则。', phonetic: 'ecological stewardship | fiscally prudent', blanks: ['stewardship', 'prudent'], phrases: [{ text: 'fiscally prudent', phonetic: '/ˈfɪskəli ˈpruːdənt/', meaning: '财政上审慎划算的', tip: '大作文经济环保平衡必杀词' }] }
    ]
  },
  {
    id: 'mat-ielts-9', track: 'ielts', level: 'IELTS Part 4 · 行为经济学',
    title: 'Choice Overload · Why Fewer Options Often Boost Satisfaction',
    subtitle: '雅思心理学讲座：选择过载悖论与决策疲劳的应对策略',
    strategy: '关注实验对比与心理名词（jam study, decision fatigue, regret, default）。',
    question: 'What did the famous supermarket jam experiment demonstrate?',
    options: ['Shoppers always buy the most expensive jar', 'Customers facing 24 flavors were far less likely to purchase than those shown only 6', 'Jam sells better online'],
    answerIdx: 1,
    sentences: [
      { en: 'Conventional economics assumes that expanding consumer choice automatically increases well-being and sales.', zh: '传统经济学假定扩大消费者选择面会自动提升幸福感与销量。', phonetic: 'expanding consumer choice | well-being', blanks: ['conventional', 'automatically'], phrases: [{ text: 'conventional economics assumes', phonetic: '/kənˈvenʃənəl ˌiːkəˈnɒmɪks əˈsjuːmz/', meaning: '传统经济学假定', tip: '社科类“破旧立新”经典开头' }] },
      { en: 'Yet in a landmark retail study, shoppers offered twenty-four jam varieties stopped to look more often but bought far less.', zh: '然而在一项里程碑式零售实验中，面对 24 种果酱的顾客虽更常驻足，真正下单的却少得多。', phonetic: 'landmark retail study | bought far less', blanks: ['landmark', 'varieties'], phrases: [{ text: 'a landmark retail study', phonetic: '/ə ˈlændmɑːk ˈriːteɪl ˈstʌdi/', meaning: '一项里程碑式的零售实验', tip: '引述研究的高级定语 landmark' }] },
      { en: 'When options multiply beyond working memory, evaluating trade-offs triggers mental fatigue and fear of buyer’s remorse.', zh: '当选项超出工作记忆容量时，权衡利弊会诱发决策疲劳和对买后后悔的担忧。', phonetic: 'evaluating trade-offs | buyer’s remorse', blanks: ['trade-offs', 'remorse'], phrases: [{ text: 'evaluating trade-offs', phonetic: '/ɪˈvæljueɪtɪŋ ˈtreɪd ɒfs/', meaning: '权衡各种利弊取舍', tip: '雅思高频高分动宾搭配' }] },
      { en: 'Even after choosing, people with dozens of alternatives report lower satisfaction because they keep imagining the paths not taken.', zh: '即便做出了选择，选项过多的人满意度也更低，因为他们总在幻想未选的那些可能。', phonetic: 'paths not taken | lower satisfaction', blanks: ['alternatives', 'satisfaction'], phrases: [{ text: 'imagining the paths not taken', phonetic: '/ɪˈmædʒɪnɪŋ ðə pɑːðz nɒt ˈteɪkən/', meaning: '不断幻想未曾选择的替代方案', tip: '优雅地道表达机会成本心理' }] },
      { en: 'Thoughtful curation—narrowing choices down to three or four clear tiers—turns anxiety back into confident action.', zh: '用心的精选策展——把选项收束到三四个清晰层级——能将焦虑重新转化为笃定行动。', phonetic: 'thoughtful curation | confident action', blanks: ['curation', 'tiers'], phrases: [{ text: 'thoughtful curation', phonetic: '/ˈθɔːtfəl kjʊəˈreɪʃən/', meaning: '有品位且克制的精选策展', tip: '设计/商业/文化多场景通用词' }] }
    ]
  },
  {
    id: 'mat-ielts-10', track: 'ielts', level: 'IELTS Part 4 · 历史与材料',
    title: 'Roman Concrete · Why Two-Thousand-Year-Old Seawalls Heal Themselves',
    subtitle: '雅思工程史讲座：古罗马海港混凝土为何历经两千年不崩反坚',
    strategy: '抓取科技材料术语（volcanic ash, lime clasts, self-healing, durability）。',
    question: 'How do tiny white lime fragments strengthen ancient Roman concrete over time?',
    options: ['They repel all ocean water completely', 'When micro-cracks let water enter, the lime dissolves and recrystallizes to seal the gap', 'They melt in summer sunlight'],
    answerIdx: 1,
    sentences: [
      { en: 'Modern Portland cement structures often begin deteriorating after fifty years of relentless saltwater exposure.', zh: '现代波特兰水泥建筑在海水持续冲刷五十年后往往就开始风化劣化。', phonetic: 'begin deteriorating | relentless saltwater', blanks: ['deteriorating', 'relentless'], phrases: [{ text: 'relentless saltwater exposure', phonetic: '/rɪˈlentləs ˈsɔːltwɔːtər ɪkˈspəʊʒə/', meaning: '经年累月的海水无情侵蚀', tip: '科技说明文强力定语 relentless' }] },
      { en: 'By contrast, Roman piers built two millennia ago have not merely survived—they have actually grown stronger in the surf.', zh: '相比之下，两千年前修建的罗马码头不仅安然无恙，在海浪拍打中反而越来越坚固。', phonetic: 'two millennia ago | grown stronger', blanks: ['millennia', 'survived'], phrases: [{ text: 'not merely survived', phonetic: '/nɒt ˈmɪəli səˈvaɪvd/', meaning: '绝不仅仅只是幸存下来', tip: '强力递进转折结构' }] },
      { en: 'For years, tiny white lime clasts inside the mortar were dismissed as sloppy mixing by ancient builders.', zh: '多年来，灰浆里微小的白色石灰颗粒一直被误以为是古代工匠搅拌马虎留下的。', phonetic: 'dismissed as sloppy mixing', blanks: ['dismissed', 'sloppy'], phrases: [{ text: 'were dismissed as sloppy mixing', phonetic: '/wɜː dɪsˈmɪst æz ˈslɒpi ˈmɪksɪŋ/', meaning: '被轻率地归咎于搅拌粗糙', tip: '科学史“平反”经典句式' }] },
      { en: 'Lab analysis revealed that hot-mixing left reactive calcium pockets that dissolve when water enters a hairline crack and seal it shut.', zh: '实验室分析揭示，热搅拌留下的活性钙囊在水分渗入细微裂纹时会溶解并重新结晶，把裂缝自动封死。', phonetic: 'hairline crack | seal it shut', blanks: ['reactive', 'crack'], phrases: [{ text: 'seal a hairline crack shut', phonetic: '/siːl ə ˈheəlaɪn kræk ʃʌt/', meaning: '将发丝般的微裂纹自动封合', tip: '精准科普动作表达' }] },
      { en: 'Adapting this self-healing recipe could slash the massive carbon footprint of today’s global construction industry.', zh: '借鉴这种自修复配方，有望大幅削减当今全球建筑业庞大的碳足迹。', phonetic: 'slash the massive carbon footprint', blanks: ['slash', 'footprint'], phrases: [{ text: 'slash the massive carbon footprint', phonetic: '/slæʃ ðə ˈmæsɪv ˈkɑːbən ˈfʊtprɪnt/', meaning: '大幅削减庞大的碳足迹', tip: '雅思环保高分动词 slash' }] }
    ]
  },
  {
    id: 'mat-cet6-5', track: 'cet6', level: 'CET-6 · 科技与专注力',
    title: 'Attention Economy · Reclaiming Deep Reading in an Algorithmic Era',
    subtitle: '六级深度听力：碎片化信息流如何重塑深度阅读与长时思考能力',
    strategy: '六级常考观点转折与抽象名词（skimming, cognitive stamina, curated, deliberate）。',
    question: 'What habit does the passage recommend for rebuilding deep reading stamina?',
    options: ['Reading only headlines faster', 'Setting aside thirty phone-free minutes daily with long-form print or distraction-free text', 'Giving up all digital devices permanently'],
    answerIdx: 1,
    sentences: [
      { en: 'Constant notifications have trained our brains to skim surfaces rather than sink into sustained arguments.', zh: '源源不断的弹窗通知把我们的大脑训练成了只习惯浅层浏览，而不愿沉入持续论证。', phonetic: 'skim surfaces | sustained arguments', blanks: ['skim', 'sustained'], phrases: [{ text: 'skim surfaces rather than sink into', phonetic: '/skɪm ˈsɜːfɪsɪz ˈrɑːðə ðæn sɪŋk ˈɪntuː/', meaning: '浮光掠影地扫读而非沉潜深入', tip: '六级写作绝佳对比短语' }] },
      { en: 'Researchers note that frequent task-switching leaves an attention residue that lingers long after we lock our phones.', zh: '研究者指出，频繁切换任务会留下“注意力残留”，即便锁屏后仍久久不散。', phonetic: 'attention residue | lingers long after', blanks: ['residue', 'lingers'], phrases: [{ text: 'attention residue that lingers', phonetic: '/əˈtenʃən ˈrezɪdjuː ðæt ˈlɪŋɡəz/', meaning: '久久不散的注意力残留', tip: '心理学与六级高频热词' }] },
      { en: 'Just like physical endurance, deep reading is a trainable muscle that weakens quietly when neglected.', zh: '就像体能耐力一样，深度阅读是一块可训练的肌肉，一旦疏于锻炼就会悄然退化。', phonetic: 'trainable muscle | weakens quietly', blanks: ['endurance', 'neglected'], phrases: [{ text: 'weakens quietly when neglected', phonetic: '/ˈwiːkənz ˈkwaɪətli wen nɪˈɡlektɪd/', meaning: '疏于维护时悄然衰退', tip: '自然优雅的拟物化修辞' }] },
      { en: 'Carving out thirty phone-free minutes each evening with a single long-form essay restores cognitive stamina surprisingly fast.', zh: '每晚腾出 30 分钟远离手机专心读一篇长文，恢复认知耐力的速度会快得惊人。', phonetic: 'carving out thirty minutes | cognitive stamina', blanks: ['carving', 'stamina'], phrases: [{ text: 'carving out phone-free minutes', phonetic: '/ˈkɑːvɪŋ aʊt fəʊn friː ˈmɪnɪts/', meaning: '专门辟出无手机打扰的时间段', tip: '高频地道动名词短语' }] },
      { en: 'Ultimately, protecting your focus is not nostalgia for the past—it is a prerequisite for original thinking.', zh: '归根结底，守护专注力并非怀旧，而是产生原创思考的前提条件。', phonetic: 'not nostalgia | prerequisite for original thinking', blanks: ['nostalgia', 'prerequisite'], phrases: [{ text: 'a prerequisite for original thinking', phonetic: '/ə ˌpriːˈrekwɪzɪt fɔːr əˈrɪdʒənəl ˈθɪŋkɪŋ/', meaning: '原创性思考的先决条件', tip: '六级议论文压轴升华句' }] }
    ]
  },
  {
    id: 'mat-cet6-6', track: 'cet6', level: 'CET-6 · 文化与博物馆',
    title: 'Digital Heritage · Bringing Fragile Artifacts to Global Classrooms',
    subtitle: '六级文化科技听力：高精度三维扫描如何兼顾文物保护与公众开放',
    strategy: '抓取技术赋能文化词汇（photogrammetry, preservation, democratization, tactile）。',
    question: 'How does 3D digital archiving help both scholars and fragile cultural relics?',
    options: ['It replaces all physical museums', 'It lets researchers examine microscopic details remotely while shielding originals from light and handling', 'It makes artifacts heavier'],
    answerIdx: 1,
    sentences: [
      { en: 'For centuries, curators faced a stubborn dilemma: displaying fragile manuscripts risked accelerating their decay.', zh: '几个世纪以来，策展人一直面临棘手的两难：展出脆弱古籍会加速其老化损毁。', phonetic: 'stubborn dilemma | accelerating their decay', blanks: ['dilemma', 'decay'], phrases: [{ text: 'faced a stubborn dilemma', phonetic: '/feɪst ə ˈstʌbən daɪˈlemə/', meaning: '面临顽固的两难困境', tip: '六级高频开篇短语' }] },
      { en: 'High-resolution photogrammetry now captures every brushstroke and chisel mark down to a fraction of a millimeter.', zh: '高精度摄影测量技术如今能以毫米级精度还原每一道笔触与凿痕。', phonetic: 'brushstroke and chisel mark | fraction of a millimeter', blanks: ['resolution', 'fraction'], phrases: [{ text: 'down to a fraction of a millimeter', phonetic: '/daʊn tuː ə ˈfrækʃən əv ə ˈmɪlɪmiːtə/', meaning: '精确到零点几毫米', tip: '描述精度的王牌短语' }] },
      { en: 'Scholars across continents can inspect faded inscriptions side by side without ever transporting priceless originals.', zh: '身处不同大洲的学者可以并排比对褪色铭文，完全无需长途运输无价原件。', phonetic: 'faded inscriptions | priceless originals', blanks: ['inscriptions', 'priceless'], phrases: [{ text: 'inspect faded inscriptions side by side', phonetic: '/ɪnˈspekt ˈfeɪdɪd ɪnˈskrɪpʃənz saɪd baɪ saɪd/', meaning: '并排细致比对褪色铭文', tip: '学术合作场景高频句' }] },
      { en: 'Meanwhile, rural classrooms gain interactive access to collections once confined to a handful of capital cities.', zh: '与此同时，偏远地区的课堂也能互动访问曾仅限于少数首都城市的珍藏。', phonetic: 'interactive access | handful of capital cities', blanks: ['confined', 'handful'], phrases: [{ text: 'once confined to a handful of cities', phonetic: '/wʌns kənˈfaɪnd tuː ə ˈhændfʊl əv ˈsɪtiz/', meaning: '曾仅局限于寥寥数座城市', tip: '表达教育公平的高分短语' }] },
      { en: 'Far from replacing real visits, open digital archives often spark the curiosity that brings new visitors through museum doors.', zh: '开放数字档案非但不会取代线下参观，反而常点燃好奇心，吸引新观众走进博物馆。', phonetic: 'far from replacing | spark the curiosity', blanks: ['archives', 'spark'], phrases: [{ text: 'far from replacing real visits', phonetic: '/fɑː frəm rɪˈpleɪsɪŋ rɪəl ˈvɪzɪts/', meaning: '非但不会取代真实到访', tip: '六级/雅思通用驳论句式' }] }
    ]
  },
  {
    id: 'mat-cet6-7', track: 'cet6', level: 'CET-6 · 职场与协作',
    title: 'Asynchronous Work · Cutting Meeting Fatigue Without Losing Alignment',
    subtitle: '六级商务听力：异步文档沟通如何减少无效会议并提升团队产出',
    strategy: '重点辨听职场效率短语（alignment, status update, concise memo, deep work）。',
    question: 'What type of meetings does the speaker believe should still happen live?',
    options: ['Routine status updates', 'Complex creative debates and sensitive personal feedback', 'Reading spreadsheets aloud'],
    answerIdx: 1,
    sentences: [
      { en: 'Many professionals spend half their week hopping between status meetings that could easily be summarized in five bullet points.', zh: '许多职场人每周花一半时间在各种进度会之间奔波，而这些内容其实五条要点就能说清。', phonetic: 'hopping between status meetings | bullet points', blanks: ['hopping', 'summarized'], phrases: [{ text: 'hopping between status meetings', phonetic: '/ˈhɒpɪŋ bɪˈtwiːn ˈsteɪtəs ˈmiːtɪŋz/', meaning: '在各种进度例会间疲于奔命', tip: '鲜活地道职场表达' }] },
      { en: 'Replacing routine updates with concise written memos frees up uninterrupted blocks for high-value deep work.', zh: '用精炼的书面备忘录替代例行汇报，能腾出不被打断的整块时间做高价值深度工作。', phonetic: 'concise written memos | uninterrupted blocks', blanks: ['concise', 'uninterrupted'], phrases: [{ text: 'uninterrupted blocks for deep work', phonetic: '/ˌʌnɪntəˈrʌptɪd blɒks fɔː diːp wɜːk/', meaning: '不被打断的整块深度工作时间', tip: '效率类作文万能词组' }] },
      { en: 'Writing also clarifies muddy thinking; when an idea must stand on paper, weak assumptions surface immediately.', zh: '写作还能理清模糊思路；当想法必须落到纸面上时，站不住脚的假设会立刻暴露。', phonetic: 'clarifies muddy thinking | surface immediately', blanks: ['clarifies', 'assumptions'], phrases: [{ text: 'weak assumptions surface immediately', phonetic: '/wiːk əˈsʌmpʃənz ˈsɜːfɪs ɪˈmiːdiətli/', meaning: '薄弱的假设会立刻浮出水面', tip: '逻辑思辨高分动词 surface' }] },
      { en: 'Of course, live conversation remains indispensable for complex brainstorming and sensitive human feedback.', zh: '当然，对于复杂的头脑风暴和需要温度的人际反馈，实时对话仍然不可或缺。', phonetic: 'remains indispensable | sensitive feedback', blanks: ['indispensable', 'sensitive'], phrases: [{ text: 'remains indispensable for', phonetic: '/rɪˈmeɪnz ˌɪndɪˈspensəbəl fɔː/', meaning: '对于……仍然不可或缺', tip: '平衡论证必背句型' }] },
      { en: 'The goal isn’t zero meetings—it is reserving everyone’s live energy for discussions that truly deserve it.', zh: '目标并非零会议，而是把大家的实时精力留给真正值得当面讨论的议题。', phonetic: 'reserving live energy | truly deserve it', blanks: ['reserving', 'deserve'], phrases: [{ text: 'reserving live energy for', phonetic: '/rɪˈzɜːvɪŋ laɪv ˈenədʒi fɔː/', meaning: '把宝贵的实时精力留给……', tip: '精准收束表达' }] }
    ]
  },
  {
    id: 'mat-cet6-8', track: 'cet6', level: 'CET-6 · 城市与交通',
    title: 'Fifteen-Minute Cities · Designing Neighborhoods Around Walking',
    subtitle: '六级社会听力：“15 分钟生活圈”如何兼顾社区活力与低碳出行',
    strategy: '关注城市规划词汇（mixed-use, foot traffic, commute, social cohesion）。',
    question: 'How do mixed-use neighborhoods support small local businesses?',
    options: ['By banning all delivery vans', 'By generating steady daily foot traffic from residents living nearby', 'By offering free rent forever'],
    answerIdx: 1,
    sentences: [
      { en: 'For decades, post-war urban planning separated homes, offices, and shops into distant single-purpose zones.', zh: '几十年来，战后城市规划把住宅、办公与商业割裂成相距甚远的单一功能区。', phonetic: 'single-purpose zones', blanks: ['separated', 'zones'], phrases: [{ text: 'distant single-purpose zones', phonetic: '/ˈdɪstənt ˈsɪŋɡəl ˈpɜːpəs zəʊnz/', meaning: '相距遥远的单一功能分区', tip: '城市规划类核心术语' }] },
      { en: 'The fifteen-minute city concept reverses that habit by placing groceries, clinics, parks, and schools within a brief stroll.', zh: '“15 分钟生活圈”理念扭转了这种做法，把菜场、诊所、公园和学校都放在步行可达范围内。', phonetic: 'reverses that habit | within a brief stroll', blanks: ['reverses', 'stroll'], phrases: [{ text: 'within a brief stroll', phonetic: '/wɪˈðɪn ə briːf strəʊl/', meaning: '短短散步可达的距离内', tip: '优雅替代 within walking distance' }] },
      { en: 'When daily errands no longer require a car, streets grow quieter, air clears, and neighborhood bakeries thrive on steady foot traffic.', zh: '当日常采买不再依赖汽车，街道变得更安静，空气更清澈，社区小店也因稳定客流而兴旺。', phonetic: 'daily errands | steady foot traffic', blanks: ['errands', 'thrive'], phrases: [{ text: 'thrive on steady foot traffic', phonetic: '/θraɪv ɒn ˈstedi fʊt ˈtræfɪk/', meaning: '依托稳定的步行客流蓬勃发展', tip: '地道商业社区表达' }] },
      { en: 'Casual greetings at the corner café or library quietly weave the social cohesion that isolates suburban commuters miss.', zh: '街角咖啡馆或图书馆里的随口问候，悄然编织出孤立郊区通勤者所缺失的社区凝聚力。', phonetic: 'casual greetings | social cohesion', blanks: ['greetings', 'cohesion'], phrases: [{ text: 'weave social cohesion', phonetic: '/wiːv ˈsəʊʃəl kəʊˈhiːʒən/', meaning: '编织社会/社区凝聚力', tip: '雅思六级社会类王牌词组' }] },
      { en: 'The key challenge is keeping housing affordable so revitalized walkable districts stay welcoming to everyone.', zh: '核心挑战在于保持住房可负担性，让焕发活力的步行街区对所有人始终友好。', phonetic: 'keeping housing affordable | revitalized districts', blanks: ['affordable', 'revitalized'], phrases: [{ text: 'revitalized walkable districts', phonetic: '/ˌriːˈvaɪtəlaɪzd ˈwɔːkəbəl ˈdɪstrɪkts/', meaning: '焕发新生的宜步街区', tip: '城市更新类高分定语' }] }
    ]
  },
  {
    id: 'mat-cet6-9', track: 'cet6', level: 'CET-6 · 教育与学习',
    title: 'Active Recall · Why Testing Yourself Beats Highlighting',
    subtitle: '六级教育心理听力：主动提取练习为何比反复划重点效率高得多',
    strategy: '捕捉学习科学关键词（illusion of competence, retrieval, desirable difficulty, spaced）。',
    question: 'Why can rereading highlighted notes give students a false sense of mastery?',
    options: ['Because highlighters fade quickly', 'Because passive familiarity feels easy and masks an inability to recall facts unaided', 'Because reading takes no time'],
    answerIdx: 1,
    sentences: [
      { en: 'Highlighting a textbook in bright neon feels productive, yet cognitive studies rank it among the least effective study habits.', zh: '用亮色荧光笔在课本上划重点感觉很努力，但认知研究却将它排在最低效的学习习惯之列。', phonetic: 'feels productive | least effective', blanks: ['productive', 'effective'], phrases: [{ text: 'rank it among the least effective', phonetic: '/ræŋk ɪt əˈmʌŋ ðə liːst ɪˈfektɪv/', meaning: '将其列为最低效的方式之一', tip: '引用研究结论高分表达' }] },
      { en: 'The trap is what psychologists call the illusion of competence: recognizing a sentence on paper isn’t the same as retrieving it.', zh: '陷阱在于心理学家所说的“能力错觉”：在纸上认得一句话，绝不等于能主动提取出来。', phonetic: 'illusion of competence | retrieving it', blanks: ['illusion', 'retrieving'], phrases: [{ text: 'the illusion of competence', phonetic: '/ði ɪˈluːʒən əv ˈkɒmpɪtəns/', meaning: '熟练错觉/能力错觉', tip: '教育与练琴同样适用的金句' }] },
      { en: 'Closing the book and explaining the concept in your own words forces the brain to rebuild the neural trail.', zh: '合上书本用自己的话把概念讲出来，会迫使大脑重新铺设记忆通路。', phonetic: 'in your own words | rebuild the neural trail', blanks: ['explaining', 'trail'], phrases: [{ text: 'forces the brain to rebuild the trail', phonetic: '/ˈfɔːsɪz ðə breɪn tuː ˌriːˈbɪld ðə treɪl/', meaning: '迫使大脑重建提取通路', tip: '科普论证清晰表达' }] },
      { en: 'That mild mental struggle—known as desirable difficulty—is precisely what cements knowledge for the long term.', zh: '那种适度的烧脑阻力——被称为“良性困难”——恰恰是把知识焊牢成长期记忆的关键。', phonetic: 'desirable difficulty | cements knowledge', blanks: ['struggle', 'cements'], phrases: [{ text: 'desirable difficulty cements knowledge', phonetic: '/dɪˈzaɪərəbəl ˈdɪfɪkəlti sɪˈments ˈnɒlɪdʒ/', meaning: '良性困难将知识牢牢固化', tip: '教育学核心概念' }] },
      { en: 'Spacing brief self-quizzes across days delivers far stronger exam performance than a single marathon cram session.', zh: '把简短自测分散在几天里进行，比考前通宵突击带来的考试表现强得多。', phonetic: 'brief self-quizzes | marathon cram session', blanks: ['spacing', 'cram'], phrases: [{ text: 'a single marathon cram session', phonetic: '/ə ˈsɪŋɡəl ˈmærəθən kræm ˈseʃən/', meaning: '一次马拉松式的考前硬塞突击', tip: '极地道校园口语 cram' }] }
    ]
  },
  {
    id: 'mat-cet6-10', track: 'cet6', level: 'CET-6 · 医疗与健康',
    title: 'Circadian Rhythm · How Morning Light Anchors Sleep & Mood',
    subtitle: '六级健康科普：清晨自然光如何校准生物钟与日间精力曲线',
    strategy: '辨识生理科普词（melatonin, cortisol, internal clock, blue spectrum）。',
    question: 'What simple morning habit helps synchronize the body’s sleep-wake cycle?',
    options: ['Staying in a pitch-dark room until noon', 'Getting ten to fifteen minutes of outdoor natural daylight soon after waking', 'Drinking coffee at midnight'],
    answerIdx: 1,
    sentences: [
      { en: 'Many people blame poor sleep solely on late-night screens while overlooking what happens during the first hour after waking.', zh: '许多人把睡眠差全怪在深夜看屏幕上，却忽略了醒来后第一个小时里发生的事。', phonetic: 'solely on late-night screens | overlooking', blanks: ['solely', 'overlooking'], phrases: [{ text: 'while overlooking what happens', phonetic: '/waɪl ˌəʊvəˈlʊkɪŋ wɒt ˈhæpənz/', meaning: '却忽略了……', tip: '转折补充视角高频结构' }] },
      { en: 'Specialized photoreceptors in our eyes detect outdoor morning light and send a crisp wake-up signal to the brain’s master clock.', zh: '眼睛里特化的感光细胞捕捉清晨户外自然光，向大脑主生物钟发出清晰的开机信号。', phonetic: 'specialized photoreceptors | master clock', blanks: ['detect', 'signal'], phrases: [{ text: 'send a crisp wake-up signal', phonetic: '/send ə krɪsp weɪk ʌp ˈsɪɡnəl/', meaning: '发出干脆清晰的唤醒信号', tip: '科普说明精准动宾搭配' }] },
      { en: 'That morning anchor sets a countdown timer, triggering natural melatonin release roughly fourteen hours later.', zh: '这个清晨锚点会启动倒计时，大约 14 小时后自然触发褪黑素分泌。', phonetic: 'sets a countdown timer | melatonin release', blanks: ['anchor', 'release'], phrases: [{ text: 'sets a countdown timer', phonetic: '/sets ə ˈkaʊntdaʊn ˈtaɪmə/', meaning: '启动内部的倒计时器', tip: '生动形象的科普表达' }] },
      { en: 'Even on an overcast day, stepping onto a balcony delivers ten times more lux than typical indoor office lighting.', zh: '哪怕是在阴天，走到阳台上获得的光照强度也是普通室内办公灯的十倍以上。', phonetic: 'overcast day | indoor office lighting', blanks: ['overcast', 'typical'], phrases: [{ text: 'even on an overcast day', phonetic: '/ˈiːvən ɒn ən ˈəʊvəkɑːst deɪ/', meaning: '即便是在阴云密布的日子里', tip: '描述天气的高分形容词 overcast' }] },
      { en: 'Consistent wake times paired with morning daylight often lift afternoon alertness more reliably than an extra cup of coffee.', zh: '固定起床时间配合清晨自然光，对午后清醒度的提升往往比多喝一杯咖啡更可靠。', phonetic: 'afternoon alertness | more reliably', blanks: ['consistent', 'alertness'], phrases: [{ text: 'lift afternoon alertness', phonetic: '/lɪft ˌɑːftəˈnuːn əˈlɜːtnəs/', meaning: '提振午后的清醒度与专注力', tip: '健康生活类实用搭配' }] }
    ]
  },
  {
    id: 'mat-ielts-11', track: 'ielts', level: 'IELTS Part 4 · 语言学',
    title: 'Endangered Languages · Why Preserving Minor Tongues Protects Knowledge',
    subtitle: '雅思语言学讲座：濒危语言消失为何意味着生态与认知知识的流失',
    strategy: '重点辨听文化语言学术语（botanical, oral tradition, revitalization, worldview）。',
    question: 'What practical loss occurs when an indigenous language disappears?',
    options: ['Only a few poems are lost', 'Centuries of localized botanical, medical, and navigational knowledge encoded in its vocabulary vanish', 'Global trade stops'],
    answerIdx: 1,
    sentences: [
      { en: 'Linguists estimate that nearly half of the world’s seven thousand languages could fall silent before the century closes.', zh: '语言学家估计，全球七千种语言中近半数可能在本世纪末前悄然消逝。', phonetic: 'fall silent | before the century closes', blanks: ['estimate', 'silent'], phrases: [{ text: 'could fall silent', phonetic: '/kʊd fɔːl ˈsaɪlənt/', meaning: '可能走向沉寂消亡', tip: '极具诗意与分量的雅思高分表达' }] },
      { en: 'Each language is far more than a dictionary; it is an archive of how a community mapped local plants, weather, and tides.', zh: '每种语言都远不止是一本词典，它是一座档案库，记录着族群如何描绘当地植物、天气与潮汐。', phonetic: 'far more than a dictionary | mapped local plants', blanks: ['archive', 'tides'], phrases: [{ text: 'far more than a dictionary', phonetic: '/fɑː mɔː ðæn ə ˈdɪkʃənəri/', meaning: '远不止是一本词典', tip: '递进定义高分句式' }] },
      { en: 'When younger generations shift exclusively to global tongues, subtle medicinal plant distinctions can vanish within two decades.', zh: '当年轻一代完全转向通用语时，关于药用植物的精细区分可能在二十年内彻底失传。', phonetic: 'shift exclusively | vanish within two decades', blanks: ['exclusively', 'distinctions'], phrases: [{ text: 'shift exclusively to global tongues', phonetic: '/ʃɪft ɪkˈskluːsɪvli tuː ˈɡləʊbəl tʌŋz/', meaning: '完全转向全球通用语', tip: '精准副词 exclusively' }] },
      { en: 'Encouragingly, community radio stations and bilingual immersion nurseries are helping several threatened languages rebound.', zh: '令人鼓舞的是，社区电台和双语沉浸式幼儿园正帮助数种濒危语言重新复苏。', phonetic: 'bilingual immersion | languages rebound', blanks: ['immersion', 'rebound'], phrases: [{ text: 'helping threatened languages rebound', phonetic: '/ˈhelpɪŋ ˈθretənd ˈlæŋɡwɪdʒɪz rɪˈbaʊnd/', meaning: '助力濒危语言触底回暖复苏', tip: '强力动态动词 rebound' }] },
      { en: 'Protecting linguistic diversity ultimately preserves multiple ways of noticing and solving human challenges.', zh: '保护语言多样性，归根结底是保留了人类观察与解决难题的多元视角。', phonetic: 'linguistic diversity | multiple ways of noticing', blanks: ['diversity', 'preserves'], phrases: [{ text: 'preserving linguistic diversity', phonetic: '/prɪˈzɜːvɪŋ lɪŋˈɡwɪstɪk daɪˈvɜːsəti/', meaning: '守护语言多样性', tip: '雅思高频文化议题词组' }] }
    ]
  },
  {
    id: 'mat-ielts-12', track: 'ielts', level: 'IELTS Part 3 · 艺术与AI',
    title: 'Seminar Debate · Can Generative Tools Coexist with Human Craft?',
    subtitle: '雅思研讨会辩论：生成式工具时代，人类艺术与手工匠心的独特价值',
    strategy: '关注辩论让步与立场表达（admittedly, lived experience, intentionality, benchmark）。',
    question: 'What quality do both speakers agree remains uniquely human in art?',
    options: ['Generating ten thousand variations per second', 'Lived vulnerability and deliberate artistic accountability behind every choice', 'Printing posters cheaply'],
    answerIdx: 1,
    sentences: [
      { en: 'Admittedly, generative software can sketch decent drafts in seconds, which lowers barriers for early experimentation.', zh: '诚然，生成式软件几秒钟就能画出不错的草稿，降低了早期试错的门槛。', phonetic: 'Admittedly | lowers barriers', blanks: ['Admittedly', 'barriers'], phrases: [{ text: 'lowers barriers for experimentation', phonetic: '/ˈləʊəz ˈbæriəz fɔːr ɪkˌsperɪmenˈteɪʃən/', meaning: '降低了尝试与试错的门槛', tip: '科技辩论经典让步句' }] },
      { en: 'Yet speed alone rarely produces work that stays with us decades later; polish without lived stakes often feels oddly hollow.', zh: '但单靠速度很少能诞生几十年后仍留在心间的作品；没有真实生命体验的精致往往显得空洞。', phonetic: 'polish without lived stakes | oddly hollow', blanks: ['polish', 'hollow'], phrases: [{ text: 'polish without lived stakes feels hollow', phonetic: '/ˈpɒlɪʃ wɪˈðaʊt lɪvd steɪks fiːlz ˈhɒləʊ/', meaning: '缺乏真实生命重量的精致显得空洞', tip: 'Band 8.5 思想深度金句' }] },
      { en: 'When we hear a musician take a daring pause onstage, we are moved because a real person assumed that risk.', zh: '当我们在音乐厅听到演奏家大胆留白时，我们之所以动容，是因为一个活生生的人承担了那份风险。', phonetic: 'daring pause | assumed that risk', blanks: ['daring', 'assumed'], phrases: [{ text: 'assumed that risk', phonetic: '/əˈsjuːmd ðæt rɪsk/', meaning: '亲自承担那份风险', tip: '正式动词 assume + risk' }] },
      { en: 'Used wisely, digital tools can handle tedious logistics while freeing artists to spend more time on judgment and taste.', zh: '用得得当的话，数字工具可以接手繁琐事务，让创作者把更多时间投入到审美与判断上。', phonetic: 'tedious logistics | judgment and taste', blanks: ['tedious', 'taste'], phrases: [{ text: 'handle tedious logistics', phonetic: '/ˈhændəl ˈtiːdiəs ləˈdʒɪstɪks/', meaning: '处理繁琐的事务性工作', tip: '科技赋能类绝佳搭配' }] },
      { en: 'In the end, audiences don’t just consume output—they seek connection with a mind that genuinely cared.', zh: '最终，观众消费的从不只是成品本身，他们寻找的是与一颗真正倾注过心血的灵魂的共鸣。', phonetic: 'seek connection | genuinely cared', blanks: ['consume', 'connection'], phrases: [{ text: 'seek connection with a mind that cared', phonetic: '/siːk kəˈnekʃən wɪð ə maɪnd ðæt keəd/', meaning: '寻求与倾注心血的灵魂之间的联结', tip: '极具感染力的收尾句' }] }
    ]
  }
];

const EXTRA_PHONETICS = [
  { id: 'pd-11', cat: '辅元连读', title: '辅音+元音平滑连读', phrase: 'check it out right away', ipa: '/tʃe-kɪ-taʊt raɪ-təˈweɪ/', tip: 'check-it-out 与 right-away 连续辅元连读，中间绝不断开。' },
  { id: 'pd-12', cat: '辅元连读', title: '词尾 -ed 连元音', phrase: 'played a warm acoustic', ipa: '/pleɪ-də wɔːm‿əˈkuːstɪk/', tip: 'played 的 /d/ 直接滑入弱读的 a /ə/。' },
  { id: 'pd-13', cat: '辅元连读', title: '词尾 /z/ 连元音', phrase: 'phrases end on a whisper', ipa: '/ˈfreɪzɪ-zen-dɒn‿ə ˈwɪspə/', tip: 'phrases 尾音 /z/ 与 end、end 尾音 /d/ 与 on 连续串起。' },
  { id: 'pd-14', cat: '辅元连读', title: '介词 of 弱读连读', phrase: 'a sense of architectural clarity', ipa: '/ə sen-səv ˌɑːkɪˈtektʃərəl/', tip: 'of 弱读成极轻的 /əv/，紧贴前词尾音 /s/。' },
  { id: 'pd-15', cat: '辅元连读', title: 'R 音卷舌连读 (Linking R)', phrase: 'far away from the stage', ipa: '/fɑː-rəˈweɪ frəm ðə steɪdʒ/', tip: '英美音里 far 后的 r 遇元音 away 清晰滑出 /r/ 音。' },
  { id: 'pd-16', cat: '辅元连读', title: '动副短语连读', phrase: 'pick up the underlying pulse', ipa: '/pɪ-kʌp ði ˌʌndəˈlaɪɪŋ pʌls/', tip: 'pick up 读成 pi-kup，the 遇元音变 /ði/。' },
  { id: 'pd-17', cat: '弱读缩略', title: 'to 弱读成 /tə/', phrase: 'try to listen ahead of your hands', ipa: '/traɪ tə ˈlɪsən əˈhed əv jə hændz/', tip: 'to 绝不重读成 /tuː/，your 弱读成 /jə/。' },
  { id: 'pd-18', cat: '弱读缩略', title: 'have / has 弱读', phrase: 'you must have felt the resonance', ipa: '/juː ˈmʌstəv felt ðə ˈrezənəns/', tip: 'must have 弱读并连读成 must-əv，听力盲测极高频。' },
  { id: 'pd-19', cat: '弱读缩略', title: 'and 弱读成 /ən/', phrase: 'light and shadow in the coda', ipa: '/laɪ-tən ˈʃædəʊ ɪn ðə ˈkəʊdə/', tip: 'and 的 /d/ 脱落，直接读成轻快的 /ən/。' },
  { id: 'pd-20', cat: '弱读缩略', title: 'can 弱读 vs can’t 区分', phrase: 'we can adjust the damper pedal', ipa: '/wi kən‿əˈdʒʌst ðə ˈdæmpə/', tip: '肯定 can 弱读为极短的 /kən/；否定 can’t 元音拉长且重读。' },
  { id: 'pd-21', cat: '弱读缩略', title: 'for 弱读成 /fə/', phrase: 'wait for a couple of seconds', ipa: '/weɪt fərə ˈkʌpəl‿əv ˈsekəndz/', tip: 'for a 连读成 fə-rə，couple of 读成 cup-ləv。' },
  { id: 'pd-22', cat: '弱读缩略', title: 'would have 缩读', phrase: 'I would have taken it slightly slower', ipa: '/aɪ ˈwʊdəv ˈteɪkən‿ɪt ˈslaɪtli/', tip: 'would have 缩成 woulda /ˈwʊdəv/，雅思口语自然度飙升。' },
  { id: 'pd-23', cat: '失去爆破', title: '爆破音相连失爆', phrase: 'next structural landmark', ipa: '/nek(s)t ˈstrʌktʃərəl ˈlæn(d)mɑːk/', tip: 'next 的 /t/ 与 landmark 的 /d/ 做好口型停顿但不爆破发声。' },
  { id: 'pd-24', cat: '失去爆破', title: '双 /t/ 合并延音', phrase: 'what time does rehearsal start', ipa: '/wɒtːaɪm dəz rɪˈhɜːsəl stɑːt/', tip: 'what 与 time 之间的两个 /t/ 合并成一个略停顿的 /t/。' },
  { id: 'pd-25', cat: '失去爆破', title: '词尾 /p/ 遇辅音失爆', phrase: 'keep calm and breathe deeply', ipa: '/kiː(p) kɑːm‿ən briːð ˈdiːpli/', tip: 'keep 的 /p/ 闭唇憋气即刻转入 /k/，绝不加多余元音“扑”。' },
  { id: 'pd-26', cat: '失去爆破', title: '词尾 /d/ 遇 /p/ 失爆', phrase: 'good pacing saves the finale', ipa: '/ɡʊ(d) ˈpeɪsɪŋ seɪvz ðə fɪˈnɑːli/', tip: 'good 的 /d/ 舌尖轻抵上齿龈但不弹开。' },
  { id: 'pd-27', cat: '失去爆破', title: '词尾 /k/ 遇 /b/ 失爆', phrase: 'backstage acoustics felt warm', ipa: '/ˈbæ(k)steɪdʒ əˈkuːstɪks felt wɔːm/', tip: 'backstage 的 /k/ 轻阻即过，保证词组整体流畅度。' },
  { id: 'pd-28', cat: '失去爆破', title: '词尾 /t/ 遇 /m/ 鼻腔爆破', phrase: 'it matters more than sheer speed', ipa: '/ɪ(t) ˈmætəz mɔː ðən ʃɪə spiːd/', tip: 'it 的 /t/ 直接闭唇转入 /m/，避免生硬切词。' },
  { id: 'pd-29', cat: '音变同化', title: '/d/ + /j/ 同化成 /dʒ/', phrase: 'would you mind dimming the light', ipa: '/wʊdʒuː maɪnd ˈdɪmɪŋ ðə laɪt/', tip: 'would you 听起来像 wood-ju，礼貌请求极高频。' },
  { id: 'pd-30', cat: '音变同化', title: '/t/ + /j/ 同化成 /tʃ/', phrase: 'don’t you hear the inner voice', ipa: '/ˈdəʊntʃuː hɪə ði ˈɪnə vɔɪs/', tip: 'don’t you 连成 don-chu，英美自然对话标配。' },
  { id: 'pd-31', cat: '音变同化', title: '/s/ + /j/ 同化成 /ʃ/', phrase: 'in case you need extra practice', ipa: '/ɪn keɪʃuː niːd ˈekstrə ˈpræktɪs/', tip: 'case you 常滑读为 kei-shu。' },
  { id: 'pd-32', cat: '音变同化', title: '/z/ + /j/ 同化成 /ʒ/', phrase: 'as you enter the second theme', ipa: '/æʒuː ˈentə ðə ˈsekənd θiːm/', tip: 'as you 顺滑过渡成 a-zhu。' },
  { id: 'pd-33', cat: '音变同化', title: '/n/ 遇 /p, b, m/ 唇音化', phrase: 'in particular the bass balance', ipa: '/ɪm pəˈtɪkjələ ðə beɪs ˈbæləns/', tip: 'in particular 快速语流里 in 的 /n/ 常顺势变为 /m/。' },
  { id: 'pd-34', cat: '音变同化', title: '元音间 /w/ 增音滑读', phrase: 'do it slowly without pedal', ipa: '/duː-wɪt ˈsləʊli wɪˈðaʊt ˈpedəl/', tip: '圆唇元音 /uː/ 接元音 it 时自然带出过渡 /w/。' },
  { id: 'pd-35', cat: '美式闪音与吞音', title: '元音间 /t/ 闪音化 (Flap T)', phrase: 'a little better control of tone', ipa: '/ə ˈlɪɾəl ˈbeɾə kənˈtrəʊl əv təʊn/', tip: '美音中 little / better 的 t 舌尖轻弹如极轻的 /d/。' },
  { id: 'pd-36', cat: '美式闪音与吞音', title: 'h 击穿省略 (H-dropping)', phrase: 'ask him about the rehearsal slot', ipa: '/æsk‿ɪm əˈbaʊt ðə rɪˈhɜːsəl slɒt/', tip: '代词 him/her/his 非重读时 /h/ 脱落，读成 ask-im。' },
  { id: 'pd-37', cat: '美式闪音与吞音', title: 'going to 缩读 gonna', phrase: 'we’re going to try it half speed', ipa: '/wɪə ˈɡənə traɪ‿ɪt hæf spiːd/', tip: '非正式排练口语中 going to 极快缩成 gonna。' },
  { id: 'pd-38', cat: '美式闪音与吞音', title: 'want to 缩读 wanna', phrase: 'I want to highlight the cello line', ipa: '/aɪ ˈwɒnə ˈhaɪlaɪt ðə ˈtʃeləʊ laɪn/', tip: '注意仅在非正式口语听辨，正式演讲保留清晰 want to。' },
  { id: 'pd-39', cat: '美式闪音与吞音', title: 'kind of / sort of 弱化', phrase: 'it felt kind of bright in this hall', ipa: '/ɪt felt ˈkaɪndə braɪt ɪn ðɪs hɔːl/', tip: 'kind of 读成 kinda，缓和语气非常有礼貌。' },
  { id: 'pd-40', cat: '美式闪音与吞音', title: '元音间 /j/ 增音滑读', phrase: 'the acoustic is really intimate', ipa: '/ði-jəˈkuːstɪk‿ɪz ˈrɪəli-jˈɪntɪmət/', tip: '前高元音 /iː/ 接元音时自然滑出极轻 /j/，消除卡顿感。' }
];
