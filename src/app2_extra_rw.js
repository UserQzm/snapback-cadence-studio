const EXTRA_READINGS = [
  {
    id: 'rd-7', track: 'competition', badge: '深度精读 · 音乐厅声学',
    title: 'The Architecture of Silence: Why Great Halls Shape Musical Memory',
    plainParagraphs: [
      'When concertgoers recall an unforgettable recital, they seldom separate the pianist’s phrasing from the physical room that carried it. In historic shoebox halls such as Vienna’s Musikverein, narrow plastered walls return early lateral reflections within thirty milliseconds, wrapping listeners in an enveloping warmth that encourages soloists to trust delicate pianissimos.',
      'Modern multi-purpose arenas, by contrast, frequently sacrifice acoustic intimacy for seating capacity. When sound takes too long to return—or vanishes into heavy drapery—performers instinctively press harder into the keybed, flattening dynamic contrast and forcing harsh upper partials.',
      'Consequently, seasoned touring artists treat the morning soundcheck not as a mechanical warm-up, but as a quiet calibration of pedaling depth, articulation clarity, and breathing space tailored to each hall’s decay curve.'
    ],
    syntaxParagraphs: [
      '<span class="syn-clause">When concertgoers recall an unforgettable recital</span>, <span class="syn-subj">they</span> seldom <span class="syn-verb">separate</span> the pianist’s phrasing from the physical room <span class="syn-clause">that carried it</span>. In historic shoebox halls such as Vienna’s Musikverein, <span class="syn-subj">narrow plastered walls</span> <span class="syn-verb">return</span> early lateral reflections within thirty milliseconds, <span class="syn-clause">wrapping listeners in an enveloping warmth that encourages soloists to trust delicate pianissimos</span>.',
      '<span class="syn-subj">Modern multi-purpose arenas</span>, by contrast, frequently <span class="syn-verb">sacrifice</span> acoustic intimacy for seating capacity. <span class="syn-clause">When sound takes too long to return—or vanishes into heavy drapery</span>—<span class="syn-subj">performers</span> instinctively <span class="syn-verb">press</span> harder into the keybed, <span class="syn-clause">flattening dynamic contrast and forcing harsh upper partials</span>.',
      'Consequently, <span class="syn-subj">seasoned touring artists</span> <span class="syn-verb">treat</span> the morning soundcheck not as a mechanical warm-up, but as a quiet calibration of pedaling depth, articulation clarity, and breathing space <span class="syn-clause">tailored to each hall’s decay curve</span>.'
    ],
    quiz: [
      { q: 'Why do pianists sometimes play more harshly in overly large multi-purpose halls?', options: ['Because the piano keys are heavier', 'Because delayed or absorbed sound feedback tempts them to press harder into the keys', 'Because conductors ask them to play louder'], answerIdx: 1, explain: '第二段明确指出声音反射过慢或被厚重幕布吸收时，演奏者会本能用力压键，削弱动态反差。' },
      { q: 'How do experienced touring musicians approach morning soundchecks?', options: ['As a fast finger exercise', 'As a nuanced adjustment of pedal, articulation, and pacing to the room’s acoustic decay', 'As an optional formality'], answerIdx: 1, explain: '第三段强调声检是针对大厅残响曲线精细校准踏板、触键清晰度与气口的过程。' }
    ],
    paraphrases: [
      { orig: 'enveloping warmth', target: 'immersive acoustic richness', note: '音乐厅声学包裹感同义替换' },
      { orig: 'sacrifice intimacy for capacity', target: 'trade sonic closeness for larger crowds', note: '利弊权衡经典同替' },
      { orig: 'flattening dynamic contrast', target: 'eroding the range between soft and loud', note: '音乐动态层次精准替换' },
      { orig: 'tailored to each hall’s decay curve', target: 'calibrated to the room’s reverberation profile', note: '定制化适应高频表达' }
    ]
  },
  {
    id: 'rd-8', track: 'competition', badge: '深度精读 · 演奏心理学',
    title: 'Beyond Muscle Memory: Why Deliberate Mental Maps Prevent Stage Slips',
    plainParagraphs: [
      'A pianist who relies primarily on kinetic habit can execute dazzling passages effortlessly in a familiar practice room, yet remain fragile under concert pressure. Because adrenaline accelerates internal time perception, pure motor chains can outrun conscious hearing—leaving the performer feeling like a passenger rather than the driver.',
      'Cognitive studies of elite soloists reveal a different architecture of mastery. Rather than memorizing one unbroken physical domino chain, top performers weave four independent memory networks: auditory anticipation, harmonic structure, visual score landmarks, and tactile choreography.',
      'When a tiny slip interrupts motor flow onstage, those parallel structural landmarks allow the player to exhale, anchor the beat, and reconnect cleanly two bars ahead—transforming a potential meltdown into an imperceptible detour.'
    ],
    syntaxParagraphs: [
      '<span class="syn-subj">A pianist <span class="syn-clause">who relies primarily on kinetic habit</span></span> can <span class="syn-verb">execute</span> dazzling passages effortlessly in a familiar practice room, yet <span class="syn-verb">remain</span> fragile under concert pressure. <span class="syn-clause">Because adrenaline accelerates internal time perception</span>, <span class="syn-subj">pure motor chains</span> can <span class="syn-verb">outrun</span> conscious hearing.',
      '<span class="syn-subj">Cognitive studies of elite soloists</span> <span class="syn-verb">reveal</span> a different architecture of mastery. Rather than memorizing one unbroken physical domino chain, <span class="syn-subj">top performers</span> <span class="syn-verb">weave</span> four independent memory networks: auditory anticipation, harmonic structure, visual score landmarks, and tactile choreography.',
      '<span class="syn-clause">When a tiny slip interrupts motor flow onstage</span>, <span class="syn-subj">those parallel structural landmarks</span> <span class="syn-verb">allow</span> the player to exhale, anchor the beat, and reconnect cleanly two bars ahead.'
    ],
    quiz: [
      { q: 'Why does pure muscle memory become risky during live competitions?', options: ['Because concert pianos have different colors', 'Because heightened adrenaline speeds up internal timing and can push hands ahead of conscious listening', 'Because audiences talk loudly'], answerIdx: 1, explain: '第一段指出肾上腺素扭曲主观时间感，导致纯动作惯性跑在清醒听觉前面。' },
      { q: 'How do elite soloists avoid avalanches after a minor slip?', options: ['By restarting from the beginning', 'By relying on independent harmonic, auditory, and structural landmarks to reconnect smoothly', 'By playing twice as fast'], answerIdx: 1, explain: '第二、三段说明多重独立记忆网络与结构地标能让演奏者平稳接回后续乐句。' }
    ],
    paraphrases: [
      { orig: 'kinetic habit', target: 'automatic motor routine', note: '动作惯性专业替换' },
      { orig: 'outrun conscious hearing', target: 'move faster than deliberate listening', note: '手比脑快精准学术表达' },
      { orig: 'imperceptible detour', target: 'unnoticeable recovery', note: '高阶救场委婉表达' },
      { orig: 'auditory anticipation', target: 'hearing phrases ahead of touch', note: '内在听觉提前量同替' }
    ]
  },
  {
    id: 'rd-9', track: 'competition', badge: '深度精读 · 浪漫派审美',
    title: 'Chopin’s Classical Spine: Restraint as the Engine of Romantic Feeling',
    plainParagraphs: [
      'Popular caricature often paints Frédéric Chopin as a fragile poet whose nocturnes and ballades invite indulgent, breathless rubato. Yet Chopin’s own teaching notes tell a starkly different story: he worshipped Bach’s preludes and Mozart’s operatic poise, warning pupils that sentimentality destroys authentic poignancy.',
      'In Chopin’s famed tempo rubato, the left hand acts as a steadfast conductor—keeping harmonic proportion intact—while the right hand breathes with the flexible eloquence of a bel canto singer. When both hands sway indiscriminately, the rhythmic tension that gives sorrow its spine evaporates.',
      'Paradoxically, the more disciplined the underlying pulse and the cleaner the pedaling, the more devastating Chopin’s harmonic turns feel to an attentive hall.'
    ],
    syntaxParagraphs: [
      '<span class="syn-subj">Popular caricature</span> often <span class="syn-verb">paints</span> Frédéric Chopin as a fragile poet <span class="syn-clause">whose nocturnes and ballades invite indulgent, breathless rubato</span>. Yet <span class="syn-subj">Chopin’s own teaching notes</span> <span class="syn-verb">tell</span> a starkly different story.',
      'In Chopin’s famed tempo rubato, <span class="syn-subj">the left hand</span> <span class="syn-verb">acts</span> as a steadfast conductor <span class="syn-clause">while the right hand breathes with the flexible eloquence of a bel canto singer</span>.',
      'Paradoxically, <span class="syn-clause">the more disciplined the underlying pulse and the cleaner the pedaling</span>, <span class="syn-subj">the more devastating Chopin’s harmonic turns</span> <span class="syn-verb">feel</span> to an attentive hall.'
    ],
    quiz: [
      { q: 'What misconception about Chopin does the passage challenge?', options: ['That he composed for the piano', 'That his music calls for unchecked, overly sentimental rhythmic distortion', 'That he lived in Paris'], answerIdx: 1, explain: '第一段指出流行印象误把肖邦当成滥情过度摇摆，而肖邦本人极其推崇巴赫与莫扎特的克制平衡。' },
      { q: 'How does authentic Chopin rubato coordinate the two hands?', options: ['Both hands speed up together', 'The left hand anchors harmonic pulse steadily while the right hand sings flexibly', 'The left hand pauses completely'], answerIdx: 1, explain: '第二段比喻左手如稳健指挥，右手如美声歌唱家般自由呼吸。' }
    ],
    paraphrases: [
      { orig: 'popular caricature', target: 'widespread oversimplified stereotype', note: '批判刻板印象高级词' },
      { orig: 'operatic poise', target: 'vocal elegance and balance', note: '莫扎特式优雅同替' },
      { orig: 'sway indiscriminately', target: 'fluctuate without structural discipline', note: '滥用伸缩速度表达' },
      { orig: 'gives sorrow its spine', target: 'provides structural backbone to emotion', note: '克制与张力的绝妙隐喻' }
    ]
  },
  {
    id: 'rd-10', track: 'competition', badge: '深度精读 · 乐器工艺',
    title: 'Voicing the Hammer: Inside the Invisible Craft of the Concert Technician',
    plainParagraphs: [
      'Between two performances on the exact same grand piano, a master concert technician can transform its personality from glassy brilliance to velvet warmth without changing a single string. The secret lies in hammer voicing—microscopically adjusting the density and elasticity of compressed wool felt.',
      'Through repeated fortissimo impact, hammer tips compact and harden, accentuating shrill upper overtones. By carefully pricking specific zones of the felt with fine needles, a technician restores springy resilience so soft chords bloom cleanly at low velocity.',
      'For touring pianists, articulating tone preferences precisely—distinguishing key resistance from felt hardness—turns a brief pre-concert encounter into a creative partnership.'
    ],
    syntaxParagraphs: [
      'Between two performances on the exact same grand piano, <span class="syn-subj">a master concert technician</span> can <span class="syn-verb">transform</span> its personality from glassy brilliance to velvet warmth <span class="syn-clause">without changing a single string</span>.',
      'Through repeated fortissimo impact, <span class="syn-subj">hammer tips</span> <span class="syn-verb">compact</span> and <span class="syn-verb">harden</span>, <span class="syn-clause">accentuating shrill upper overtones</span>.',
      'For touring pianists, <span class="syn-subj">articulating tone preferences precisely</span> <span class="syn-verb">turns</span> a brief pre-concert encounter into a creative partnership.'
    ],
    quiz: [
      { q: 'What physical process causes a well-played piano to sound overly bright over time?', options: ['Strings turning to plastic', 'Repeated heavy strikes compressing and hardening the wool hammer felt', 'Cold air inside the room'], answerIdx: 1, explain: '第二段指出反复强奏击弦会让琴槌羊毛毡压实变硬，凸显刺耳高次泛音。' },
      { q: 'How can pianists collaborate more effectively with hall technicians?', options: ['By tuning the strings themselves', 'By distinguishing clearly between mechanical key weight and hammer felt tonal brightness', 'By avoiding soft passages'], answerIdx: 1, explain: '第三段强调区分键重阻力与毡面硬度能让沟通事半功倍。' }
    ],
    paraphrases: [
      { orig: 'glassy brilliance', target: 'overly bright metallic edge', note: '音色刺耳同替' },
      { orig: 'accentuating shrill overtones', target: 'amplifying harsh upper frequencies', note: '泛音描述精准同替' },
      { orig: 'springy resilience', target: 'responsive wool elasticity', note: '琴槌弹性描述' },
      { orig: 'articulating preferences precisely', target: 'communicating sonic nuances clearly', note: '精准沟通表达' }
    ]
  },
  {
    id: 'rd-11', track: 'ielts', badge: 'IELTS C1 · 认知神经',
    title: 'Why Silence Is Not Empty: Default Mode Networks and Creative Insight',
    plainParagraphs: [
      'In hyper-connected societies, idle moments—waiting for a train, walking without earbuds, gazing out a window—have nearly vanished, filled instantly by algorithmic feeds. Yet neuroscientists warn that eliminating unstimulated quiet deprives the brain of its most fertile creative state.',
      'When external tasks subside, the brain does not power down; instead, it activates the default mode network, a constellation of regions that stitches distant memories into novel associations and consolidates complex skills.',
      'Far from representing wasted productivity, deliberate pockets of boredom act as cognitive incubation chambers where stubborn intellectual and artistic knots quietly untangle.'
    ],
    syntaxParagraphs: [
      'In hyper-connected societies, <span class="syn-subj">idle moments</span> have nearly <span class="syn-verb">vanished</span>, <span class="syn-clause">filled instantly by algorithmic feeds</span>. Yet <span class="syn-subj">neuroscientists</span> <span class="syn-verb">warn</span> <span class="syn-clause">that eliminating unstimulated quiet deprives the brain of its most fertile creative state</span>.',
      '<span class="syn-clause">When external tasks subside</span>, <span class="syn-subj">the brain</span> does not <span class="syn-verb">power down</span>; instead, <span class="syn-subj">it</span> <span class="syn-verb">activates</span> the default mode network.',
      'Far from representing wasted productivity, <span class="syn-subj">deliberate pockets of boredom</span> <span class="syn-verb">act</span> as cognitive incubation chambers <span class="syn-clause">where stubborn intellectual and artistic knots quietly untangle</span>.'
    ],
    quiz: [
      { q: 'What happens neurologically when external stimulation pauses?', options: ['Brain activity drops to near zero', 'The default mode network engages to link memories and consolidate learning', 'Memory erases recent events'], answerIdx: 1, explain: '第二段明确指出大脑并未关机，而是激活默认模式网络整合记忆与创意联想。' },
      { q: 'Why does the author defend "deliberate pockets of boredom"?', options: ['Because boredom is enjoyable for everyone', 'Because unscheduled quiet serves as an incubation phase that solves tough problems', 'Because phones are expensive'], answerIdx: 1, explain: '第三段将主动留白比喻为认知孵化室，帮助解开棘手难题。' }
    ],
    paraphrases: [
      { orig: 'deprives the brain of', target: 'robs the mind of essential access to', note: '剥夺某条件高分动词' },
      { orig: 'external tasks subside', target: 'immediate demands recede', note: '外部任务退去同替' },
      { orig: 'novel associations', target: 'unexpected conceptual connections', note: '创意联想学术同替' },
      { orig: 'cognitive incubation chambers', target: 'mental spaces for subconscious problem-solving', note: '雅思阅读高频比喻理解' }
    ]
  },
  {
    id: 'rd-12', track: 'ielts', badge: 'IELTS C1 · 城市生态',
    title: 'Sponge Cities: Rethinking Concrete Drainage in an Era of Extreme Rain',
    plainParagraphs: [
      'Twentieth-century urban engineering treated rainwater as a nuisance to be expelled as rapidly as possible through buried concrete pipes. Yet as intense cloudbursts grow more frequent, impermeable asphalt channels water faster than underground culverts can carry it, triggering destructive flash floods.',
      'A growing movement known as "sponge city" design flips this philosophy upside down. Using permeable pavements, sunken bioswales, and restored urban wetlands, neighborhoods absorb rainfall right where it lands, filtering pollutants naturally through soil layers before replenishing groundwater.',
      'Beyond flood mitigation, these living infrastructures lower summer street temperatures and elevate neighborhood aesthetics—demonstrating that working with hydrology consistently outperforms fighting it.'
    ],
    syntaxParagraphs: [
      '<span class="syn-subj">Twentieth-century urban engineering</span> <span class="syn-verb">treated</span> rainwater as a nuisance <span class="syn-clause">to be expelled as rapidly as possible through buried concrete pipes</span>.',
      '<span class="syn-subj">A growing movement known as "sponge city" design</span> <span class="syn-verb">flips</span> this philosophy upside down. Using permeable pavements, sunken bioswales, and restored urban wetlands, <span class="syn-subj">neighborhoods</span> <span class="syn-verb">absorb</span> rainfall <span class="syn-clause">right where it lands</span>.',
      'Beyond flood mitigation, <span class="syn-subj">these living infrastructures</span> <span class="syn-verb">lower</span> summer street temperatures and <span class="syn-verb">elevate</span> neighborhood aesthetics.'
    ],
    quiz: [
      { q: 'Why do traditional underground drainage pipes struggle during modern extreme rain?', options: ['Because pipes freeze in summer', 'Because impermeable concrete surfaces funnel water too rapidly into finite culverts', 'Because rainwater evaporates instantly'], answerIdx: 1, explain: '第一段指出不透水沥青地表将雨水迅速汇流，超过地下管道承载上限。' },
      { q: 'Which secondary benefit of sponge-city wetlands is mentioned?', options: ['Free electricity generation', 'Cooling urban heat and enhancing visual appeal', 'Eliminating all bridges'], answerIdx: 1, explain: '第三段指出除防洪外，海绵基础设施还能降低夏季街道温度并提升街区美感。' }
    ],
    paraphrases: [
      { orig: 'treated as a nuisance', target: 'regarded as an unwanted burden', note: '传统思维批判同替' },
      { orig: 'impermeable asphalt', target: 'non-porous paved surfaces', note: '雅思环保高频专业词' },
      { orig: 'flood mitigation', target: 'reducing inundation severity', note: '减灾学术名词' },
      { orig: 'replenishing groundwater', target: 'restoring subterranean aquifers', note: '水文循环高阶替换' }
    ]
  },
  {
    id: 'rd-13', track: 'ielts', badge: 'IELTS C1 · 能源与经济',
    title: 'The Economics of Repair: Why Right-to-Repair Laws Are Reshaping Manufacturing',
    plainParagraphs: [
      'For two decades, consumer electronics grew sleeker yet increasingly sealed: glued batteries, proprietary screws, and unavailable spare parts steered buyers toward replacing entire devices after a single worn component. The resulting surge in electronic waste has prompted lawmakers across Europe and North America to enact right-to-repair mandates.',
      'Initially, manufacturers warned that modular designs would compromise waterproofing and inflate retail prices. Yet early adopters among laptop and appliance makers have discovered an unexpected upside: repairable products command fierce brand loyalty and open profitable secondary markets for certified refurbished units.',
      'As raw-material supply chains face tightening constraints, designing for longevity is rapidly shifting from a regulatory headache into a durable competitive edge.'
    ],
    syntaxParagraphs: [
      'For two decades, <span class="syn-subj">consumer electronics</span> <span class="syn-verb">grew</span> sleeker yet increasingly sealed: <span class="syn-subj">glued batteries, proprietary screws, and unavailable spare parts</span> <span class="syn-verb">steered</span> buyers toward replacing entire devices.',
      'Initially, <span class="syn-subj">manufacturers</span> <span class="syn-verb">warned</span> <span class="syn-clause">that modular designs would compromise waterproofing and inflate retail prices</span>. Yet <span class="syn-subj">early adopters</span> have <span class="syn-verb">discovered</span> an unexpected upside.',
      '<span class="syn-clause">As raw-material supply chains face tightening constraints</span>, <span class="syn-subj">designing for longevity</span> is rapidly <span class="syn-verb">shifting</span> from a regulatory headache into a durable competitive edge.'
    ],
    quiz: [
      { q: 'What prompted lawmakers to introduce right-to-repair regulations?', options: ['A shortage of software engineers', 'Escalating electronic waste caused by sealed, unrepairable consumer hardware', 'Consumer demand for heavier phones'], answerIdx: 1, explain: '第一段指出胶封电池与专有螺丝推高电子垃圾，促使欧美立法推行维修权。' },
      { q: 'What commercial advantage have modular manufacturers noticed?', options: ['Zero marketing costs', 'Stronger customer loyalty and lucrative certified refurbished markets', 'Elimination of warranties'], answerIdx: 1, explain: '第二段提到可维修产品赢得了极高品牌忠诚度并开辟官方翻新二手市场。' }
    ],
    paraphrases: [
      { orig: 'steered buyers toward replacing', target: 'nudged consumers into discarding and rebuying', note: '商业诱导同替' },
      { orig: 'inflate retail prices', target: 'drive up consumer costs', note: '价格上涨学术表达' },
      { orig: 'command fierce brand loyalty', target: 'earn enduring customer devotion', note: '商业高分动宾搭配' },
      { orig: 'durable competitive edge', target: 'lasting strategic market advantage', note: '经济类高频短语' }
    ]
  },
  {
    id: 'rd-14', track: 'ielts', badge: 'IELTS C1 · 科学史',
    title: 'Serendipity Needs Preparation: Reexamining "Accidental" Scientific Breakthroughs',
    plainParagraphs: [
      'Textbook anecdotes love the myth of pure luck: Alexander Fleming spots a stray mold ring on a forgotten petri dish, and penicillin is born. Such neat stories entertain readers, yet they subtly distort how discovery actually unfolds.',
      'Dozens of bacteriologists before Fleming had almost certainly encountered contaminated plates and tossed them straight into the sink. What distinguished Fleming was not a miraculous accident, but years of obsessive familiarity with bacterial colonies that enabled him to notice an anomaly others dismissed as clutter.',
      'In laboratories and studios alike, serendipity rarely rewards passive spectators; it favors disciplined minds prepared to interrogate the unexpected.'
    ],
    syntaxParagraphs: [
      '<span class="syn-subj">Textbook anecdotes</span> <span class="syn-verb">love</span> the myth of pure luck. <span class="syn-subj">Such neat stories</span> <span class="syn-verb">entertain</span> readers, yet <span class="syn-subj">they</span> subtly <span class="syn-verb">distort</span> <span class="syn-clause">how discovery actually unfolds</span>.',
      '<span class="syn-subj">What distinguished Fleming</span> <span class="syn-verb">was</span> not a miraculous accident, but years of obsessive familiarity with bacterial colonies <span class="syn-clause">that enabled him to notice an anomaly others dismissed as clutter</span>.',
      'In laboratories and studios alike, <span class="syn-subj">serendipity</span> rarely <span class="syn-verb">rewards</span> passive spectators; <span class="syn-subj">it</span> <span class="syn-verb">favors</span> disciplined minds <span class="syn-clause">prepared to interrogate the unexpected</span>.'
    ],
    quiz: [
      { q: 'What flaw does the author see in textbook stories about penicillin?', options: ['They get the date wrong', 'They overemphasize blind luck while hiding the deep expertise needed to recognize an anomaly', 'They ignore chemistry'], answerIdx: 1, explain: '第一、二段反驳“纯粹运气说”，指出唯有长期深耕积累才能在杂乱中识别反常现象。' },
      { q: 'What does "interrogate the unexpected" mean in the final sentence?', options: ['Ignore strange errors', 'Investigate surprising anomalies curiously and systematically', 'Avoid laboratory experiments'], answerIdx: 1, explain: '意为对意外异常保持敏锐追问与系统探究。' }
    ],
    paraphrases: [
      { orig: 'subtly distort', target: 'quietly misrepresent', note: '批判性阅读高频动词' },
      { orig: 'notice an anomaly', target: 'spot a meaningful deviation', note: '科学观察同替' },
      { orig: 'dismissed as clutter', target: 'discarded as irrelevant noise', note: '忽视细节表达' },
      { orig: 'interrogate the unexpected', target: 'probe surprising outcomes rigorously', note: '科学精神高级表达' }
    ]
  },
  {
    id: 'rd-15', track: 'cet6', badge: 'CET-6 · 数字社会',
    title: 'Frictionless Convenience and the Quiet Erosion of Everyday Patience',
    plainParagraphs: [
      'One-tap checkout, instant rides, and next-hour delivery have stripped almost every small delay from modern urban routines. While eliminating pointless bureaucracy is undeniably welcome, sociologists observe an unintended psychological side effect: our threshold for ordinary waiting has shrunk dramatically.',
      'When even a five-second page load sparks irritation, slower endeavors—learning a foreign language, mastering an instrument, or nurturing deep friendships—begin to feel disproportionately arduous simply because they refuse to obey an instant-gratification timetable.',
      'Reclaiming patience does not require rejecting technology; it begins by recognizing that meaningful craft inherently unfolds across seasons rather than seconds.'
    ],
    syntaxParagraphs: [
      '<span class="syn-subj">One-tap checkout, instant rides, and next-hour delivery</span> have <span class="syn-verb">stripped</span> almost every small delay from modern urban routines. <span class="syn-clause">While eliminating pointless bureaucracy is undeniably welcome</span>, <span class="syn-subj">sociologists</span> <span class="syn-verb">observe</span> an unintended psychological side effect.',
      '<span class="syn-clause">When even a five-second page load sparks irritation</span>, <span class="syn-subj">slower endeavors</span> <span class="syn-verb">begin</span> to feel disproportionately arduous <span class="syn-clause">simply because they refuse to obey an instant-gratification timetable</span>.',
      '<span class="syn-subj">Reclaiming patience</span> does not <span class="syn-verb">require</span> rejecting technology; <span class="syn-subj">it</span> <span class="syn-verb">begins</span> by recognizing <span class="syn-clause">that meaningful craft inherently unfolds across seasons rather than seconds</span>.'
    ],
    quiz: [
      { q: 'What unintended consequence of ultra-fast digital convenience is highlighted?', options: ['Higher battery consumption', 'A sharply reduced tolerance for slow, long-term personal growth', 'Fewer delivery jobs'], answerIdx: 1, explain: '第一、二段指出即时满足缩小了耐心阈值，使语言、乐器等慢功夫显得格外煎熬。' },
      { q: 'What solution does the author propose?', options: ['Destroying smartphones', 'Recognizing that worthwhile mastery naturally develops over long horizons rather than instants', 'Working faster'], answerIdx: 1, explain: '第三段强调不必排斥科技，关键在于接纳真正技艺需要跨季节沉淀的规律。' }
    ],
    paraphrases: [
      { orig: 'threshold for waiting has shrunk', target: 'tolerance for delay has declined sharply', note: '耐心下降同替' },
      { orig: 'disproportionately arduous', target: 'unduly exhausting compared to reality', note: '六级高频进阶副词+形容词' },
      { orig: 'instant-gratification timetable', target: 'expectation of immediate rewards', note: '即时满足高频概念' },
      { orig: 'unfolds across seasons', target: 'matures gradually over extended time', note: '慢功夫优雅表达' }
    ]
  },
  {
    id: 'rd-16', track: 'cet6', badge: 'CET-6 · 教育改革',
    title: 'Small Seminars in a Mass-Lecture World: Why Dialogue Deepens Understanding',
    plainParagraphs: [
      'Large lecture halls allow universities to broadcast expert knowledge to hundreds of students simultaneously, yet passive note-taking often leaves critical misunderstandings untouched. Students may transcribe every slide flawlessly while still struggling to apply a concept to an unfamiliar case.',
      'Small discussion seminars invert that dynamic by placing articulation at the center of learning. Defending an interpretation aloud—and listening as peers gently probe its blind spots—compels learners to organize fragmented impressions into coherent reasoning.',
      'Even modest weekly study circles of four or five peers can reproduce much of this seminar magic, proving that intellectual growth thrives on active exchange.'
    ],
    syntaxParagraphs: [
      '<span class="syn-subj">Large lecture halls</span> <span class="syn-verb">allow</span> universities to broadcast expert knowledge simultaneously, yet <span class="syn-subj">passive note-taking</span> often <span class="syn-verb">leaves</span> critical misunderstandings untouched.',
      '<span class="syn-subj">Small discussion seminars</span> <span class="syn-verb">invert</span> that dynamic by placing articulation at the center of learning.',
      '<span class="syn-subj">Even modest weekly study circles of four or five peers</span> can <span class="syn-verb">reproduce</span> much of this seminar magic.'
    ],
    quiz: [
      { q: 'What limitation of large lectures does paragraph one identify?', options: ['Slides are too colorful', 'Passive copying can mask deep gaps in real application', 'Microphones fail frequently'], answerIdx: 1, explain: '第一段指出被动抄写课件容易掩盖真实理解与应用上的盲区。' },
      { q: 'Why do small seminars improve reasoning?', options: ['Because they give less homework', 'Because articulating ideas aloud and answering peer questions forces structured thinking', 'Because attendance is optional'], answerIdx: 1, explain: '第二段说明口头阐释与同伴追问能把零散印象锻造成严密论证。' }
    ],
    paraphrases: [
      { orig: 'leaves misunderstandings untouched', target: 'fails to expose hidden conceptual gaps', note: '教育类高频表达' },
      { orig: 'invert that dynamic', target: 'reverse the passive learning pattern', note: '强力动词 invert' },
      { orig: 'probe its blind spots', target: 'question overlooked weaknesses', note: '思辨讨论高频词' },
      { orig: 'coherent reasoning', target: 'logical, well-structured arguments', note: '论证严密同替' }
    ]
  },
  {
    id: 'rd-17', track: 'cet6', badge: 'CET-6 · 公共图书馆',
    title: 'Third Places Revisited: Why Public Libraries Matter More Than Ever',
    plainParagraphs: [
      'Urban sociologists use the term "third places" to describe welcoming social spaces distinct from home and work where people gather without pressure to spend money. As commercial cafés raise minimum orders and tighten seating time limits, truly open civic spaces have grown surprisingly rare.',
      'Modern public libraries have quietly stepped into that void. Far from mere warehouses for paper books, today’s libraries offer calm study desks, community language exchanges, digital fabrication labs, and air-conditioned refuge during summer heatwaves.',
      'Investing generously in libraries yields quiet social dividends—nurturing lifelong curiosity and reminding residents that civic belonging is not a subscription service.'
    ],
    syntaxParagraphs: [
      '<span class="syn-subj">Urban sociologists</span> <span class="syn-verb">use</span> the term "third places" to describe welcoming social spaces <span class="syn-clause">where people gather without pressure to spend money</span>.',
      'Far from mere warehouses for paper books, <span class="syn-subj">today’s libraries</span> <span class="syn-verb">offer</span> calm study desks, community language exchanges, digital labs, and refuge during heatwaves.',
      '<span class="syn-subj">Investing generously in libraries</span> <span class="syn-verb">yields</span> quiet social dividends.'
    ],
    quiz: [
      { q: 'What defines a "third place" according to the passage?', options: ['Any luxury hotel lobby', 'An accessible public space separate from home and workplace with no obligation to purchase', 'An online forum'], answerIdx: 1, explain: '第一段定义第三空间为独立于家和职场、无需消费压力即可停留的公共空间。' },
      { q: 'What point does the closing metaphor about a "subscription service" convey?', options: ['Libraries should charge monthly fees', 'Community membership and public culture should remain free civic rights rather than paid perks', 'Books are cheaper online'], answerIdx: 1, explain: '尾句强调公民归属感与公共文化应是共享权利，而非付费会员特权。' }
    ],
    paraphrases: [
      { orig: 'stepped into that void', target: 'filled the growing civic gap', note: '填补空白高分习语' },
      { orig: 'yields quiet social dividends', target: 'generates lasting community returns', note: '社会回报精准隐喻' },
      { orig: 'without pressure to spend', target: 'free of commercial obligation', note: '非商业化表达' },
      { orig: 'lifelong curiosity', target: 'enduring appetite for learning', note: '终身学习高阶替换' }
    ]
  },
  {
    id: 'rd-18', track: 'cet6', badge: 'CET-6 · 跨文化传播',
    title: 'Lost—and Found—in Translation: Why Subtitles Shape Global Empathy',
    plainParagraphs: [
      'A generation ago, foreign-language films and novels circulated mostly within niche festival circles. Today, streaming platforms and attentive literary translators carry stories from Seoul, Warsaw, and Buenos Aires directly into millions of living rooms worldwide.',
      'Skeptics occasionally fear that translation inevitably strips away cultural idioms. Yet gifted translators do something far subtler than word-for-word substitution: they preserve the emotional cadence and unspoken humor of the original while inviting readers to lean slightly toward an unfamiliar worldview.',
      'In a polarized world, stepping across that one-inch barrier of subtitles builds a quiet fluency in other people’s humanity.'
    ],
    syntaxParagraphs: [
      'Today, <span class="syn-subj">streaming platforms and attentive literary translators</span> <span class="syn-verb">carry</span> stories directly into millions of living rooms worldwide.',
      'Yet <span class="syn-subj">gifted translators</span> <span class="syn-verb">do</span> something far subtler than word-for-word substitution: <span class="syn-subj">they</span> <span class="syn-verb">preserve</span> the emotional cadence <span class="syn-clause">while inviting readers to lean slightly toward an unfamiliar worldview</span>.',
      'In a polarized world, <span class="syn-subj">stepping across that one-inch barrier of subtitles</span> <span class="syn-verb">builds</span> a quiet fluency in other people’s humanity.'
    ],
    quiz: [
      { q: 'How do skilled translators avoid mechanical word-for-word rendering?', options: ['By deleting cultural references', 'By retaining emotional rhythm and nuance while gently bridging readers into another perspective', 'By using automatic dictionaries only'], answerIdx: 1, explain: '第二段指出优秀译者保留原作情绪节奏与含蓄幽默，并引导读者贴近陌生文化视角。' },
      { q: 'What broader value does engaging with translated art offer?', options: ['Faster typing speed', 'Deeper cross-cultural empathy in a divided world', 'Lower streaming bills'], answerIdx: 1, explain: '第三段强调跨过字幕门槛能培育对他人人性的共情理解。' }
    ],
    paraphrases: [
      { orig: 'within niche circles', target: 'among small specialized audiences', note: '小众圈层同替' },
      { orig: 'strips away idioms', target: 'erodes cultural flavor', note: '文化流失表达' },
      { orig: 'emotional cadence', target: 'expressive rhythm and tone', note: '情绪韵律高级词' },
      { orig: 'polarized world', target: 'increasingly divided global climate', note: '时政文化高频词' }
    ]
  }
];

