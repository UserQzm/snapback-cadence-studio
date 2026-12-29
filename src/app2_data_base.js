    const TRACK_META = {
      competition: { label: '国际赛事与海外沟通', short: '国际赛事', cls: 'tb-competition' },
      ielts: { label: '雅思 IELTS', short: 'IELTS', cls: 'tb-ielts' },
      cet6: { label: '六级 CET-6', short: 'CET-6', cls: 'tb-cet6' },
      custom: { label: '自定义语料', short: '自定义', cls: 'tb-custom' }
    };

    const COUNTERMEASURES = {
      competition: [
        { pain: '痛点 1：赛后英文采访大脑空白、只能说 "I feel very happy"', fix: '对策：用「印象切入 + 声学细节 + 情感联结」三段式模板，配合后台专访精听与实战追问。', action: '去练赛后专访模拟', nav: { tab: 'speaking', smode: 'roleplay', scenarioId: 'sc-comp-press' } },
        { pain: '痛点 2：海外报到、练琴房调度与调律沟通听不懂快语速', fix: '对策：专攻海外场馆报到、琴键触感/踏板/声学反馈高频词与连读盲测。', action: '去练海外场馆精听', nav: { tab: 'listening', track: 'competition', materialId: 'mat-comp-3' } },
        { pain: '痛点 3：大师课/评委点评时，不知如何专业回应音乐处理', fix: '对策：掌握 phrasing / rubato / voicing / texture 等精准音乐英语与礼貌追问句型。', action: '去练大师课问答', nav: { tab: 'speaking', smode: 'roleplay', scenarioId: 'sc-comp-jury' } },
        { pain: '痛点 4：英文演出简历、曲目单说明与联系组委会邮件显生硬', fix: '对策：在读写工坊练习正式海外赛事沟通邮件与艺术家陈述升格。', action: '去练赛事英文写作', nav: { tab: 'rw', rwmode: 'writing', writeId: 'wr-comp-email' } }
      ],
      ielts: [
        { pain: '痛点 1：雅思口语 Part 2 两分钟说不满、卡顿且重复词多', fix: '对策：开启内置 1m准备 + 2m陈述倒计时器 + 构思草稿纸 + 必用语块任务条。', action: '开启 Part 2/3 计时模拟', nav: { tab: 'speaking', smode: 'roleplay', scenarioId: 'sc-ielts-part2' } },
        { pain: '痛点 2：雅思听力 Sec 1–4 经常漏掉转折改口与同义替换', fix: '对策：精听 4 篇覆盖 Sec 1 到 Sec 4 的实战语料，专挖“改口陷阱与强转折词”。', action: '去练雅思听力对策', nav: { tab: 'listening', track: 'ielts', materialId: 'mat-ielts-1' } },
        { pain: '痛点 3：中式英语直译拉低 Lexical Resource 到 6.0 瓶颈', fix: '对策：刷完 18 组「Chinglish → Band 8」急救对比卡，先自改再对照入库。', action: '进入中式表达急救室', nav: { tab: 'speaking', smode: 'upgrade' } },
        { pain: '痛点 4：阅读定位慢、Task 2 论证空泛缺乏学术衔接', fix: '对策：在读写工坊练长难句主干拆解、真题 TFNG 定位与四维批改。', action: '进入雅思读写工坊', nav: { tab: 'rw', rwmode: 'reading' } }
      ],
      cet6: [
        { pain: '痛点 1：六级听力新闻与讲座语速快、开头 2 句没听清全篇崩盘', fix: '对策：针对六级新闻导语与科普讲座做 1.2× 倍速盲听 + 高频学术词挖空听写。', action: '去练六级讲座精听', nav: { tab: 'listening', track: 'cet6', materialId: 'mat-cet6-1' } },
        { pain: '痛点 2：连读/弱读导致认识的六级词根本听不出来', fix: '对策：打开「连读盲测专场」，用正常速盲听 vs 慢速拆解把 10 类吞音听透。', action: '打开连读盲测专场', nav: { tab: 'listening', openPhonetics: true } },
        { pain: '痛点 3：六级口语 90 秒个人陈述缺乏框架、容易提前冷场', fix: '对策：使用 90 秒倒计时 + 六级讨论搭档模拟，练熟「总-分-转折-结」结构。', action: '去练六级口语 90s', nav: { tab: 'speaking', smode: 'roleplay', scenarioId: 'sc-cet6-debate' } },
        { pain: '痛点 4：六级段落翻译习惯逐字硬译，长句语序混乱', fix: '对策：在读写工坊练 2 道六级文化科技段落翻译，对照地道重组译文。', action: '去练六级段落翻译', nav: { tab: 'rw', rwmode: 'writing', writeId: 'wr-cet6-trans' } }
      ]
    };

    // 10 Phonetics Connected-Speech Blind Drills
    const PHONETICS_DRILLS = [
      { id: 'phn-1', title: '辅音+元音连读 (Linking)', phrase: 'walk away feeling an electric hush', ipa: 'walk‿away | an‿electric‿hush', tip: '前词尾辅音直接滑向后词首元音，听起来像 "waw-ka-way"。' },
      { id: 'phn-2', title: '弱读与虚词缩音 (Weak Forms)', phrase: 'in the heat of the moment', ipa: 'in ðə heat‿əv ðə moment', tip: 'of 常弱读为 /əv/ 甚至 /ə/，不要等听到清晰的 /ɒf/。' },
      { id: 'phn-3', title: '失去爆破 (Incomplete Plosion)', phrase: 'strike a delicate balance between', ipa: 'delicate(t弱) balance(ce) between', tip: 't/d/k/g 后接辅音时只做口型不爆破，听写时极易漏掉词尾。' },
      { id: 'phn-4', title: '同化音变 (Assimilation)', phrase: 'what did you think of the acoustics', ipa: 'what did‿you → /ˈwɒdʒuː/', tip: 'did you / would you 在自然访谈和雅思对话中常合并成 /dʒu/。' },
      { id: 'phn-5', title: '美音闪音 Flap T', phrase: 'a better acoustic setting in the city', ipa: 'better /ˈbedər/ | city /ˈsɪdi/', tip: '两个元音间的 t 常浊化轻弹成类似 d 的音，六级美音听力最高频。' },
      { id: 'phn-6', title: '长难词重音移位 (Stress Shift)', phrase: 'unprecedented accessibility and resilience', ipa: 'un-PRE-ce-den-ted | ac-ces-si-BI-li-ty', tip: '听写学术长词时，先抓重读音节骨架，再靠词缀补齐拼写。' },
      { id: 'phn-7', title: 'H 击穿省略 (H-Dropping)', phrase: 'tell him I adjusted his pedaling', ipa: 'tell‿im | adjusted‿is pedaling', tip: '非重读代词 him/her/his 在快速语流中常省略首音 /h/。' },
      { id: 'phn-8', title: '元音插入 /j/ 与 /w/ 滑音', phrase: 'go ahead and see it clearly', ipa: 'go‿w‿ahead | see‿j‿it', tip: '两个元音相连时母语者自然插入轻微 /w/ 或 /j/ 滑音保持连贯。' },
      { id: 'phn-9', title: '缩略否定词辨听 (Contractions)', phrase: 'you shouldn’t have rushed the cadence', ipa: 'shouldn’t‿have → /ˈʃʊdəntəv/', tip: '情态动词+not+have 经常压成一团，关键靠重读的 n 音判断否定。' },
      { id: 'phn-10', title: '爆破连词 /nd/ 弱化', phrase: 'tone color and harmonic momentum', ipa: 'color‿ən harmonic momentum', tip: 'and 在名词短语之间常只发 /ən/ 或鼻音 /n/，别误听成一个音节。' }
    ];

    // 12 Curated Listening Materials (All Original Verbatim Preserved)
    const DEFAULT_MATERIALS = [
      {
        id: 'mat-comp-1', track: 'competition', level: 'C1 · 赛后专访',
        title: 'Backstage Interview: Interpreting Impressionism Onstage',
        subtitle: '国际钢琴赛后专访：谈德彪西音色控制、舞台紧张感与个人诠释',
        strategy: '注意采访者高频引导句 What strikes me most，以及将抽象情绪具象化的表达 channel adrenaline into listening。',
        question: 'How does the pianist handle stage nerves before stepping onto the competition stage?',
        options: ['By blocking out the audience and speeding up the tempo', 'By channeling adrenaline into deeper acoustic listening and phrasing', 'By repeating technical scales loudly backstage'],
        answerIdx: 1,
        sentences: [
          { en: 'What strikes me most about playing in a major international competition is how quickly you have to acclimatize to the hall.', zh: '参加大型国际比赛最触动我的一点，是你必须极快地适应音乐厅的声学环境。', phonetic: 'what strikes‿me most | acclimatize‿to (/tə/) the hall', blanks: ['strikes', 'acclimatize'], phrases: [{ text: 'what strikes me most', phonetic: '/wɒt straɪks miː məʊst/', meaning: '最令我触动/印象深刻的是', tip: '赛后采访与雅思口语的高级开场句' }, { text: 'acclimatize to the hall', phonetic: '/əˈklaɪmətaɪz tuː ðə hɔːl/', meaning: '适应音乐厅声学环境', tip: '比 get used to 更精准地道' }] },
          { en: 'When you walk onstage, you try to strike a delicate balance between structural clarity and spontaneous color.', zh: '走上舞台时，你会努力在结构清晰度与即兴音色变化之间找到微妙的平衡。', phonetic: 'strike‿a delicate balance | spontaneous color', blanks: ['delicate', 'spontaneous'], phrases: [{ text: 'strike a delicate balance', phonetic: '/straɪk ə ˈdelɪkət ˈbæləns/', meaning: '达成微妙的平衡', tip: '赛事采访、雅思与六级通用王牌短语' }] },
          { en: 'Of course, nerves are inevitable, but I try to channel that adrenaline into listening more deeply to the resonance.', zh: '紧张当然不可避免，但我会试着把肾上腺素转化为对共鸣更专注的倾听。', phonetic: 'channel that‿adrenaline into | resonance', blanks: ['inevitable', 'channel'], phrases: [{ text: 'channel that adrenaline into', phonetic: '/ˈtʃænəl ðæt əˈdrenəlɪn ˈɪntuː/', meaning: '将紧张/肾上腺素转化为……', tip: 'channel A into B 极适合描述抗压心态' }] },
          { en: 'In the heat of the moment, a great acoustic space actually invites you to take creative risks.', zh: '在演奏的当下，出色的声学空间反而会邀请你去尝试富有创造力的冒险。', phonetic: 'in the heat‿of the moment | take creative risks', blanks: ['moment', 'creative'], phrases: [{ text: 'in the heat of the moment', phonetic: '/ɪn ðə hiːt əv ðə ˈməʊmənt/', meaning: '在临场当下那一刻', tip: '描述舞台即兴反应的母语级表达' }] },
          { en: 'Ultimately, I hope the jury and the audience walk away feeling a genuine human connection rather than mere technical polish.', zh: '归根结底，我希望评委和观众离开时感受到的是真诚的情感联结，而不仅仅是技术上的完美。', phonetic: 'walk‿away feeling | mere technical polish', blanks: ['genuine', 'polish'], phrases: [{ text: 'walk away feeling', phonetic: '/wɔːk əˈweɪ ˈfiːlɪŋ/', meaning: '（听完后）带着某种感受离开', tip: '访谈收尾升华神句' }] }
        ]
      },
      {
        id: 'mat-comp-2', track: 'competition', level: 'C1 · 大师课与评委问答',
        title: 'Masterclass Dialogue: Phrasing, Rubato & Jury Feedback',
        subtitle: '海外大师课与评委交流：探讨呼吸感、弹性节奏与织体通透度',
        strategy: '重点捕捉音乐术语在口语中的自然动词搭配（hold back / lean into / project effortlessly / keep transparent）。',
        question: 'What did the professor suggest regarding the climax of the phrase?',
        options: ['Play the climax louder from the first measure', 'Hold back a fraction before the peak so the arrival feels earned', 'Avoid using the sustain pedal completely'],
        answerIdx: 1,
        sentences: [
          { en: 'Thank you so much for your insightful remarks on the pacing of the second movement.', zh: '非常感谢您对第二乐章节奏把控提出的深刻见解。', phonetic: 'thank you so much for‿your insightful remarks', blanks: ['insightful', 'pacing'], phrases: [{ text: 'insightful remarks', phonetic: '/ˈɪnsaɪtfəl rɪˈmɑːks/', meaning: '富有洞见的点评', tip: '回应评委/教授致谢时最得体的词组' }] },
          { en: 'If you hold back just a fraction before the climax, the arrival feels far more earned and inevitable.', zh: '如果你在到达高潮前稍微克制一丁点，高潮的降临就会显得水到渠成。', phonetic: 'hold back just‿a fraction | far more earned', blanks: ['fraction', 'climax'], phrases: [{ text: 'hold back just a fraction', phonetic: '/həʊld bæk dʒʌst ə ˈfrækʃən/', meaning: '稍微收住/克制一点点', tip: '描述速度与张力控制非常精准' }] },
          { en: 'Try to lean into the harmonic tension without letting the pulse lose its underlying momentum.', zh: '试着向和声张力倾斜靠拢，同时不要让律动失去底层的推进感。', phonetic: 'lean‿into the harmonic tension | underlying momentum', blanks: ['harmonic', 'momentum'], phrases: [{ text: 'underlying momentum', phonetic: '/ˌʌndəˈlaɪɪŋ məʊˈmentəm/', meaning: '内在推进力/底层动势', tip: '音乐与学术讨论双栖高分词' }] },
          { en: 'I noticed the bass register projects effortlessly here, so I adjusted my pedaling to keep the texture transparent.', zh: '我注意到这里的低音声部共鸣传得很轻松，所以我调整了踏板以保持织体通透。', phonetic: 'projects‿effortlessly here | texture transparent', blanks: ['effortlessly', 'transparent'], phrases: [{ text: 'keep the texture transparent', phonetic: '/kiːp ðə ˈtekstʃə trænsˈpærənt/', meaning: '保持织体清晰通透', tip: '钢琴专业国际交流高频表达' }] }
        ]
      },
      {
        id: 'mat-comp-3', track: 'competition', level: 'B2+ · 场馆与调律沟通',
        title: 'Acoustic Rehearsal: Speaking with the Piano Technician & Stage Manager',
        subtitle: '海外参赛实景：15分钟试琴声学彩排、琴键触感反馈与调律协调',
        strategy: '实景沟通中，用柔和委婉的请求句式（Would it be possible / I was wondering if）比直接命令更易获得高效协助。',
        question: 'What specific adjustment did the contestant request from the piano technician?',
        options: ['Replacing all the bass strings before the recital', 'Softening a slightly bright upper register and checking the damper pedal', 'Moving the grand piano to a different corner of the stage'],
        answerIdx: 1,
        sentences: [
          { en: 'Excuse me, thank you for preparing the instrument—the action feels remarkably even across the middle register.', zh: '您好，非常感谢您调校这台琴——中音区的琴键手感非常均匀。', phonetic: 'the action feels remarkably even‿across', blanks: ['action', 'register'], phrases: [{ text: 'remarkably even', phonetic: '/rɪˈmɑːkəbli ˈiːvən/', meaning: '异常均匀（指触键或音色）', tip: '先肯定再提微调要求，沟通效果最好' }] },
          { en: 'Would it be possible to voice down the upper treble just slightly? It sounds a touch bright in this dry acoustic.', zh: '请问能否把高音区音色稍微调柔和一点？在这个偏干的声场里听起来略微偏亮。', phonetic: 'voice down the upper treble | a touch bright', blanks: ['treble', 'acoustic'], phrases: [{ text: 'a touch bright', phonetic: '/ə tʌtʃ braɪt/', meaning: '略微偏亮（委婉专业表达）', tip: 'a touch + adj. 比 too + adj. 更礼貌专业' }] },
          { en: 'Also, the damper pedal seems to catch a fraction high, so half-pedaling takes a bit of getting used to.', zh: '另外，延音踏板的起效点似乎略高一点点，半踏板需要稍微适应一下。', phonetic: 'catch‿a fraction high | getting used‿to', blanks: ['damper', 'half-pedaling'], phrases: [{ text: 'takes a bit of getting used to', phonetic: '/teɪks ə bɪt əv ˈɡetɪŋ juːst tuː/', meaning: '需要稍微适应一下', tip: '极自然的日常与海外交流万金油表达' }] },
          { en: 'Could we also confirm whether the warm-up room stays accessible thirty minutes prior to my semifinal slot?', zh: '我们能否顺便确认一下，半决赛上场前 30 分钟热身琴房是否保持开放？', phonetic: 'accessible thirty minutes prior‿to my slot', blanks: ['accessible', 'prior'], phrases: [{ text: 'prior to my slot', phonetic: '/ˈpraɪə tuː maɪ slɒt/', meaning: '在我的出场时段之前', tip: 'slot 指赛事排期中的个人时段' }] }
        ]
      },
      {
        id: 'mat-comp-4', track: 'competition', level: 'B2 · 海外出行与入境',
        title: 'International Arrival: Customs, Competition Invitation & Host Family',
        subtitle: '出国参赛全流程：海关入境应答、携带乐谱说明与寄宿家庭寒暄',
        strategy: '海关与接待场景最重清晰简洁：直接给出目的、停留时长与邀请函信息。',
        question: 'What is the primary purpose of the traveler’s visit according to the dialogue?',
        options: ['Attending a business conference for three months', 'Competing as an invited finalist in an international music competition', 'Visiting relatives for a holiday'],
        answerIdx: 1,
        sentences: [
          { en: 'I am here to take part in the Montreal International Piano Competition as an invited contestant.', zh: '我此次前来是作为受邀选手参加蒙特利尔国际钢琴比赛。', phonetic: 'take part‿in | invited contestant', blanks: ['invited', 'contestant'], phrases: [{ text: 'invited contestant', phonetic: '/ɪnˈvaɪtɪd kənˈtestənt/', meaning: '受邀参赛选手', tip: '海关入境直击主题的精准身份表述' }] },
          { en: 'I will be staying for two weeks, and here is my official invitation letter along with my return itinerary.', zh: '我计划停留两周，这是我的官方邀请函以及返程机票行程单。', phonetic: 'official invitation letter along‿with my itinerary', blanks: ['official', 'itinerary'], phrases: [{ text: 'return itinerary', phonetic: '/rɪˈtɜːn aɪˈtɪnərəri/', meaning: '返程行程单', tip: '注意 itinerary 重音在第二音节' }] },
          { en: 'Thank you so much for welcoming me into your home—the neighborhood feels wonderfully peaceful for practicing.', zh: '非常感谢您欢迎我入住您家——这个街区氛围非常宁静，特别适合备赛。', phonetic: 'welcoming me into your home | wonderfully peaceful', blanks: ['welcoming', 'neighborhood'], phrases: [{ text: 'welcoming me into your home', phonetic: '/ˈwelkəmɪŋ miː ˈɪntuː jɔː həʊm/', meaning: '欢迎我入住您家', tip: '欧美国际比赛常安排 Host Family' }] },
          { en: 'Please let me know what hours work best for you so my daily practice never disrupts the household.', zh: '请一定告诉我哪些时段您最方便，免得我日常练琴打扰到家人休息。', phonetic: 'what hours work best for‿you | disrupts the household', blanks: ['hours', 'disrupts'], phrases: [{ text: 'disrupts the household', phonetic: '/dɪsˈrʌpts ðə ˈhaʊshəʊld/', meaning: '打扰到家里人的日常起居', tip: '体贴得体的跨文化礼仪表达' }] }
        ]
      },
      {
        id: 'mat-ielts-1', track: 'ielts', level: 'Band 8.0 · IELTS Sec 4',
        title: 'IELTS Section 4: Urban Soundscapes & Quiet Public Spaces',
        subtitle: '雅思听力 Section 4 学术讲座：城市声景建筑与心理恢复力',
        strategy: '雅思 Sec 4 考点核心：注意逻辑因果（As a result / While）后面的抽象名词，往往是填空答案原词。',
        question: 'Why are urban planners increasingly prioritizing acoustic quiet zones?',
        options: ['Because quiet parks are cheaper than roads', 'Because chronic urban noise erodes mental resilience and cognitive recovery', 'To ban all public transit downtown'],
        answerIdx: 1,
        sentences: [
          { en: 'Rapid urbanization has proved to be a double-edged sword for modern city dwellers.', zh: '快速城市化已被证明对现代城市居民而言是一把双刃剑。', phonetic: 'proved‿to be a double-edged sword', blanks: ['urbanization', 'double-edged'], phrases: [{ text: 'a double-edged sword', phonetic: '/ə ˌdʌbəl edʒd sɔːd/', meaning: '一把双刃剑', tip: '雅思 Part 3 辩证讨论利弊的王牌语块' }] },
          { en: 'While metropolitan areas offer vibrant cultural scenes, chronic background noise quietly erodes our mental resilience.', zh: '大都市虽提供充满活力的文化生活，但长期的背景噪音正悄然消耗我们的心理韧性。', phonetic: 'vibrant cultural scenes | erodes‿our mental resilience', blanks: ['vibrant', 'resilience'], phrases: [{ text: 'erodes our mental resilience', phonetic: '/ɪˈrəʊdz ˈaʊə ˈmentəl rɪˈzɪliəns/', meaning: '消耗我们的心理韧性', tip: 'Band 8 精准动词+抽象名词搭配' }] },
          { en: 'As a result, urban planners increasingly prioritize acoustic comfort alongside visual aesthetics.', zh: '因此，城市规划者越来越将声学舒适度与视觉美学放在同等优先的位置。', phonetic: 'increasingly prioritize | alongside visual aesthetics', blanks: ['prioritize', 'aesthetics'], phrases: [{ text: 'increasingly prioritize', phonetic: '/ɪnˈkriːsɪŋli praɪˈɒrətaɪz/', meaning: '日益优先重视……', tip: '雅思大作文与 Part 3 通用高分搭配' }] },
          { en: 'Even small pocket parks with water features can deliver tangible benefits by masking traffic noise.', zh: '哪怕是带水景的小型口袋公园，也能通过掩蔽交通噪音带来实实在在的益处。', phonetic: 'deliver tangible benefits | masking traffic noise', blanks: ['tangible', 'masking'], phrases: [{ text: 'deliver tangible benefits', phonetic: '/dɪˈlɪvə ˈtændʒəbəl ˈbenɪfɪts/', meaning: '带来切实可见的益处', tip: '完美替代 bring good results' }] }
        ]
      },
      {
        id: 'mat-ielts-2', track: 'ielts', level: 'Band 8.0 · IELTS Part 2',
        title: 'IELTS Part 2 Model: A Memorable Live Performance',
        subtitle: '雅思口语 Part 2 高频事件题范本：一场久久难忘的现场演出',
        strategy: '学习如何用「时间地点铺垫 → 细节反差转折 → 感官氛围 → 价值升华」撑满 2 分钟。',
        question: 'What stood out most to the speaker about the performance?',
        options: ['The flashy lighting effects', 'The quiet vulnerability in the slow movement and the hush afterward', 'The length of the concert'],
        answerIdx: 1,
        sentences: [
          { en: 'One live performance that truly lingered in my mind took place in an intimate chamber hall last autumn.', zh: '有一场真正让我久久难忘的现场演出，发生在去年秋天一座精致的室内乐厅里。', phonetic: 'lingered‿in my mind | intimate chamber hall', blanks: ['lingered', 'intimate'], phrases: [{ text: 'lingered in my mind', phonetic: '/ˈlɪŋɡəd ɪn maɪ maɪnd/', meaning: '在我脑海中久久萦绕', tip: '比 never forget 画面感强得多' }] },
          { en: 'What really stood out to me was not the sheer virtuosity, but the quiet vulnerability in the slow movement.', zh: '真正让我眼前一亮的并不是纯粹的炫技，而是慢乐章中那种静谧的脆弱感。', phonetic: 'what really stood‿out to me | sheer virtuosity', blanks: ['stood', 'vulnerability'], phrases: [{ text: 'what really stood out to me', phonetic: '/wɒt ˈrɪəli stʊd aʊt tuː miː/', meaning: '真正令我印象突出的是……', tip: '雅思 Part 2 叙事转折高频高分句' }] },
          { en: 'For a few seconds after the final note faded, an electric hush fell over the entire hall.', zh: '在最后一个音符消散后的几秒里，一种极具感染力的寂静笼罩了整座大厅。', phonetic: 'final note faded | hush fell‿over the entire hall', blanks: ['faded', 'hush'], phrases: [{ text: 'an electric hush fell over', phonetic: '/ən ɪˈlektrɪk hʌʃ fel ˈəʊvə/', meaning: '一种极具感染力的寂静笼罩了……', tip: 'Band 8.5 感官描写高分语块' }] },
          { en: 'Experiences like that remind me why live art remains irreplaceable even in an age of high-definition streaming.', zh: '这样的体验提醒着我，即便在高清流媒体时代，现场艺术依然无可替代。', phonetic: 'remains‿irreplaceable even in‿an age of', blanks: ['irreplaceable', 'streaming'], phrases: [{ text: 'remains irreplaceable', phonetic: '/rɪˈmeɪnz ˌɪrɪˈpleɪsəbəl/', meaning: '依然无可替代', tip: '极佳的 Part 2 结尾升华表达' }] }
        ]
      },
      {
        id: 'mat-ielts-3', track: 'ielts', level: 'Band 7.5 · IELTS Sec 1',
        title: 'IELTS Section 1 Trap Drill: Booking a Studio & Schedule Changes',
        subtitle: '雅思听力 Section 1 必考“改口陷阱”：预约录音棚、日期与费用修正',
        strategy: 'Sec 1 最高频失分点：先报时间/价格，紧接着用 Actually / Oh wait 改口！盯紧转折后的最终信息。',
        question: 'When and at what rate did the speaker finally confirm the studio booking?',
        options: ['Tuesday afternoon at £45 per hour', 'Thursday morning at £38 per hour with the student discount', 'Friday evening for free'],
        answerIdx: 1,
        sentences: [
          { en: 'I originally hoped to reserve Studio B for Tuesday afternoon, actually wait—my rehearsal was moved, so Thursday morning works much better.', zh: '我原本想预约周二下午的 B 号棚，哦等等——我的彩排改期了，所以周四上午更合适。', phonetic: 'actually wait | Thursday morning works much better', blanks: ['originally', 'rehearsal'], phrases: [{ text: 'works much better', phonetic: '/wɜːks mʌtʃ ˈbetə/', meaning: '（时间/方案）合适得多', tip: '预约改期场景最高频母语表达' }] },
          { en: 'The standard hourly rate is forty-five pounds, though full-time conservatory students qualify for a reduced fee of thirty-eight.', zh: '标准时薪是 45 英镑，不过全日制音乐学院学生有资格享受 38 英镑的优惠价。', phonetic: 'qualify for‿a reduced fee of thirty-eight', blanks: ['standard', 'qualify'], phrases: [{ text: 'qualify for a reduced fee', phonetic: '/ˈkwɒlɪfaɪ fɔːr ə rɪˈdjuːst fiː/', meaning: '符合优惠减免资格', tip: '雅思 Sec 1 费用题高频同义替换' }] },
          { en: 'Please note that cancellations require at least twenty-four hours notice to avoid forfeiting the deposit.', zh: '请注意取消预约至少需提前 24 小时通知，以免没收押金。', phonetic: 'avoid forfeiting the deposit', blanks: ['cancellations', 'deposit'], phrases: [{ text: 'forfeiting the deposit', phonetic: '/ˈfɔːfɪtɪŋ ðə dɪˈpɒzɪt/', meaning: '损失/没收押金', tip: '租房、订棚、海外酒店高频实用词' }] }
        ]
      },
      {
        id: 'mat-ielts-4', track: 'ielts', level: 'Band 8.0 · IELTS Sec 3',
        title: 'IELTS Section 3: Academic Tutorial on Music Psychology Research',
        subtitle: '雅思听力 Section 3 学术讨论：导师与学生讨论论文样本量与研究方法',
        strategy: 'Sec 3 核心考点是“双方态度是否达成一致”——注意否定前缀与委婉反驳。',
        question: 'What flaw did the tutor identify in the student’s initial research proposal?',
        options: ['The bibliography was too long', 'The sample size was too narrow to draw generalizable conclusions', 'The research topic had already been banned'],
        answerIdx: 1,
        sentences: [
          { en: 'Your literature review is remarkably thorough, yet the proposed sample size seems too narrow to yield generalizable findings.', zh: '你的文献综述非常扎实，但拟定的样本量似乎过窄，难以得出可推广的结论。', phonetic: 'remarkably thorough | yield generalizable findings', blanks: ['thorough', 'generalizable'], phrases: [{ text: 'yield generalizable findings', phonetic: '/jiːld ˌdʒenrəlaɪzəbəl ˈfaɪndɪŋz/', meaning: '得出可推广的研究结论', tip: '学术英语与雅思 Sec 3 顶级高频搭配' }] },
          { en: 'I see where you are coming from, so perhaps I could combine qualitative interviews with quantitative listening tests.', zh: '我明白您的意思，那或许我可以将定性访谈与定量听觉测试结合起来。', phonetic: 'see where‿you are coming from | qualitative interviews', blanks: ['qualitative', 'quantitative'], phrases: [{ text: 'I see where you are coming from', phonetic: '/aɪ siː weə juː ɑː ˈkʌmɪŋ frɒm/', meaning: '我理解你的出发点/意思', tip: '口语协商、导师沟通与雅思讨论万能回应' }] },
          { en: 'That mixed-methods approach would certainly strengthen the validity of your dissertation without stretching the deadline.', zh: '那种混合研究方法肯定能增强你论文的效度，同时又不至于拖延截止日期。', phonetic: 'strengthen the validity | stretching the deadline', blanks: ['validity', 'deadline'], phrases: [{ text: 'strengthen the validity', phonetic: '/ˈstreŋθən ðə vəˈlɪdəti/', meaning: '增强（研究的）效度与说服力', tip: '论文答辩与学术讨论高频词' }] }
        ]
      },
      {
        id: 'mat-cet6-1', track: 'cet6', level: 'CET-6 · 科普讲座',
        title: 'CET-6 Lecture: Why Deliberate Practice Outweighs Mere Repetition',
        subtitle: '六级听力讲座高频主题：刻意练习、瓶颈期突破与即时反馈闭环',
        strategy: '六级讲座必考“破旧立新”结构：第一句抛出常见误区（assumed），第二句用 However 反转引出真正主旨。',
        question: 'Why do learners hit a plateau despite logging thousands of hours?',
        options: ['Because they start too late in life', 'Because mindless repetition lacks targeted feedback loops', 'Because short breaks ruin concentration'],
        answerIdx: 1,
        sentences: [
          { en: 'For decades, people assumed that simply logging ten thousand hours would automatically guarantee mastery.', zh: '几十年来，人们一直以为只要机械地凑满一万小时，就能自动保证精通。', phonetic: 'assumed that simply logging | automatically guarantee', blanks: ['assumed', 'guarantee'], phrases: [{ text: 'automatically guarantee mastery', phonetic: '/ˌɔːtəˈmætɪkli ˌɡærənˈtiː ˈmɑːstəri/', meaning: '自动保证精通', tip: '六级听力破除误区常见句式' }] },
          { en: 'However, cognitive research reveals that mindless repetition often causes learners to hit a plateau surprisingly early.', zh: '然而认知研究表明，盲目重复往往会让学习者出人意料地早早遭遇瓶颈期。', phonetic: 'mindless repetition | hit‿a plateau', blanks: ['cognitive', 'plateau'], phrases: [{ text: 'hit a plateau', phonetic: '/hɪt ə ˈplætəʊ/', meaning: '遭遇瓶颈期/停滞不前', tip: '六级与雅思学习类王牌表达' }] },
          { en: 'What truly drives improvement is deliberate practice anchored by immediate feedback loops.', zh: '真正驱动进步的，是以即时反馈闭环为支撑的刻意练习。', phonetic: 'deliberate practice anchored‿by immediate feedback', blanks: ['deliberate', 'immediate'], phrases: [{ text: 'immediate feedback loops', phonetic: '/ɪˈmiːdiət ˈfiːdbæk luːps/', meaning: '即时反馈闭环', tip: '高频效率与科研表达' }] },
          { en: 'In short, focused problem-solving consistently outweighs sheer hours spent on autopilot.', zh: '简而言之，专注解决具体问题始终胜过处于“自动驾驶”状态下的纯粹耗时长。', phonetic: 'consistently outweighs sheer hours | spent‿on autopilot', blanks: ['outweighs', 'autopilot'], phrases: [{ text: 'outweighs sheer hours', phonetic: '/aʊtˈweɪz ʃɪə ˈaʊəz/', meaning: '胜过纯粹的时间堆砌', tip: 'outweigh 为六级核心对比动词' }] }
        ]
      },
      {
        id: 'mat-cet6-2', track: 'cet6', level: 'CET-6 · 文化新闻',
        title: 'CET-6 News: Cross-Cultural Arts Exchange in a Connected World',
        subtitle: '六级新闻听力：数字档案馆、跨洲艺术协作与历史语境保护',
        strategy: '六级新闻首句即导语（Lead），必出第一题答案；Yet / Scholars caution 之后常出第二题态度题。',
        question: 'What caution do scholars raise about instant digital cultural exposure?',
        options: ['It makes travel tickets too expensive', 'It should not come at the expense of deep historical context', 'It prevents museums from opening on weekends'],
        answerIdx: 1,
        sentences: [
          { en: 'International festivals and digital archives have brought unprecedented accessibility to classical traditions worldwide.', zh: '国际艺术节与数字档案馆为世界各地的古典传统带来了前所未有的可及性。', phonetic: 'brought‿unprecedented accessibility', blanks: ['unprecedented', 'accessibility'], phrases: [{ text: 'unprecedented accessibility', phonetic: '/ʌnˈpresɪdentɪd əkˌsesəˈbɪləti/', meaning: '前所未有的可及性', tip: '六级新闻最高频词 unprecedented' }] },
          { en: 'Young artists today can easily bridge cultural divides by collaborating across continents in real time.', zh: '如今的青年艺术家可以通过跨洲实时合作轻松弥合文化隔阂。', phonetic: 'bridge cultural divides | collaborating‿across', blanks: ['divides', 'collaborating'], phrases: [{ text: 'bridge cultural divides', phonetic: '/brɪdʒ ˈkʌltʃərəl dɪˈvaɪdz/', meaning: '弥合文化隔阂', tip: '六级翻译与作文王牌搭配' }] },
          { en: 'Yet scholars caution that instant exposure should not come at the expense of deep historical context.', zh: '但学者们提醒，即时接触不应以牺牲深厚的历史语境为代价。', phonetic: 'come‿at the expense of deep context', blanks: ['caution', 'expense'], phrases: [{ text: 'at the expense of', phonetic: '/æt ði ɪkˈspens əv/', meaning: '以……为代价', tip: '六级与雅思必背转折短语' }] },
          { en: 'Meaningful dialogue still requires patience, curiosity, and a willingness to listen beyond surface impressions.', zh: '有意义的对话依然需要耐心、好奇心，以及超越表层印象去倾听的意愿。', phonetic: 'listen beyond surface impressions', blanks: ['curiosity', 'impressions'], phrases: [{ text: 'listen beyond surface impressions', phonetic: '/ˈlɪsən bɪˈjɒnd ˈsɜːfɪs ɪmˈpreʃənz/', meaning: '超越表层印象去倾听', tip: '人文议论文高分表达' }] }
        ]
      },
      {
        id: 'mat-cet6-3', track: 'cet6', level: 'CET-6 · 长对话',
        title: 'CET-6 Long Conversation: Managing Burnout & Peak Performance',
        subtitle: '六级长对话高频场景：探讨长期高压备赛/备考下的精力管理与微休息',
        strategy: '六级长对话常考“第二说话人的建议或反转观点”，听清 Actually / Turns out 后的核心动作。',
        question: 'What strategy helped the speaker recover focus during intense preparation?',
        options: ['Studying late into the night with extra coffee', 'Scheduling brief acoustic breaks away from screens every 50 minutes', 'Skipping all practice sessions for two weeks'],
        answerIdx: 1,
        sentences: [
          { en: 'I used to push through four straight hours of practice, only to realize my retention dropped sharply after the first hour.', zh: '我以前总习惯一口气硬撑四个小时练习，结果才发现一小时后记忆留存率就断崖式下跌。', phonetic: 'push through four straight hours | retention dropped sharply', blanks: ['retention', 'sharply'], phrases: [{ text: 'push through', phonetic: '/pʊʃ θruː/', meaning: '咬牙硬撑过去', tip: '口语描述高强度备考/练琴极地道' }] },
          { en: 'Turns out, strategic ten-minute breaks away from screens allow the brain to consolidate complex motor patterns.', zh: '事实证明，远离屏幕的策略性十分钟休息能让大脑巩固复杂的动作记忆。', phonetic: 'turns‿out | consolidate complex motor patterns', blanks: ['strategic', 'consolidate'], phrases: [{ text: 'consolidate complex patterns', phonetic: '/kənˈsɒlɪdeɪt ˈkɒmpleks ˈpætənz/', meaning: '巩固复杂（动作/记忆）模式', tip: '六级科技/心理学核心高频词' }] },
          { en: 'Ever since I adopted energy-based scheduling, my output has become noticeably more sustainable.', zh: '自从我改按精力状态安排任务量，我的产出明显变得更可持续了。', phonetic: 'energy-based scheduling | noticeably more sustainable', blanks: ['adopted', 'sustainable'], phrases: [{ text: 'noticeably more sustainable', phonetic: '/ˈnəʊtɪsəbli mɔː səˈsteɪnəbəl/', meaning: '明显更具可持续性', tip: '六级作文双料高频词' }] }
        ]
      },
      {
        id: 'mat-cet6-4', track: 'cet6', level: 'CET-6 · 科技与社会',
        title: 'CET-6 Passage: AI Companions vs. Authentic Human Mentorship',
        subtitle: '六级高频科技话题：人工智能辅助学习与真实导师指导的边界',
        strategy: '六级科技文常采用“肯定工具效率 + 强调人类不可替代性”的平衡立场。',
        question: 'Where does AI excel compared with human mentors according to the passage?',
        options: ['Providing emotional empathy on stage', 'Offering tireless, on-demand volume and instant pattern diagnostics', 'Replacing live juries in international competitions'],
        answerIdx: 1,
        sentences: [
          { en: 'Artificial intelligence excels at providing tireless, on-demand feedback and identifying subtle grammatical habits.', zh: '人工智能擅长提供不知疲倦的按需反馈，并精准识别细微的语法习惯。', phonetic: 'excels‿at providing tireless | subtle grammatical habits', blanks: ['excels', 'subtle'], phrases: [{ text: 'excels at', phonetic: '/ɪkˈselz æt/', meaning: '在……方面尤为擅长', tip: '比 is very good at 更具学术高级感' }] },
          { en: 'Nevertheless, automated systems still fall short of the nuanced artistic intuition a seasoned mentor provides.', zh: '然而，自动化系统仍不及资深导师所具备的细腻艺术直觉。', phonetic: 'fall short‿of the nuanced intuition | seasoned mentor', blanks: ['nuanced', 'seasoned'], phrases: [{ text: 'fall short of', phonetic: '/fɔːl ʃɔːt əv/', meaning: '达不到 / 欠缺……', tip: '六级与雅思对比论证黄金短语' }] },
          { en: 'The smartest learners therefore treat technology as a daily sparring partner rather than a substitute for human wisdom.', zh: '因此，最聪明的学习者把技术当作每日陪练，而不是人类智慧的替代品。', phonetic: 'daily sparring partner | substitute for human wisdom', blanks: ['sparring', 'substitute'], phrases: [{ text: 'a daily sparring partner', phonetic: '/ə ˈdeɪli ˈspɑːrɪŋ ˈpɑːtnə/', meaning: '每日对练搭档/陪练', tip: '极具画面感的母语级比喻' }] }
        ]
      }
    ];

    // 8 Speaking Scenarios (All Original Preserved)
    const SCENARIOS = [
      { id: 'sc-comp-press', track: 'competition', title: '国际赛事 · 赛后媒体深访', role: '记者 Claire · Classical Music Review', opener: 'Congratulations on an unforgettable recital tonight! What struck you most about the acoustics of this hall, and how did you shape your interpretation in the heat of the moment?', followups: ['That is fascinating. When you walk onstage in a high-stakes round, how do you strike a delicate balance between structural clarity and spontaneous emotion?', 'Many audiences were moved by the slow movement. What helps you channel stage adrenaline into deeper listening rather than tension?', 'Looking back at tonight, what lasting impression do you hope the jury and audience walk away feeling?'], hints: ['What strikes me most about this hall is how warmly the bass register resonates.', 'I always try to strike a delicate balance between architectural clarity and spontaneous color.', 'Rather than fighting nerves, I channel that adrenaline into listening more deeply to every phrase.'] },
      { id: 'sc-comp-jury', track: 'competition', title: '国际大师课 · 评委专业问答', role: '评委主席 Prof. Laurent (Montreal)', opener: 'Bravo on your Debussy and Scriabin set. I noticed you took a daringly spacious tempo in the middle section—could you share your artistic reasoning behind that pacing choice?', followups: ['Interesting perspective. In a brighter concert hall like this one, how did you adapt your pedaling to keep the texture transparent?', 'If you had one extra rehearsal before the final round, which passage would you refine most carefully, and why?', 'Thank you for sharing—what do you hope to explore next in your repertoire after this competition?'], hints: ['Thank you for your insightful remarks—I held back a fraction before the climax so the arrival felt more earned.', 'Because the bass register projects effortlessly here, I adjusted my half-pedaling to keep the texture transparent.', 'I wanted to lean into the harmonic tension without letting the underlying momentum stall.'] },
      { id: 'sc-comp-venue', track: 'competition', title: '海外参赛 · 试琴与调律应急沟通', role: '舞台经理 Marcus · 赛事组委会', opener: 'Welcome to the stage acoustic check! You have fifteen minutes on the concert grand before your semifinal tomorrow. How does the keyboard action feel, and is there anything our technician should adjust?', followups: ['I have noted that for our head technician right away. Would you also like us to adjust the bench height or stage lighting before tomorrow’s slot?', 'Understood. Regarding your warm-up schedule, would you prefer a quiet room 45 minutes prior to your performance?', 'Everything is logged in your contestant profile. Do you have any logistical questions about shuttle times or badge access?'], hints: ['The action feels remarkably even across the middle register, though the upper treble sounds a touch bright.', 'Could we check the damper pedal? It catches a fraction high and takes a bit of getting used to.', 'I would love a quiet warm-up room 45 minutes prior to my semifinal slot so I can stay centered.'] },
      { id: 'sc-comp-host', track: 'competition', title: '海外出行 · 海关入境与寄宿家庭', role: '入境官 & Host Family 接待', opener: 'Good afternoon. What is the purpose of your visit, how long will you be staying, and where will you be accommodated during your trip?', followups: ['Everything looks completely in order—best of luck in the competition! Now imagine you just arrived at your host family’s home: how would you greet them and ask politely about practice hours?', 'They say you are welcome to practice anytime between 9 AM and 8 PM. How would you express your appreciation and mention your rehearsal schedule?', 'Wonderful! Before heading to rest, how would you ask for quick local advice on grabbing a light meal or taking transit to the hall?'], hints: ['I am here as an invited contestant for an international piano competition, staying for two weeks with my official invitation letter.', 'Thank you so much for welcoming me into your home—please let me know what hours work best so my practice never disrupts the household.', 'Could you recommend the quickest transit route to the concert hall tomorrow morning?'] },
      { id: 'sc-ielts-part2', track: 'ielts', title: '雅思口语 Part 2 & 3 · 艺术与现场演出', role: '考官 Dr. Bennett (IELTS UK)', opener: 'Let us begin Part 2. Describe a memorable live performance or cultural event you attended. You may use the 2-minute timer on the left to deliver your full response, or jump straight in!', followups: ['Thank you. Moving to Part 3: do you think high-definition streaming will eventually make live concert halls obsolete?', 'Some argue that technology is a double-edged sword for young artists. How far do you agree with that statement?', 'Finally, why do you think governments should fund quiet cultural spaces in rapidly growing cities?'], hints: ['One live performance that truly lingered in my mind took place in an intimate hall last autumn.', 'What really stood out to me was not the sheer virtuosity, but the electric hush that fell over the hall.', 'While streaming improves accessibility, live performance remains irreplaceable because of shared human resonance.'] },
      { id: 'sc-ielts-part3', track: 'ielts', title: '雅思口语 Part 3 · 城市、科技与高压竞争', role: '考官 Ms. Harper (IELTS AU)', opener: 'In Part 3, let us discuss modern urban life and pressure. Why do you think young people today experience higher levels of mental fatigue than previous generations?', followups: ['That is a nuanced point. Do you think artificial intelligence helps reduce academic pressure, or does it create new kinds of anxiety?', 'How can cities design public environments that deliver tangible benefits for residents’ psychological recovery?', 'To what extent should universities prioritize practical well-being alongside academic competition?'], hints: ['Rapid urbanization and constant connectivity have proved to be a double-edged sword that quietly erodes our mental resilience.', 'AI excels at providing immediate feedback loops, yet it falls short of genuine human mentorship.', 'Urban planners should increasingly prioritize quiet public spaces that deliver tangible benefits for focus.'] },
      { id: 'sc-cet6-debate', track: 'cet6', title: '六级口语 · 刻意练习 vs 盲目刷时长', role: '六级讨论搭档 Alex', opener: 'Our topic is "Quality vs. Quantity in Skill Mastery." Many students think logging endless hours guarantees top results, yet they still feel stuck. What is your perspective? (Try the 90s timer!)', followups: ['I totally agree. What concrete method helps you break through when you hit a plateau in studying or practicing?', 'Do you think digital tools and AI help us build better feedback loops, or do they come at the expense of deep thinking?', 'To conclude our pair discussion, how would you summarize our shared takeaway in two strong sentences?'], hints: ['In my experience, deliberate practice anchored by immediate feedback loops consistently outweighs sheer hours on autopilot.', 'Whenever I hit a plateau, I isolate the hardest bottleneck and schedule short recovery breaks to consolidate memory.', 'Technology should serve as a daily sparring partner rather than a substitute for independent thinking.'] },
      { id: 'sc-cet6-culture', track: 'cet6', title: '六级口语 · 跨文化交流与传统艺术传承', role: '六级考官与搭档模拟', opener: 'Today we are discussing how young people can introduce traditional or classical arts to international audiences. What opportunities and challenges do you see in the digital era?', followups: ['You mentioned digital platforms—do you worry that fast-paced short videos might come at the expense of deep artistic appreciation?', 'How can international competitions or student exchanges help bridge cultural divides more effectively?', 'What single quality do you think young ambassadors need most when communicating across cultures?'], hints: ['Digital archives have brought unprecedented accessibility, allowing young artists to bridge cultural divides in real time.', 'Yet instant exposure should not come at the expense of deep historical context and patience.', 'Meaningful cross-cultural dialogue requires curiosity and a willingness to listen beyond surface impressions.'] }
    ];

    // 18 Chinglish -> Native Upgrade Drills (12 original + 6 new)
    const UPGRADE_DRILLS = [
      { id: 'up-1', track: 'competition', chunk: 'channel adrenaline into deeper listening', chinglish: 'I am very nervous before playing on stage.', native: 'Nerves are inevitable onstage, so I try to channel that adrenaline into deeper listening.', why: '避开干瘪的 "very nervous"，用 inevitable + channel A into B 展现成熟艺术家心态。' },
      { id: 'up-2', track: 'competition', chunk: 'projects effortlessly', chinglish: 'The piano sound in this hall is very good and very loud.', native: 'The hall has a remarkably warm acoustic, and the bass register projects effortlessly.', why: '用 acoustic / register / project effortlessly 精准替代 "very good / loud"。' },
      { id: 'up-3', track: 'competition', chunk: 'insightful remarks', chinglish: 'Thank you for your good advice on my playing.', native: 'Thank you so much for your insightful remarks on the pacing and voicing.', why: '向评委或教授致谢时，insightful remarks 远比 good advice 专业得体。' },
      { id: 'up-4', track: 'competition', chunk: 'a touch bright', chinglish: 'This piano key is a little too bright, can you fix it?', native: 'Would it be possible to voice down the upper treble just a touch? It sounds slightly bright in this hall.', why: '用 Would it be possible + a touch 委婉沟通调律，符合欧美舞台礼仪。' },
      { id: 'up-5', track: 'competition', chunk: 'stay centered under pressure', chinglish: 'When I make a small mistake, I try not to panic.', native: 'Even if a tiny slip occurs, I anchor my breathing and stay centered under pressure.', why: '用 anchor my breathing + stay centered 精准表达专业舞台抗压能力。' },
      { id: 'up-6', track: 'competition', chunk: 'shape a cohesive arc', chinglish: 'I want to make the whole piece sound like one story.', native: 'My goal is to shape a cohesive narrative arc from the very first bar to the final cadence.', why: 'cohesive narrative arc 是国际乐评与比赛采访中最具说服力的结构术语。' },
      { id: 'up-7', track: 'ielts', chunk: 'a double-edged sword', chinglish: 'I think technology has good sides and bad sides.', native: 'Technological advancement has proved to be a double-edged sword for modern society.', why: '彻底告别 "good sides and bad sides"，直接锁定 Band 8 辩证表达。' },
      { id: 'up-8', track: 'ielts', chunk: 'an electric hush fell over', chinglish: 'I will never forget that concert because it was very moving.', native: 'What lingered in my mind most was the electric hush that fell over the entire hall.', why: '用具体感官画面替代空洞的 very moving。' },
      { id: 'up-9', track: 'ielts', chunk: 'deliver tangible benefits', chinglish: 'Quiet parks can bring many good things to city people.', native: 'Quiet public spaces deliver tangible benefits by restoring urban dwellers’ mental resilience.', why: 'deliver tangible benefits 是雅思 Part 3 与大作文双料高频搭配。' },
      { id: 'up-10', track: 'ielts', chunk: 'I see where you are coming from', chinglish: 'I understand what you say, but I have another idea.', native: 'I see where you are coming from, yet I am inclined to look at it from another angle.', why: '雅思口语与学术讨论中最高级的礼貌转折衔接句。' },
      { id: 'up-11', track: 'ielts', chunk: 'shed fresh light on', chinglish: 'This book helped me understand history in a new way.', native: 'Reading that biography shed fresh light on the historical context behind the era.', why: 'shed fresh light on 比 help me understand in a new way 凝练地道得多。' },
      { id: 'up-12', track: 'ielts', chunk: 'exert a lasting influence on', chinglish: 'My teacher had a very big effect on my life.', native: 'My mentor has exerted a lasting influence on how I approach both discipline and creativity.', why: 'exert a lasting influence on 是 Band 8 人物题高分核心短语。' },
      { id: 'up-13', track: 'cet6', chunk: 'outweighs sheer hours', chinglish: 'Spending a lot of time is not always useful if you do not think.', native: 'Focused deliberate practice consistently outweighs sheer hours spent on autopilot.', why: 'outweighs + sheer hours + on autopilot 瞬间拉满六级口语与作文层次。' },
      { id: 'up-14', track: 'cet6', chunk: 'hit a plateau', chinglish: 'Many students stop improving after studying for a long time.', native: 'Mindless repetition often causes learners to hit a plateau surprisingly early.', why: 'hit a plateau 精准地道表达“遇到瓶颈期”。' },
      { id: 'up-15', track: 'cet6', chunk: 'at the expense of', chinglish: 'We should not lose deep culture just to be fast.', native: 'Instant digital convenience should not come at the expense of deep historical context.', why: 'at the expense of 是六级翻译与议论文必考黄金短语。' },
      { id: 'up-16', track: 'cet6', chunk: 'fall short of', chinglish: 'AI is very good at checking grammar, but humans are still better at art.', native: 'While AI excels at instant diagnostics, it still falls short of a seasoned mentor’s artistic intuition.', why: 'While... excels at... falls short of... 构成教科书级对比复合句。' },
      { id: 'up-17', track: 'cet6', chunk: 'pose a pressing challenge', chinglish: 'Mental fatigue is a very serious problem for young people now.', native: 'Chronic mental fatigue now poses a pressing challenge for ambitious young learners.', why: 'pose a pressing challenge 彻底替代 is a very serious problem。' },
      { id: 'up-18', track: 'cet6', chunk: 'foster mutual understanding', chinglish: 'Art helps different countries know each other better.', native: 'Cross-border artistic collaboration steadily fosters mutual understanding among diverse cultures.', why: 'foster mutual understanding 是六级文化类段落翻译满分标配表达。' }
    ];

    // 6 Reading Passages (3 original + 3 new, each with 2 comprehension/TFNG questions)
    const READING_PASSAGES = [
      {
        id: 'rd-1', track: 'ielts', badge: 'IELTS Reading · 声学与认知心理学',
        title: 'How Acoustic Architecture Shapes Attention and Creative Flow',
        plainParagraphs: [
          'Although modern open-plan offices were originally championed to accelerate spontaneous collaboration, mounting empirical evidence suggests that unpredictable speech noise quietly fragments cognitive focus.',
          'Acoustic architects now argue that designing graduated sound zones—ranging from lively social hubs to hushed sanctuaries—delivers tangible gains in both creative endurance and emotional well-being.'
        ],
        syntaxParagraphs: [
          '<span class="syntax-clause">Although modern open-plan offices were originally championed to accelerate spontaneous collaboration</span>, <span class="syntax-subj">mounting empirical evidence</span> <span class="syntax-verb">suggests</span> <span class="syntax-clause">that unpredictable speech noise quietly fragments cognitive focus</span>.',
          '<span class="syntax-subj">Acoustic architects</span> now <span class="syntax-verb">argue</span> <span class="syntax-clause">that designing graduated sound zones—ranging from lively social hubs to hushed sanctuaries—delivers tangible gains in both creative endurance and emotional well-being</span>.'
        ],
        quiz: [
          { q: 'TFNG: Research confirms that open-plan offices reliably boost uninterrupted concentration.', opts: ['TRUE', 'FALSE', 'NOT GIVEN'], ans: 1, exp: '原文指出不可预测的人声噪音会悄然打断认知专注（fragments cognitive focus）。' },
          { q: 'What solution do acoustic architects propose?', opts: ['Eliminating all collaborative spaces', 'Creating graduated zones balancing social hubs and quiet sanctuaries', 'Requiring employees to work strictly from home'], ans: 1, exp: '对应第二段 designing graduated sound zones。' }
        ],
        paraphrases: [
          { orig: 'championed to accelerate', exam: 'promoted to speed up / encourage', note: 'champion 作动词 = advocate / support' },
          { orig: 'quietly fragments focus', exam: 'disrupts concentration / erodes attention', note: 'fragment 作动词意为“使碎片化/打断”' },
          { orig: 'mounting empirical evidence', exam: 'growing experimental data', note: 'mounting = increasing / accumulating' },
          { orig: 'hushed sanctuaries', exam: 'quiet retreats / silent zones', note: 'hushed 对应题干中的 quiet' }
        ]
      },
      {
        id: 'rd-2', track: 'cet6', badge: 'CET-6 Reading · 音乐表现与神经科学',
        title: 'Why Live Performance Engages Listeners Differently from Studio Recordings',
        plainParagraphs: [
          'Neuroimaging studies reveal that listeners attending a live recital exhibit markedly stronger emotional synchronization than those hearing an acoustically identical studio recording.',
          'Researchers attribute this divergence not merely to visual cues, but to the shared sense of immediacy—the unspoken awareness that every phrase unfolds irreversibly in real time.'
        ],
        syntaxParagraphs: [
          '<span class="syntax-subj">Neuroimaging studies</span> <span class="syntax-verb">reveal</span> <span class="syntax-clause">that listeners attending a live recital exhibit markedly stronger emotional synchronization than those hearing an acoustically identical studio recording</span>.',
          '<span class="syntax-subj">Researchers</span> <span class="syntax-verb">attribute</span> this divergence <span class="syntax-clause">not merely to visual cues, but to the shared sense of immediacy—the unspoken awareness that every phrase unfolds irreversibly in real time</span>.'
        ],
        quiz: [
          { q: 'According to the passage, emotional synchronization is stronger during:', opts: ['A live recital', 'A compressed MP3 replay', 'A studio session without an audience'], ans: 0, exp: '原文直接对比了 live recital 与 acoustically identical studio recording。' },
          { q: 'TFNG: Visual cues are the sole reason listeners prefer live concerts.', opts: ['TRUE', 'FALSE', 'NOT GIVEN'], ans: 1, exp: '原文用 not merely to visual cues, but to the shared sense of immediacy 明确否定了“唯一原因”。' }
        ],
        paraphrases: [
          { orig: 'exhibit markedly stronger', exam: 'display significantly higher', note: 'markedly = noticeably / significantly' },
          { orig: 'attribute A to B', exam: 'explain A as the result of B', note: '因果定位词，必出细节题' },
          { orig: 'shared sense of immediacy', exam: 'collective feeling of being present', note: 'immediacy 意为“现场临场感”' },
          { orig: 'unfolds irreversibly', exam: 'happens once and cannot be replayed', note: '概括现场演出不可复制的魅力' }
        ]
      },
      {
        id: 'rd-3', track: 'competition', badge: '国际乐评精读 · 音乐诠释词汇',
        title: 'Excerpt from Classical Music Review: Debussy’s Sound World',
        plainParagraphs: [
          'Rather than treating Debussy’s Études as sterile exercises in digital dexterity, the finest interpreters uncover a kaleidoscopic universe of timbre, wit, and suspended time.',
          'By balancing crystalline articulation with subtle half-pedaling, a pianist can allow dissonant overtones to shimmer without ever blurring the underlying harmonic architecture.'
        ],
        syntaxParagraphs: [
          '<span class="syntax-clause">Rather than treating Debussy’s Études as sterile exercises in digital dexterity</span>, <span class="syntax-subj">the finest interpreters</span> <span class="syntax-verb">uncover</span> <span class="syntax-clause">a kaleidoscopic universe of timbre, wit, and suspended time</span>.',
          '<span class="syntax-clause">By balancing crystalline articulation with subtle half-pedaling</span>, <span class="syntax-subj">a pianist</span> <span class="syntax-verb">can allow</span> dissonant overtones to shimmer <span class="syntax-clause">without ever blurring the underlying harmonic architecture</span>.'
        ],
        quiz: [
          { q: 'How do top interpreters avoid treating Debussy’s Études?', opts: ['As purely mechanical finger exercises', 'As works requiring subtle pedal color', 'As expressive studies in timbre'], ans: 0, exp: 'Rather than treating... as sterile exercises in digital dexterity。' },
          { q: 'What preserves clarity while overtones shimmer?', opts: ['Playing exclusively forte', 'Balancing crystalline articulation with subtle half-pedaling', 'Holding down the sustain pedal continuously'], ans: 1, exp: '第二段开篇给出准确平衡手段。' }
        ],
        paraphrases: [
          { orig: 'sterile exercises in dexterity', exam: 'purely mechanical finger drills', note: 'sterile（枯燥缺乏生气）为乐评高频词' },
          { orig: 'crystalline articulation', exam: 'clear, crisp finger touch', note: '描述清澈颗粒感触键' },
          { orig: 'kaleidoscopic universe of timbre', exam: 'richly varied palette of tone colors', note: '曲目简介与采访高分表达' },
          { orig: 'underlying harmonic architecture', exam: 'core chord structure beneath the surface', note: '高级音乐分析视角' }
        ]
      },
      {
        id: 'rd-4', track: 'ielts', badge: 'IELTS Reading · 记忆科学',
        title: 'Spaced Retrieval and the Illusion of Fluency',
        plainParagraphs: [
          'Students frequently mistake the smooth familiarity of rereading highlighted notes for genuine mastery, a cognitive trap psychologists term the illusion of fluency.',
          'By contrast, spacing recall sessions across expanding intervals compels the brain to reconstruct weakened pathways, thereby producing far more durable long-term retention.'
        ],
        syntaxParagraphs: [
          '<span class="syntax-subj">Students</span> frequently <span class="syntax-verb">mistake</span> the smooth familiarity of rereading highlighted notes for genuine mastery, <span class="syntax-clause">a cognitive trap psychologists term the illusion of fluency</span>.',
          'By contrast, <span class="syntax-subj">spacing recall sessions across expanding intervals</span> <span class="syntax-verb">compels</span> the brain to reconstruct weakened pathways, <span class="syntax-clause">thereby producing far more durable long-term retention</span>.'
        ],
        quiz: [
          { q: 'TFNG: Rereading highlighted notes always leads to durable retention.', opts: ['TRUE', 'FALSE', 'NOT GIVEN'], ans: 1, exp: '原文称其为认知陷阱 illusion of fluency。' },
          { q: 'Why does spaced retrieval work better?', opts: ['It eliminates all mental effort', 'It forces the brain to rebuild weakened memory pathways', 'It shortens total reading to five seconds'], ans: 1, exp: '第二段 compels the brain to reconstruct weakened pathways。' }
        ],
        paraphrases: [
          { orig: 'illusion of fluency', exam: 'false sense of mastery', note: '教育心理学高频概念' },
          { orig: 'expanding intervals', exam: 'gradually increasing time gaps', note: 'FSRS 间隔重复的核心原理' },
          { orig: 'durable long-term retention', exam: 'lasting memory storage', note: 'durable 意为“持久稳固的”' },
          { orig: 'compels the brain to reconstruct', exam: 'forces active mental rebuilding', note: '主动回忆 vs 被动重读' }
        ]
      },
      {
        id: 'rd-5', track: 'cet6', badge: 'CET-6 Reading · 气候与城市',
        title: 'Urban Canopy: How Street Trees Offset Heat Islands',
        plainParagraphs: [
          'As heatwaves intensify across densely populated megacities, municipal planners are turning to low-tech biological solutions rather than relying exclusively on energy-hungry air conditioning.',
          'Empirical measurements indicate that continuous tree canopies can lower peak street-level temperatures by several degrees while simultaneously absorbing particulate pollutants.'
        ],
        syntaxParagraphs: [
          '<span class="syntax-clause">As heatwaves intensify across densely populated megacities</span>, <span class="syntax-subj">municipal planners</span> <span class="syntax-verb">are turning to</span> low-tech biological solutions <span class="syntax-clause">rather than relying exclusively on energy-hungry air conditioning</span>.',
          '<span class="syntax-subj">Empirical measurements</span> <span class="syntax-verb">indicate</span> <span class="syntax-clause">that continuous tree canopies can lower peak street-level temperatures by several degrees while simultaneously absorbing particulate pollutants</span>.'
        ],
        quiz: [
          { q: 'What dual benefit do street tree canopies provide?', opts: ['Lowering street heat and absorbing particulate pollutants', 'Generating electricity and blocking sunlight forever', 'Replacing all public parks'], ans: 0, exp: 'lower peak street-level temperatures ... absorbing particulate pollutants。' },
          { q: 'TFNG: Air conditioning is the only effective strategy cities are testing.', opts: ['TRUE', 'FALSE', 'NOT GIVEN'], ans: 1, exp: '原文明确表示正转向 low-tech biological solutions。' }
        ],
        paraphrases: [
          { orig: 'municipal planners', exam: 'city authorities / urban designers', note: 'municipal = 市政的' },
          { orig: 'offset heat islands', exam: 'counterbalance excess urban warmth', note: 'offset 抵消，六级生态高频词' },
          { orig: 'energy-hungry', exam: 'power-intensive / consuming high energy', note: 'vivid compound adjective' },
          { orig: 'simultaneously absorbing', exam: 'taking in at the same time', note: '高频环保动词 absorb' }
        ]
      },
      {
        id: 'rd-6', track: 'competition', badge: '国际乐评精读 · 舞台心理',
        title: 'On Silence Before the First Note',
        plainParagraphs: [
          'Seasoned soloists understand that a performance begins not when the hammers strike the strings, but during those poised seconds of shared stillness before the hands leave the lap.',
          'Far from being empty hesitation, deliberate silence focuses collective attention, anchors internal pulse, and grants the opening phrase an unmistakable sense of inevitability.'
        ],
        syntaxParagraphs: [
          '<span class="syntax-subj">Seasoned soloists</span> <span class="syntax-verb">understand</span> <span class="syntax-clause">that a performance begins not when the hammers strike the strings, but during those poised seconds of shared stillness before the hands leave the lap</span>.',
          '<span class="syntax-clause">Far from being empty hesitation</span>, <span class="syntax-subj">deliberate silence</span> <span class="syntax-verb">focuses</span> collective attention, <span class="syntax-verb">anchors</span> internal pulse, and <span class="syntax-verb">grants</span> the opening phrase an unmistakable sense of inevitability.'
        ],
        quiz: [
          { q: 'According to the excerpt, when does a performance truly start?', opts: ['Once the applause fades after the finale', 'During the poised stillness before the hands touch the keys', 'Only at the first loud chord'], ans: 1, exp: 'during those poised seconds of shared stillness before the hands leave the lap。' },
          { q: 'TFNG: The author views pre-performance silence as nervous hesitation.', opts: ['TRUE', 'FALSE', 'NOT GIVEN'], ans: 1, exp: 'Far from being empty hesitation 明确否定。' }
        ],
        paraphrases: [
          { orig: 'poised seconds of shared stillness', exam: 'calm, balanced moments of collective quiet', note: 'poised（从容镇定）极具艺术画面感' },
          { orig: 'anchors internal pulse', exam: 'stabilizes inner tempo', note: '对应你的上台落手仪式' },
          { orig: 'sense of inevitability', exam: 'feeling that the phrase could unfold no other way', note: '乐评顶级赞誉词汇' },
          { orig: 'Far from being', exam: 'instead of being / not at all', note: '高分写作驳论神级开场' }
        ]
      }
    ];

    // 6 Writing Prompts (3 original + 3 new)
    const WRITING_PROMPTS = [
      {
        id: 'wr-ielts-task2', track: 'ielts', badge: 'IELTS Task 2 · 议论文实战', targetWords: '建议 120–250 词',
        title: 'Digital Streaming vs. Live Cultural Venues',
        instruction: 'Some people believe that high-definition digital streaming will eventually replace live concert halls and theaters. To what extent do you agree or disagree? Give reasons and relevant examples.',
        suggested: ['a double-edged sword', 'unprecedented accessibility', 'at the expense of', 'remains irreplaceable'],
        model: 'While high-definition streaming platforms have brought unprecedented accessibility to classical music and theater worldwide, I firmly disagree that they will ever render live venues obsolete. Admittedly, digital recordings act as a double-edged sword: they democratize art for listeners across continents, yet passive home viewing can sometimes come at the expense of deep, undivided attention. In contrast, stepping into an intimate concert hall fosters a shared acoustic resonance and electric hush that no screen can replicate. Ultimately, streaming serves best as a gateway that inspires audiences, whereas live performance remains irreplaceable as a communal human experience.'
      },
      {
        id: 'wr-comp-email', track: 'competition', badge: '国际参赛 · 正式英文邮件', targetWords: '建议 90–160 词',
        title: 'Emailing the Competition Committee: Rehearsal & Acoustic Inquiry',
        instruction: '写一封礼貌、专业、简洁的英文邮件给国际比赛组委会，确认你的抵达时间、询问赛前 15 分钟主舞台试琴（acoustic soundcheck）安排，并礼貌询问半决赛前热身琴房的开放时段。',
        suggested: ['prior to my slot', 'acclimatize to the hall', 'would it be possible', 'warmly grateful'],
        model: 'Dear Competition Organizing Committee,\n\nI hope this message finds you well. As an invited contestant for the upcoming semifinal round, I am writing to confirm my arrival on June 10 and kindly inquire about the acoustic rehearsal schedule.\n\nWould it be possible to confirm the exact timing of my 15-minute soundcheck on the main stage so I can acclimatize to the hall and instrument? Additionally, I would be very grateful to know whether a warm-up practice room will be accessible 45 minutes prior to my performance slot.\n\nThank you warmly for your time and thoughtful organization. I look forward to seeing you soon.\n\nBest regards,\nZiming Qi'
      },
      {
        id: 'wr-cet6-trans', track: 'cet6', badge: 'CET-6 · 文化类段落翻译', targetWords: '建议 80–130 词',
        title: '六级段落翻译：跨文化音乐交流与青年艺术家',
        instruction: '请将以下中文译为地道流畅的英文（注意拆分流水句，使用非谓语或定语从句整合）：\n“近年来，越来越多的中国青年音乐家活跃在国际顶级赛事的舞台上。他们不仅展现出精湛的演奏技艺，更致力于在东西方传统之间搭建对话的桥梁。事实证明，跨越国界的艺术交流正在促进不同文化之间的相互理解。”',
        suggested: ['bridge cultural divides', 'foster mutual understanding', 'unprecedented', 'mastery'],
        model: 'In recent years, a growing number of young Chinese musicians have made their mark on the stages of premier international competitions. Not only do they demonstrate remarkable technical mastery, but they are also dedicated to bridging cultural divides between Eastern and Western traditions. It has been proved that artistic exchange across borders is steadily fostering mutual understanding among diverse cultures.'
      },
      {
        id: 'wr-comp-bio', track: 'competition', badge: '国际参赛 · 英文艺术家简介', targetWords: '建议 100–170 词',
        title: 'Drafting a Concise Artist Biography & Artistic Statement',
        instruction: '为国际比赛官方手册撰写一段 120 词左右的英文个人艺术理念与简历段落，突出你对结构清晰度、音色层次与跨文化艺术对话的追求。',
        suggested: ['strike a delicate balance', 'cohesive narrative arc', 'kaleidoscopic', 'genuine human connection'],
        model: 'Hailed for performances that strike a delicate balance between architectural clarity and poetic spontaneity, the young pianist approaches every recital as an unfolding narrative arc. Drawing inspiration equally from Bach’s contrapuntal rigor and Debussy’s kaleidoscopic palette of timbres, the artist focuses on crafting a sound world where silence speaks as vividly as forte climaxes. Beyond technical precision, each performance seeks to foster a genuine human connection—inviting listeners into an intimate space of shared listening and quiet discovery.'
      },
      {
        id: 'wr-ielts-task1', track: 'ielts', badge: 'IELTS Task 1 · 数据趋势概述', targetWords: '建议 110–180 词',
        title: 'Overview Paragraph: Live Concerts vs. Digital Audio Streams (2015–2025)',
        instruction: '假设图表显示 2015–2025 年间：数字音频流媒体使用率从 35% 稳步飙升至 82%；线下古典音乐会上座率在 2020 年短暂下跌后，于 2025 年回升至 74%，接近历史高位。请写一段包含 Overall 概括与关键对比的 Task 1 描述。',
        suggested: ['witnessed a steady surge', 'rebounded noticeably', 'whereas', 'remains resilient'],
        model: 'Overall, digital audio streaming experienced the most dramatic expansion over the ten-year period, whereas live classical concert attendance demonstrated striking resilience following a temporary mid-decade dip. Specifically, the share of listeners relying on digital platforms surged steadily from 35% in 2015 to a peak of 82% in 2025. By contrast, although concert hall attendance fell sharply in 2020, it rebounded noticeably over the subsequent five years, reaching 74% by the end of the period and narrowing the gap with digital consumption.'
      },
      {
        id: 'wr-cet6-tech', track: 'cet6', badge: 'CET-6 · 科技与教育翻译', targetWords: '建议 80–130 词',
        title: '六级段落翻译：人工智能时代的专注力与深度学习',
        instruction: '请将以下中文译为地道英文：\n“在人工智能工具日益普及的今天，获取答案变得前所未有的容易。然而，教育专家提醒，过度依赖自动化系统可能会削弱学生独立思考的能力。归根结底，只有把技术作为日常陪练而非思维的替代品，学习者才能实现持久的进步。”',
        suggested: ['unprecedented', 'fall short of', 'daily sparring partner', 'durable progress'],
        model: 'As artificial intelligence tools become increasingly widespread today, obtaining instant answers has grown easier than ever before. However, education specialists caution that excessive reliance on automated systems may erode students’ capacity for independent thinking. Ultimately, only by treating technology as a daily sparring partner rather than a substitute for human reasoning can learners achieve durable progress.'
      }
    ];

    // 36 Pre-Seeded High-Value Phrases (24 original + 12 new)
    const nowInit = Date.now();
    const DAY = 86400000;
    const DEFAULT_PHRASEBOOK = [
      { id: 'ph-1', text: 'strike a delicate balance', phonetic: '/straɪk ə ˈdelɪkət ˈbæləns/', meaning: '达成微妙的平衡', example: 'You try to strike a delicate balance between structural clarity and spontaneous color.', track: 'competition', stability: 1, reps: 0, dueAt: nowInit - 1000, status: 'new' },
      { id: 'ph-2', text: 'what strikes me most', phonetic: '/wɒt straɪks miː məʊst/', meaning: '最令我触动/印象深刻的是', example: 'What strikes me most about the hall is its warm resonance.', track: 'competition', stability: 1, reps: 0, dueAt: nowInit - 1000, status: 'new' },
      { id: 'ph-3', text: 'acclimatize to the hall', phonetic: '/əˈklaɪmətaɪz tuː ðə hɔːl/', meaning: '快速适应音乐厅声学环境', example: 'You have to acclimatize to the hall within fifteen minutes.', track: 'competition', stability: 1.5, reps: 1, dueAt: nowInit - 1000, status: 'learning' },
      { id: 'ph-4', text: 'channel that adrenaline into', phonetic: '/ˈtʃænəl ðæt əˈdrenəlɪn ˈɪntuː/', meaning: '将紧张/肾上腺素转化为……', example: 'I try to channel that adrenaline into deeper listening.', track: 'competition', stability: 1.5, reps: 1, dueAt: nowInit - 1000, status: 'learning' },
      { id: 'ph-5', text: 'in the heat of the moment', phonetic: '/ɪn ðə hiːt əv ðə ˈməʊmənt/', meaning: '在临场当下那一刻', example: 'In the heat of the moment, a great hall invites creative risks.', track: 'competition', stability: 1, reps: 0, dueAt: nowInit - 1000, status: 'new' },
      { id: 'ph-6', text: 'walk away feeling', phonetic: '/wɔːk əˈweɪ ˈfiːlɪŋ/', meaning: '（听完后）带着某种感受离开', example: 'I hope the audience will walk away feeling a genuine connection.', track: 'competition', stability: 2, reps: 1, dueAt: nowInit + DAY, status: 'learning' },
      { id: 'ph-7', text: 'insightful remarks', phonetic: '/ˈɪnsaɪtfəl rɪˈmɑːks/', meaning: '富有洞见的点评', example: 'Thank you so much for your insightful remarks on my pacing.', track: 'competition', stability: 1, reps: 0, dueAt: nowInit - 1000, status: 'new' },
      { id: 'ph-8', text: 'keep the texture transparent', phonetic: '/kiːp ðə ˈtekstʃə trænsˈpærənt/', meaning: '保持声部织体清晰通透', example: 'I adjusted my half-pedaling to keep the texture transparent.', track: 'competition', stability: 1, reps: 0, dueAt: nowInit - 1000, status: 'new' },
      { id: 'ph-9', text: 'a touch bright', phonetic: '/ə tʌtʃ braɪt/', meaning: '略微偏亮（委婉调律沟通）', example: 'The upper treble sounds a touch bright in this dry acoustic.', track: 'competition', stability: 1, reps: 0, dueAt: nowInit - 1000, status: 'new' },
      { id: 'ph-10', text: 'prior to my slot', phonetic: '/ˈpraɪə tuː maɪ slɒt/', meaning: '在我的出场时段之前', example: 'Could I use a warm-up room 45 minutes prior to my slot?', track: 'competition', stability: 2, reps: 1, dueAt: nowInit + DAY, status: 'learning' },
      { id: 'ph-11', text: 'a double-edged sword', phonetic: '/ə ˌdʌbəl edʒd sɔːd/', meaning: '一把双刃剑', example: 'Rapid urbanization has proved to be a double-edged sword.', track: 'ielts', stability: 1, reps: 0, dueAt: nowInit - 1000, status: 'new' },
      { id: 'ph-12', text: 'erodes our mental resilience', phonetic: '/ɪˈrəʊdz ˈaʊə ˈmentəl rɪˈzɪliəns/', meaning: '消耗我们的心理韧性', example: 'Chronic noise quietly erodes our mental resilience.', track: 'ielts', stability: 1, reps: 0, dueAt: nowInit - 1000, status: 'new' },
      { id: 'ph-13', text: 'deliver tangible benefits', phonetic: '/dɪˈlɪvə ˈtændʒəbəl ˈbenɪfɪts/', meaning: '带来切实可见的益处', example: 'Quiet parks deliver tangible benefits for cognitive recovery.', track: 'ielts', stability: 2, reps: 1, dueAt: nowInit + 2 * DAY, status: 'learning' },
      { id: 'ph-14', text: 'lingered in my mind', phonetic: '/ˈlɪŋɡəd ɪn maɪ maɪnd/', meaning: '在我脑海中久久萦绕', example: 'The final movement lingered in my mind for weeks.', track: 'ielts', stability: 1, reps: 0, dueAt: nowInit + 2 * DAY, status: 'new' },
      { id: 'ph-15', text: 'what really stood out to me', phonetic: '/wɒt ˈrɪəli stʊd aʊt tuː miː/', meaning: '真正令我眼前一亮的是', example: 'What really stood out to me was the quiet vulnerability.', track: 'ielts', stability: 1, reps: 0, dueAt: nowInit + 3 * DAY, status: 'new' },
      { id: 'ph-16', text: 'remains irreplaceable', phonetic: '/rɪˈmeɪnz ˌɪrɪˈpleɪsəbəl/', meaning: '依然无可替代', example: 'Live performance remains irreplaceable even in a digital age.', track: 'ielts', stability: 2, reps: 1, dueAt: nowInit + DAY, status: 'mastered' },
      { id: 'ph-17', text: 'I see where you are coming from', phonetic: '/aɪ siː weə juː ɑː ˈkʌmɪŋ frɒm/', meaning: '我理解你的出发点/意思', example: 'I see where you are coming from, yet another angle matters.', track: 'ielts', stability: 1, reps: 0, dueAt: nowInit + 4 * DAY, status: 'new' },
      { id: 'ph-18', text: 'yield generalizable findings', phonetic: '/jiːld ˌdʒenrəlaɪzəbəl ˈfaɪndɪŋz/', meaning: '得出可推广的研究结论', example: 'The sample was too narrow to yield generalizable findings.', track: 'ielts', stability: 1, reps: 0, dueAt: nowInit + 3 * DAY, status: 'new' },
      { id: 'ph-19', text: 'hit a plateau', phonetic: '/hɪt ə ˈplætəʊ/', meaning: '遭遇瓶颈期/停滞不前', example: 'Mindless repetition often causes learners to hit a plateau.', track: 'cet6', stability: 1, reps: 0, dueAt: nowInit - 1000, status: 'new' },
      { id: 'ph-20', text: 'immediate feedback loops', phonetic: '/ɪˈmiːdiət ˈfiːdbæk luːps/', meaning: '即时反馈闭环', example: 'Deliberate practice is anchored by immediate feedback loops.', track: 'cet6', stability: 1, reps: 0, dueAt: nowInit + 2 * DAY, status: 'new' },
      { id: 'ph-21', text: 'outweighs sheer hours', phonetic: '/aʊtˈweɪz ʃɪə ˈaʊəz/', meaning: '胜过纯粹的时间堆砌', example: 'Focused problem-solving consistently outweighs sheer hours.', track: 'cet6', stability: 1, reps: 0, dueAt: nowInit + 5 * DAY, status: 'new' },
      { id: 'ph-22', text: 'bridge cultural divides', phonetic: '/brɪdʒ ˈkʌltʃərəl dɪˈvaɪdz/', meaning: '弥合文化隔阂', example: 'Young artists bridge cultural divides across continents.', track: 'cet6', stability: 2, reps: 1, dueAt: nowInit + DAY, status: 'learning' },
      { id: 'ph-23', text: 'at the expense of', phonetic: '/æt ði ɪkˈspens əv/', meaning: '以……为代价', example: 'Instant exposure should not come at the expense of context.', track: 'cet6', stability: 3, reps: 2, dueAt: nowInit + 4 * DAY, status: 'mastered' },
      { id: 'ph-24', text: 'fall short of', phonetic: '/fɔːl ʃɔːt əv/', meaning: '不及 / 欠缺……', example: 'Automated tools still fall short of nuanced artistic intuition.', track: 'cet6', stability: 1, reps: 0, dueAt: nowInit + 6 * DAY, status: 'new' },
      // 12 New High-Value Phrases
      { id: 'ph-25', text: 'stay centered under pressure', phonetic: '/steɪ ˈsentəd ˈʌndə ˈpreʃə/', meaning: '在高压下保持内心沉稳', example: 'I anchor my breathing to stay centered under pressure.', track: 'competition', stability: 1, reps: 0, dueAt: nowInit + DAY, status: 'new' },
      { id: 'ph-26', text: 'cohesive narrative arc', phonetic: '/kəʊˈhiːsɪv ˈnærətɪv ɑːk/', meaning: '连贯完整的叙事弧线', example: 'My goal is to shape a cohesive narrative arc from bar one.', track: 'competition', stability: 1, reps: 0, dueAt: nowInit + 2 * DAY, status: 'new' },
      { id: 'ph-27', text: 'anchors internal pulse', phonetic: '/ˈæŋkəz ɪnˈtɜːnəl pʌls/', meaning: '稳住内在节奏脉搏', example: 'Deliberate silence before playing anchors internal pulse.', track: 'competition', stability: 1, reps: 0, dueAt: nowInit + 3 * DAY, status: 'new' },
      { id: 'ph-28', text: 'sense of inevitability', phonetic: '/sens əv ɪˌnevɪtəˈbɪləti/', meaning: '水到渠成的必然感', example: 'Silence grants the opening phrase a sense of inevitability.', track: 'competition', stability: 1, reps: 0, dueAt: nowInit + 4 * DAY, status: 'new' },
      { id: 'ph-29', text: 'shed fresh light on', phonetic: '/ʃed freʃ laɪt ɒn/', meaning: '为……提供全新视角', example: 'That biography shed fresh light on the composer’s late style.', track: 'ielts', stability: 1, reps: 0, dueAt: nowInit + DAY, status: 'new' },
      { id: 'ph-30', text: 'exert a lasting influence on', phonetic: '/ɪɡˈzɜːt ə ˈlɑːstɪŋ ˈɪnfluəns ɒn/', meaning: '对……产生深远影响', example: 'My mentor exerted a lasting influence on my discipline.', track: 'ielts', stability: 1, reps: 0, dueAt: nowInit + 2 * DAY, status: 'new' },
      { id: 'ph-31', text: 'illusion of fluency', phonetic: '/ɪˈluːʒən əv ˈfluːənsi/', meaning: '熟练错觉（看似懂了实则没记住）', example: 'Rereading notes creates an illusion of fluency.', track: 'ielts', stability: 1, reps: 0, dueAt: nowInit + 3 * DAY, status: 'new' },
      { id: 'ph-32', text: 'rebounded noticeably', phonetic: '/rɪˈbaʊndɪd ˈnəʊtɪsəbli/', meaning: '明显回升反弹（Task 1）', example: 'Concert attendance rebounded noticeably after 2020.', track: 'ielts', stability: 1, reps: 0, dueAt: nowInit + 5 * DAY, status: 'new' },
      { id: 'ph-33', text: 'pose a pressing challenge', phonetic: '/pəʊz ə ˈpresɪŋ ˈtʃælɪndʒ/', meaning: '构成紧迫的挑战', example: 'Chronic fatigue poses a pressing challenge for young learners.', track: 'cet6', stability: 1, reps: 0, dueAt: nowInit + 2 * DAY, status: 'new' },
      { id: 'ph-34', text: 'foster mutual understanding', phonetic: '/ˈfɒstə ˈmjuːtʃuəl ˌʌndəˈstændɪŋ/', meaning: '促进相互理解', example: 'Art exchange fosters mutual understanding among cultures.', track: 'cet6', stability: 1, reps: 0, dueAt: nowInit + 3 * DAY, status: 'new' },
      { id: 'ph-35', text: 'offset heat islands', phonetic: '/ˈɒfset hiːt ˈaɪləndz/', meaning: '缓解/抵消城市热岛效应', example: 'Continuous canopies help offset heat islands in summer.', track: 'cet6', stability: 1, reps: 0, dueAt: nowInit + 5 * DAY, status: 'new' },
      { id: 'ph-36', text: 'durable long-term retention', phonetic: '/ˈdjʊərəbəl lɒŋ tɜːm rɪˈtenʃən/', meaning: '持久牢固的长期记忆', example: 'Spaced retrieval produces durable long-term retention.', track: 'cet6', stability: 1, reps: 0, dueAt: nowInit + 6 * DAY, status: 'new' }
    ];


const CUE_CARDS = [
  {
    id: 'cue-1', track: 'competition', duration: 60,
    title: 'Backstage Post-Recital Reflection',
    prompt: 'A journalist asks right after your recital: "What moment in tonight’s program felt most alive to you, and why?"',
    bullets: ['Name one specific passage or movement', 'Describe the hall acoustic or piano color', 'Connect technical restraint to emotional impact'],
    starters: ['What struck me most tonight was…', 'When I reached the quiet coda, I tried to…']
  },
  {
    id: 'cue-2', track: 'competition', duration: 90,
    title: 'Speaking with a Jury Member',
    prompt: 'Explain your interpretive choice for a slow movement where you chose a broader tempo and minimal pedal.',
    bullets: ['Reference the composer’s structural marking', 'Contrast pedal clarity vs. blended resonance', 'Politely invite their perspective'],
    starters: ['I approached the tempo slightly broader so that…', 'I would genuinely value your thoughts on…']
  },
  {
    id: 'cue-3', track: 'ielts', duration: 120,
    title: 'IELTS Part 2 · A Skill Requiring Patience',
    prompt: 'Describe a difficult skill you have practiced for a long time. You should say: what it is, how you practice it, what challenges you face, and explain why it matters to you.',
    bullets: ['Set the scene clearly in your opening sentence', 'Include a concrete routine or obstacle', 'End with a reflective Band-8 takeaway'],
    starters: ['A discipline that has shaped my patience is…', 'What makes this genuinely demanding is…']
  },
  {
    id: 'cue-4', track: 'ielts', duration: 120,
    title: 'IELTS Part 2 · A Quiet Place You Enjoy',
    prompt: 'Describe a quiet place where you like to focus or recharge. You should say: where it is, what it sounds/feels like, what you do there, and why you prefer it.',
    bullets: ['Use sensory vocabulary beyond "nice / quiet"', 'Contrast it with noisy daily environments', 'Reflect on how silence changes your focus'],
    starters: ['Whenever I need to regain mental clarity, I head to…', 'Unlike bustling cafés, this space offers…']
  },
  {
    id: 'cue-5', track: 'cet6', duration: 90,
    title: 'CET-6 Oral · Technology & Deep Focus',
    prompt: 'Do short-form videos weaken young people’s ability to concentrate? State your view clearly with two supporting arguments.',
    bullets: ['State a balanced, decisive thesis first', 'Give one concrete cause and one real consequence', 'Conclude with one practical habit'],
    starters: ['While digital media offers instant convenience…', 'From a cognitive perspective, constant switching…']
  },
  {
    id: 'cue-6', track: 'cet6', duration: 90,
    title: 'CET-6 Oral · Preserving Classical Arts',
    prompt: 'Why should modern cities keep investing in public concert halls and libraries? Give a structured 90-second response.',
    bullets: ['Highlight social cohesion or cultural memory', 'Address the cost concern reasonably', 'End with a memorable closing line'],
    starters: ['Public cultural spaces are far more than luxuries…', 'Ultimately, a city is remembered for…']
  }
];