const EXTRA_WRITINGS = [
  {
    id: 'wr-7', track: 'competition', badge: '海外赛事邮件 · 调律沟通', targetWords: '120–160 词',
    title: 'Email to Concert Hall Piano Technician After Soundcheck',
    instruction: '刚结束音乐厅 30 分钟试琴，写一封礼貌、专业且具体的英文邮件给首席调律技师，反馈高音区略亮、弱音踏板行程偏深两处微调诉求，并表达感谢。',
    suggested: ['thank you for preparing the instrument', 'a touch bright in the upper register', 'voice down slightly', 'una corda travel', 'would it be possible', 'project warmly'],
    model: 'Dear Mr. Weber,\n\nThank you very much for preparing the Concert Grand for my soundcheck this morning. The action feels remarkably responsive, and the bass register projects warmly throughout the hall.\n\nBefore tomorrow evening’s semifinal round, would it be possible to consider two minor adjustments? First, the upper treble between C6 and G6 sounds just a touch bright at fortissimo; voicing those hammers down very slightly would help the climax stay resonant rather than glassy. Second, the una corda pedal currently requires slightly deeper travel before shifting the hammers cleanly—tightening that engagement a fraction would give me finer control in delicate pianissimo passages.\n\nI truly appreciate your craftsmanship and support during such a busy competition week. Please let me know if it would be helpful for me to test the adjustments briefly tomorrow morning.\n\nWarm regards,\n[Your Name]'
  },
  {
    id: 'wr-8', track: 'competition', badge: '演出导赏 · Program Notes', targetWords: '150–200 词',
    title: 'Program Note for a Chopin & Bach Recital Pairing',
    instruction: '为你的海外独奏会撰写一段面向听众的英文曲目导赏，阐述为何将巴赫《平均律》与肖邦晚期叙事曲并置在同场音乐会中。',
    suggested: ['architectural clarity', 'through a classical lens', 'polyphonic dialogue', 'dramatic arc', 'restraint and poise', 'listen out for'],
    model: 'At first glance, pairing Johann Sebastian Bach with Frédéric Chopin may seem like a study in opposites: Baroque architecture set beside Romantic confession. Yet Chopin revered Bach above all other composers, carrying The Well-Tempered Clavier with him to Mallorca and beginning every morning at the keyboard with fugues.\n\nHeard through this classical lens, Chopin’s late Ballades reveal an unmistakable polyphonic spine beneath their luminous lyricism. Rather than indulging in unchecked sentimentality, the music derives its emotional power from restraint, counter-melodies, and taut harmonic pacing. Tonight’s program traces that hidden lineage—moving from Bach’s crystalline counterpoint into Chopin’s sweeping dramatic arc. As you listen, notice how recurring rhythmic motifs and quiet inner voices knit even the stormiest passages into a single, unbroken breath.'
  },
  {
    id: 'wr-9', track: 'competition', badge: '留学申请 · Artist Bio', targetWords: '140–180 词',
    title: 'Concise Third-Person Artist Biography for Competition Booklet',
    instruction: '用第三人称撰写一份用于国际比赛手册或音乐节海报的英文艺术家简介，突出曲目视野、舞台风格与近期演出经历，避免堆砌空泛形容词。',
    suggested: ['praised for structural clarity', 'cultivated an unmistakable voice', 'expansive repertoire', 'equally at home in', 'upcoming engagements include'],
    model: 'Praised for structural clarity, luminous tone color, and poised stage presence, pianist [Name] approaches Romantic and Classical repertoire with the architectural discipline of a chamber musician. Having cultivated an unmistakable artistic voice rooted in deep score study and vocal phrasing, [he/she] is equally at home in intimate solo recitals and large-scale orchestral concertos.\n\nRecent highlights include featured appearances at regional conservatory festivals and top honors in national performance competitions, where jurors noted [his/her] refined command of pianissimo nuance and unhurried dramatic pacing. Dedicated to bridging historical scholarship with vivid live communication, [Name] regularly shares pre-concert introductions that invite broader audiences into the living architecture of classical masterworks.'
  },
  {
    id: 'wr-10', track: 'competition', badge: '大师课致谢 · Follow-up', targetWords: '110–150 词',
    title: 'Thank-You Note to a Visiting Masterclass Professor',
    instruction: '大师课结束后写一封简洁诚挚的英文致谢邮件给客座教授，具体复盘你在踏板清晰度与句尾收音上收获的启发，并礼貌表达未来继续求教的愿望。',
    suggested: ['genuinely eye-opening', 'taper the phrase endings', 'without blurring the counterpoint', 'translating your insight into', 'deeply grateful for your generosity'],
    model: 'Dear Professor Lindqvist,\n\nThank you so much for your inspiring masterclass yesterday afternoon. Working on the opening theme of the Ballade with you was genuinely eye-opening.\n\nYour suggestion to lift the damper pedal completely during the inner chromatic lines transformed the clarity immediately—for the first time, I could hear the left-hand counterpoint breathing independently without blurring the harmony. Equally valuable was your reminder to taper phrase endings with calm physical release rather than rushing toward the next climax.\n\nI am already translating these insights into my daily slow practice, and I am deeply grateful for the generosity and precision you shared onstage. I hope to have the privilege of playing for you again in the future.\n\nWith warmest thanks,\n[Your Name]'
  },
  {
    id: 'wr-11', track: 'ielts', badge: 'IELTS Task 2 · 艺术与公共财政', targetWords: '220–260 词',
    title: 'Should Cities Fund Public Concert Halls and Museums?',
    instruction: 'Some people argue public funds should go strictly to healthcare and infrastructure rather than arts venues. To what extent do you agree or disagree?',
    suggested: ['undeniably paramount', 'far from mere luxuries', 'foster social cohesion', 'lower barriers for', 'civic memory', 'fiscally prudent'],
    model: 'When municipal budgets tighten, public spending on concert halls and museums is frequently challenged as an indulgence compared with hospitals or public transit. While essential healthcare and transport infrastructure are undeniably paramount, I firmly disagree that funding public arts venues is wasteful.\n\nFirst, open cultural spaces are far from mere luxuries for an elite minority; they act as vital "third places" that foster social cohesion and shared civic memory. Subsidized student tickets, free library concerts, and public exhibitions lower barriers dramatically, allowing young people from modest households to encounter beauty and curiosity firsthand. Second, vibrant cultural districts consistently generate measurable economic returns—drawing visitors, supporting neighborhood businesses, and making cities far more attractive to skilled talent.\n\nAdmittedly, arts institutions must manage taxpayer money transparently and avoid vanity megaprojects. Yet balanced, modest public investment in culture is both socially enriching and fiscally prudent, ensuring a city thrives in spirit as well as in concrete.'
  },
  {
    id: 'wr-12', track: 'ielts', badge: 'IELTS Task 2 · 科技与教育', targetWords: '220–260 词',
    title: 'AI Tutors vs. Human Mentors in Mastering Complex Skills',
    instruction: 'Artificial intelligence tools can now give instant feedback to learners. Do the advantages of AI-assisted learning outweigh the disadvantages?',
    suggested: ['structured feedback loops', 'handle tedious drills', 'desirable difficulty', 'illusion of competence', 'lived accountability', 'outweigh the risks'],
    model: 'Rapid advances in generative AI now allow learners to receive instant grammar corrections, practice dialogues, and tailored study plans at virtually zero cost. Provided these tools are used deliberately rather than passively, I believe their advantages clearly outweigh their drawbacks.\n\nOn the positive side, AI tutors democratize high-frequency feedback that was once confined to wealthy students with private coaches. By handling tedious drills and surfacing blind spots within seconds, software frees human teachers to focus on deeper mentorship, taste, and emotional encouragement. However, a genuine hazard lies in passive over-reliance: if students let algorithms write their essays or think on their behalf, they fall into an illusion of competence and miss the desirable difficulty that builds durable mastery.\n\nUltimately, technology works best as a mirror rather than a crutch. When schools pair AI diagnostics with live human dialogue and unaided self-testing, learners gain both unprecedented efficiency and authentic intellectual independence.'
  },
  {
    id: 'wr-13', track: 'ielts', badge: 'IELTS Task 2 · 城市与生态', targetWords: '220–260 词',
    title: 'Designing Walkable Green Cities vs. Expanding Highways',
    instruction: 'Many cities continue building wider roads to solve traffic congestion, whereas others invest in walkable neighborhoods and public greenery. Discuss both views and give your opinion.',
    suggested: ['induced demand', 'within a brief stroll', 'easing pressure on', 'urban heat islands', 'public buy-in', 'in the long run'],
    model: 'Faced with worsening commuter gridlock, city planners often debate whether to widen highways or redesign neighborhoods around walking, transit, and urban greenery. Although expanding roads can offer brief relief at specific bottlenecks, investing in walkable, green districts is overwhelmingly more effective in the long run.\n\nProponents of highway expansion reasonably note that freight trucks and outer suburbs still depend on reliable road networks. Yet decades of transport data demonstrate that wider roads quickly trigger induced demand—inviting more private cars until congestion returns within a few years. By contrast, mixed-use fifteen-minute neighborhoods place groceries, clinics, and parks within a brief stroll, slashing unnecessary car trips at the source. Simultaneously, replacing excess asphalt with native tree canopies and permeable bioswales offsets urban heat islands and eases pressure on storm drains.\n\nTo secure strong public buy-in, councils must pair walkable zoning with reliable transit and affordable housing—creating quieter, healthier cities built around people rather than exhaust pipes.'
  },
  {
    id: 'wr-14', track: 'ielts', badge: 'IELTS Task 2 · 专注与慢功夫', targetWords: '220–260 词',
    title: 'Instant Convenience and Youth Attention Spans',
    instruction: 'Many argue that fast digital platforms have weakened young people’s patience and ability to focus deeply. What are the causes, and what practical measures can address this?',
    suggested: ['attention residue', 'skim surfaces', 'carving out uninterrupted blocks', 'a prerequisite for', 'deliberate boundaries'],
    model: 'Concern is mounting among educators and parents that today’s youth struggle to sustain focus on complex books or long-term crafts. This erosion stems primarily from two forces: algorithmic platforms engineered to maximize constant notifications, and a culture of instant digital convenience that shrinks everyday tolerance for delay.\n\nFrequent task-switching leaves an attention residue that lingers long after screens are locked, training young brains to skim surfaces rather than sink into sustained reasoning. Addressing this trend requires practical structural habits rather than blanket bans. At school, dedicating daily phone-free reading blocks and small-group seminars rebuilds cognitive stamina through active dialogue. At home and personally, turning off non-essential alerts and carving out forty-five-minute deep-work intervals restores a calm rhythm of effort.\n\nProtecting sustained attention is far from nostalgic resistance to progress; it remains a fundamental prerequisite for original thinking and lifelong mastery.'
  },
  {
    id: 'wr-15', track: 'cet6', badge: 'CET-6 作文 · 主动学习', targetWords: '150–190 词',
    title: 'Why Self-Testing Outperforms Passive Rereading',
    instruction: 'Directions: Write an essay on the importance of active recall over passive repetition in university study (150–200 words).',
    suggested: ['illusion of competence', 'desirable difficulty', 'cements long-term retention', 'spaced self-quizzes', 'shifts from passive to active'],
    model: 'Walking through any university library before final exams, one sees countless students highlighting textbooks in bright neon and rereading notes line by line. Although this routine feels diligent, cognitive research demonstrates that active self-testing consistently outperforms passive repetition.\n\nThe main flaw of rereading is the illusion of competence: recognizing familiar sentences on paper masks an inability to reconstruct them unaided under exam pressure. By contrast, closing the book and explaining key arguments in one’s own words introduces desirable difficulty—the mild mental effort that strengthens neural retrieval paths and cements durable long-term retention. Spacing brief self-quizzes across several days rather than relying on one exhausting cram session also lowers test anxiety noticeably.\n\nAs university learners, shifting from passive highlighting to structured active recall turns the exact same study hours into far deeper, lasting understanding.'
  },
  {
    id: 'wr-16', track: 'cet6', badge: 'CET-6 作文 · 数字文保', targetWords: '150–190 词',
    title: 'Balancing Cultural Preservation with Open Digital Access',
    instruction: 'Directions: Write an essay discussing how digital technology helps museums protect fragile relics while widening public access.',
    suggested: ['faced a stubborn dilemma', 'high-resolution archiving', 'confined to a handful of', 'far from replacing', 'spark genuine curiosity'],
    model: 'For centuries, museum curators faced a stubborn dilemma: displaying fragile manuscripts and ancient artifacts educated the public, yet light and handling steadily accelerated their decay. Today, high-resolution 3D scanning and open digital archives offer an inspiring resolution.\n\nBy capturing microscopic brushwork and faded inscriptions digitally, institutions allow scholars across continents to study priceless relics without transporting vulnerable originals. Equally important, online collections democratize cultural heritage once confined to a handful of capital cities, enabling students in remote towns to explore global masterpieces interactively. Far from replacing physical museum visits, these vivid digital previews frequently spark the curiosity that draws younger generations through gallery doors.\n\nThoughtfully deployed, digital archiving safeguards our fragile past while keeping its stories vibrantly alive for the future.'
  },
  {
    id: 'wr-17', track: 'cet6', badge: 'CET-6 作文 · 团队效率', targetWords: '150–190 词',
    title: 'Cutting Unnecessary Meetings to Protect Deep Work',
    instruction: 'Directions: Write an essay explaining why modern teams should replace routine status meetings with concise written updates.',
    suggested: ['hopping between status meetings', 'uninterrupted blocks', 'clarifies muddy thinking', 'remains indispensable', 'reserving live energy for'],
    model: 'In many modern workplaces and student teams, calendars are so packed with back-to-back status calls that little time remains for actual creative execution. Replacing routine updates with concise written memos is a simple shift that dramatically elevates team output.\n\nFirst, trimming unnecessary meetings frees up uninterrupted blocks for high-value deep work—whether coding, writing, or rehearsing. Second, putting proposals on paper clarifies muddy thinking immediately, exposing weak assumptions before an entire group wastes an hour debating them. Of course, live dialogue remains indispensable for complex brainstorming, resolving conflicts, and offering empathetic feedback.\n\nThe goal is not to abolish conversation altogether, but to reserve everyone’s precious live energy for discussions that truly deserve real-time collaboration.'
  },
  {
    id: 'wr-18', track: 'cet6', badge: 'CET-6 作文 · 科学作息', targetWords: '150–190 词',
    title: 'Why Consistent Sleep Beats Midnight Cramming',
    instruction: 'Directions: Write an essay persuading college students to abandon chronic late-night cramming in favor of consistent sleep and morning light habits.',
    suggested: ['overlooking what happens', 'anchors the body clock', 'consolidates complex skills', 'lift afternoon alertness', 'consistency outperforms'],
    model: 'On many college campuses, staying awake past two in the morning is mistakenly worn as a badge of dedication. Yet mounting sleep research proves that chronic sleep deprivation quietly undermines the very memory and concentration students hope to boost.\n\nDuring deep sleep, the brain actively consolidates complex skills and weaves newly studied concepts into long-term memory; cutting sleep short interrupts that essential overnight processing. Fortunately, rebuilding a steady rhythm begins with simple daily anchors. Stepping into outdoor natural daylight for ten minutes soon after waking sets the internal clock and lifts afternoon alertness far more reliably than extra caffeine, while dimming screens thirty minutes before bed eases mental wind-down.\n\nUltimately, steady daily focus paired with restorative sleep outperforms heroic midnight cramming every single time.'
  }
];