const WEAK_WORDS = [
  { re: /\bvery good\b/gi, word: 'very good', sugg: ['compelling', 'remarkable', 'formidable', 'exceptionally polished'] },
  { re: /\bvery bad\b/gi, word: 'very bad', sugg: ['detrimental', 'severely flawed', 'counterproductive'] },
  { re: /\bvery important\b/gi, word: 'very important', sugg: ['pivotal', 'indispensable', 'paramount', 'vital'] },
  { re: /\bvery big\b/gi, word: 'very big', sugg: ['substantial', 'profound', 'formidable', 'expansive'] },
  { re: /\bvery happy\b/gi, word: 'very happy', sugg: ['deeply gratified', 'elated', 'genuinely moved'] },
  { re: /\bvery hard\b/gi, word: 'very hard', sugg: ['demanding', 'rigorous', 'daunting'] },
  { re: /\bget better\b/gi, word: 'get better', sugg: ['refine', 'elevate', 'make tangible strides in'] },
  { re: /\bmake sure\b/gi, word: 'make sure', sugg: ['ensure', 'safeguard', 'verify'] },
  { re: /\bmore and more\b/gi, word: 'more and more', sugg: ['an increasing number of', 'progressively'] },
  { re: /\ba lot of\b/gi, word: 'a lot of', sugg: ['a wealth of', 'substantial', 'numerous'] },
  { re: /\bthink\b/gi, word: 'think', sugg: ['contend', 'maintain', 'observe', 'believe strongly'] },
  { re: /\bshow\b/gi, word: 'show', sugg: ['demonstrate', 'illustrate', 'reveal', 'underscore'] },
  { re: /\bhelp\b/gi, word: 'help', sugg: ['facilitate', 'foster', 'enable', 'empower'] },
  { re: /\bproblem\b/gi, word: 'problem', sugg: ['challenge', 'dilemma', 'hurdle', 'bottleneck'] }
];
