const EXTRA_MATERIALS_COMP = [
  {
    id: 'mat-comp-5', track: 'competition', level: 'C1 · 录音棚制片沟通',
    title: 'Recording Session · Microphone Placement & Balance',
    subtitle: '与欧洲录音师讨论拾音距离、低音浑浊与踏板噪声',
    strategy: '抓取声学工程词（ambience, transient, proximity effect, sustain pedal）。',
    question: 'What change did the recording engineer propose after the first test take?',
    options: ['Closing the piano lid completely', 'Pulling the main stereo pair back two feet to capture more hall warmth', 'Switching to a digital keyboard'],
    answerIdx: 1,
    sentences: [
      { en: 'The close mics are picking up a bit too much hammer thump and damper noise in the soft passages.', zh: '近场麦克风在弱奏乐段里收进了过多的琴槌敲击声和制音器杂音。', phonetic: 'picking‿up a bit too much | hammer thump', blanks: ['hammer', 'damper'], phrases: [{ text: 'picking up a bit too much', phonetic: '/ˈpɪkɪŋ ʌp ə bɪt tuː mʌtʃ/', meaning: '（麦克风）拾取了过多……', tip: '录音棚沟通高频口语表达' }] },
      { en: 'If we pull the main stereo pair back two feet, the overtones will bloom naturally before hitting the capsules.', zh: '如果我们把主立体声麦往后拉两英尺，泛音会在到达振膜前自然绽放。', phonetic: 'pull the main stereo pair back | overtones will bloom', blanks: ['overtones', 'bloom'], phrases: [{ text: 'the overtones will bloom naturally', phonetic: '/ði ˈəʊvətəʊnz wɪl bluːm ˈnætʃrəli/', meaning: '泛音会自然饱满地绽放', tip: '极其地道的声学与音色描述' }] },
      { en: 'Could you play the climax of the exposition once more so I can check headroom on the peaks?', zh: '您能再弹一遍呈示部的高潮吗，好让我检查峰值余量？', phonetic: 'climax‿of the exposition | check headroom', blanks: ['climax', 'headroom'], phrases: [{ text: 'check headroom on the peaks', phonetic: '/tʃek ˈhedruːm ɒn ðə piːks/', meaning: '检查高潮峰值的动态余量（防削波）', tip: '专业录音棚术语' }] },
      { en: 'Notice how the bass register feels far more grounded now without muddying the inner voices.', zh: '注意现在低音声部听起来稳实多了，而且不会把内声部搅浑。', phonetic: 'far more grounded | muddying the inner voices', blanks: ['grounded', 'muddying'], phrases: [{ text: 'without muddying the inner voices', phonetic: '/wɪˈðaʊt ˈmʌdiɪŋ ði ˈɪnə ˈvɔɪsɪz/', meaning: '不会让内声部变得浑浊', tip: '讨论声部清晰度与踏板时的黄金表达' }] },
      { en: 'Let’s keep that exact balance and roll straight into a complete take from measure one.', zh: '我们就保持这个平衡，直接从第一小节录一条完整版本。', phonetic: 'roll straight‿into a complete take', blanks: ['balance', 'complete'], phrases: [{ text: 'roll straight into a complete take', phonetic: '/rəʊl streɪt ˈɪntuː ə kəmˈpliːt teɪk/', meaning: '直接开录一条完整版', tip: '录音师常用指令' }] }
    ]
  },
  {
    id: 'mat-comp-6', track: 'competition', level: 'C1 · 乐团合奏排练',
    title: 'Concerto Rehearsal · Aligning Rubato with the Conductor',
    subtitle: '协奏曲首排与指挥沟通呼吸气口、乐队厚度与华彩进入',
    strategy: '重点辨听指挥口语中的弱读与音乐术语（downbeat, cue, woodwinds, cadenza）。',
    question: 'What did the conductor suggest right before the soloist’s cadenza?',
    options: ['Speeding up the brass section dramatically', 'Holding the fermata slightly longer so the hall resonance settles', 'Skipping the orchestral introduction'],
    answerIdx: 1,
    sentences: [
      { en: 'When the cellos take over the lyric theme, feel free to lean slightly into the top of the phrase.', zh: '大提琴接过抒情主题时，你可以放心在乐句顶点微微推进一点。', phonetic: 'take‿over the lyric theme | lean slightly into', blanks: ['lyric', 'phrase'], phrases: [{ text: 'lean slightly into the top of the phrase', phonetic: '/liːn ˈslaɪtli ˈɪntuː ðə tɒp əv ðə freɪz/', meaning: '在乐句顶点顺势微微推入', tip: '排练时表达弹性速度的优雅说法' }] },
      { en: 'I’ll give you a clear upbeat with my left hand so the woodwinds breathe right alongside you.', zh: '我会用左手给你一个清晰的预备拍，让木管声部和你同步呼吸。', phonetic: 'clear‿upbeat | breathe right‿alongside you', blanks: ['upbeat', 'woodwinds'], phrases: [{ text: 'breathe right alongside you', phonetic: '/briːð raɪt əˈlɒŋsaɪd juː/', meaning: '与你同频呼吸', tip: '室内乐与协奏曲合作的高级词汇' }] },
      { en: 'Let’s hold the fermata a fraction longer before the cadenza so the hall resonance settles completely.', zh: '华彩之前我们把延长音多留一丝，让音乐厅的余响彻底落定。', phonetic: 'a fraction longer | resonance settles', blanks: ['fermata', 'resonance'], phrases: [{ text: 'so the hall resonance settles', phonetic: '/səʊ ðə hɔːl ˈrezənəns ˈsetəlz/', meaning: '让音乐厅的余震/余响沉淀下来', tip: '和你的舞台留白理念高度契合' }] },
      { en: 'After your final trill, I’ll catch your eye on the resolution and bring the strings back in pianissimo.', zh: '你的最后一个颤音结束后，我会在解决音时与你眼神确认，再把弦乐极弱带回。', phonetic: 'catch your‿eye | strings back‿in pianissimo', blanks: ['trill', 'resolution'], phrases: [{ text: 'catch your eye on the resolution', phonetic: '/kætʃ jɔːr aɪ ɒn ðə ˌrezəˈluːʃən/', meaning: '在和声解决处眼神接应', tip: '协奏曲实景高频句' }] },
      { en: 'Do you feel the brass balance is covering your left hand in the recap, or does it project cleanly?', zh: '再现部里你觉得铜管的音量盖住你左手了吗，还是能清晰透出来？', phonetic: 'covering your left hand | project cleanly', blanks: ['brass', 'project'], phrases: [{ text: 'project cleanly', phonetic: '/prəˈdʒekt ˈkliːnli/', meaning: '清晰透亮地传出来', tip: '舞台声学反馈高频短语' }] }
    ]
  },
  {
    id: 'mat-comp-7', track: 'competition', level: 'C1 · 选琴环节沟通',
    title: 'Piano Selection · Comparing Action & Voicing Between Two Grands',
    subtitle: '国际大赛 15 分钟选琴：对比两台九尺音乐会三角琴的手感与音色',
    strategy: '掌握精准琴键手感词汇（escapement, repetition, singing tone, brilliance）。',
    question: 'Why did the pianist ultimately favor Instrument B over Instrument A?',
    options: ['Instrument B was louder in every register', 'Instrument B offered more responsive repetition and a wider palette of soft colors', 'Instrument A had broken pedals'],
    answerIdx: 1,
    sentences: [
      { en: 'Instrument A has an impressive bass boom, yet the middle register feels slightly resistant under quick repeated notes.', zh: 'A 号琴的低音共鸣很震撼，但中音区在快速同音反复时手感略显沉滞。', phonetic: 'impressive bass boom | slightly resistant', blanks: ['resistant', 'repeated'], phrases: [{ text: 'feels slightly resistant', phonetic: '/fiːlz ˈslaɪtli rɪˈzɪstənt/', meaning: '手感略显阻力偏大/沉滞', tip: '选琴时替代 too heavy 的专业表达' }] },
      { en: 'On Instrument B, the escapement is remarkably crisp, which gives me much finer control in pianissimo passages.', zh: 'B 号琴的擒纵点非常干脆利落，让我在极弱段落里有更精细的掌控感。', phonetic: 'escapement‿is remarkably crisp | finer control', blanks: ['escapement', 'crisp'], phrases: [{ text: 'the escapement is remarkably crisp', phonetic: '/ði ɪˈskeɪpmənt ɪz rɪˈmɑːkəbli krɪsp/', meaning: '擒纵点反馈极为干脆精准', tip: '技师一听就懂的专业术语' }] },
      { en: 'Listen to how the upper treble sustains a singing line without turning glassy when pushed to fortissimo.', zh: '听它的高音区在推到极强时，依然保持歌唱性延音而不会变脆发炸。', phonetic: 'sustains a singing line | turning glassy', blanks: ['sustains', 'glassy'], phrases: [{ text: 'without turning glassy', phonetic: '/wɪˈðaʊt ˈtɜːnɪŋ ˈɡlɑːsi/', meaning: '不会发硬、出现刺耳的玻璃/金属声', tip: '精准描述高音音色品质' }] },
      { en: 'Even with half-pedaling, the harmonic colors blend smoothly rather than blurring the counterpoint.', zh: '即便用半踏板，和声色彩也能顺滑融合，不会把复调线条糊掉。', phonetic: 'half-pedaling | blurring the counterpoint', blanks: ['blend', 'counterpoint'], phrases: [{ text: 'rather than blurring the counterpoint', phonetic: '/ˈrɑːðə ðæn ˈblɜːrɪŋ ðə ˈkaʊntəpɔɪnt/', meaning: '而不是把复调对位糊掉', tip: '展现高级音乐听觉标准' }] },
      { en: 'I’ll lock in Instrument B—could the technician just check the una corda travel before tomorrow’s round?', zh: '我定 B 号琴——能否请调律技师在明天比赛前顺手检查一下弱音踏板的行程？', phonetic: 'lock‿in Instrument B | una corda travel', blanks: ['technician', 'travel'], phrases: [{ text: 'lock in Instrument B', phonetic: '/lɒk ɪn ˈɪnstrəmənt biː/', meaning: '敲定/锁定 B 号琴', tip: '地道简洁的决定表达' }] }
    ]
  },
  {
    id: 'mat-comp-8', track: 'competition', level: 'C1 · 艺术经纪与演出合同',
    title: 'Artist Management · Discussing Recital Programming & Touring',
    subtitle: '海外经纪人洽谈独奏会曲目单架构、加演与巡演日程',
    strategy: '注意商谈礼貌语气与节目策划表达（dramatic arc, encore, pacing, fee structure）。',
    question: 'What did the concert presenter appreciate most about the proposed program?',
    options: ['That it only included short pop transcriptions', 'Its cohesive dramatic arc linking Bach’s counterpoint with Chopin’s late works', 'That it lasted less than thirty minutes'],
    answerIdx: 1,
    sentences: [
      { en: 'We loved the dramatic arc of your proposed program—pairing Bach’s architectural clarity with late Chopin works brilliantly.', zh: '我们非常喜欢你这份曲目单的戏剧弧线——把巴赫的建筑清晰感与晚期肖邦并置非常出彩。', phonetic: 'dramatic‿arc | architectural clarity', blanks: ['arc', 'clarity'], phrases: [{ text: 'the dramatic arc of your program', phonetic: '/ðə drəˈmætɪk ɑːk əv jɔː ˈprəʊɡræm/', meaning: '曲目单整体的戏剧张力弧线', tip: '欧洲音乐厅策划高频表达' }] },
      { en: 'To keep the first half tightly paced around forty minutes, would you consider opening directly with the Partita?', zh: '为了让上半场节奏紧凑控制在 40 分钟左右，你考虑直接以组曲开场吗？', phonetic: 'tightly paced | opening directly with', blanks: ['paced', 'opening'], phrases: [{ text: 'keep the first half tightly paced', phonetic: '/kiːp ðə fɜːst hɑːf ˈtaɪtli peɪst/', meaning: '让上半场节奏紧凑不拖沓', tip: '演出统筹实用表达' }] },
      { en: 'Audiences here are deeply attentive, so a quiet, contemplative encore often leaves a stronger impression than fireworks.', zh: '这里的听众非常专注，所以一首沉静内省的加演往往比炫技烟火更令人难忘。', phonetic: 'deeply attentive | contemplative encore', blanks: ['attentive', 'contemplative'], phrases: [{ text: 'a quiet, contemplative encore', phonetic: '/ə ˈkwaɪət kənˈtemplətɪv ˈɒŋkɔː/', meaning: '一首沉静深思的返场加演', tip: '极具品位的艺术讨论词汇' }] },
      { en: 'We’ll arrange at least three hours of private hall access on the morning of the recital for acoustic acclimatization.', zh: '演出当天上午我们会安排至少三小时的独享音乐厅时间供你适应声学。', phonetic: 'private hall access | acoustic acclimatization', blanks: ['access', 'acclimatization'], phrases: [{ text: 'private hall access', phonetic: '/ˈpraɪvət hɔːl ˈækses/', meaning: '独享音乐厅试琴时段', tip: '海外演出沟通必备表达' }] },
      { en: 'Once we finalize the program notes, our press team would love a short quote on what ties these pieces together.', zh: '曲目导赏定稿后，我们的宣传团队希望你给一段简短寄语，谈谈这些作品之间的内在联系。', phonetic: 'finalize the program notes | ties these pieces together', blanks: ['finalize', 'ties'], phrases: [{ text: 'what ties these pieces together', phonetic: '/wɒt taɪz ðiːz ˈpiːsɪz təˈɡeðə/', meaning: '将这些作品串联在一起的主线', tip: '音乐会导赏采访高频问题' }] }
    ]
  },
  {
    id: 'mat-comp-9', track: 'competition', level: 'C1 · 赛前心理与访谈',
    title: 'Backstage Green Room · Handling Nerves Before Going Onstage',
    subtitle: '与同台参赛选手及主持人交流上台前如何转化紧张感',
    strategy: '辨识口语缩略与情绪调节地道词汇（butterflies, autopilot, anchor, present）。',
    question: 'How does the pianist keep adrenaline from speeding up the opening tempo?',
    options: ['By drinking two cups of espresso right before walking out', 'By pausing briefly at the bench to breathe and hear two silent measures internally', 'By skipping the repeat signs'],
    answerIdx: 1,
    sentences: [
      { en: 'People assume seasoned performers never get butterflies, yet that surge of energy is actually what sharpens your listening.', zh: '大家以为老练的演奏家从不紧张，其实那股涌动的能量反而能让听觉更敏锐。', phonetic: 'never get butterflies | surge of energy', blanks: ['butterflies', 'sharpens'], phrases: [{ text: 'get butterflies', phonetic: '/ɡet ˈbʌtəflaɪz/', meaning: '上台前心里七上八下/轻微紧张', tip: '比 feel nervous 地道得多的母语习语' }] },
      { en: 'The real danger isn’t nervousness itself—it’s letting adrenaline push your hands onto autopilot.', zh: '真正的危险不是紧张本身，而是任由肾上腺素把双手推入自动驾驶惯性。', phonetic: 'push your hands‿onto autopilot', blanks: ['adrenaline', 'autopilot'], phrases: [{ text: 'push your hands onto autopilot', phonetic: '/pʊʃ jɔː hændz ˈɒntuː ˈɔːtəʊˌpaɪlət/', meaning: '把双手推入机械自动驾驶状态', tip: '直接对应你的“从驾驶员变成副驾驶”理念' }] },
      { en: 'So before I touch the keys, I rest my hands on my lap for three seconds and hear two calm measures inside.', zh: '所以落键前我会把双手放腿上停三秒，在心里先听两小节沉稳的拍子。', phonetic: 'rest my hands‿on my lap | two calm measures', blanks: ['lap', 'measures'], phrases: [{ text: 'hear two calm measures inside', phonetic: '/hɪə tuː kɑːm ˈmeʒəz ɪnˈsaɪd/', meaning: '在内心听觉里先默听两小节稳拍', tip: '面试官最爱听的具象演奏细节' }] },
      { en: 'If a tiny slip happens mid-phrase, I exhale immediately and steer straight toward the next structural landmark.', zh: '如果乐句中途出了一点小滑音，我立刻吐气，直奔下一个结构地标。', phonetic: 'exhale immediately | structural landmark', blanks: ['exhale', 'landmark'], phrases: [{ text: 'steer straight toward the next landmark', phonetic: '/stɪə streɪt təˈwɔːd ðə nekst ˈlændmɑːk/', meaning: '稳稳转向下一个结构锚点（歇脚点）', tip: '把“歇脚点”翻译成高级舞台英语' }] },
      { en: 'Audiences rarely remember a single smudged note, but they always feel whether the musical pulse stayed alive.', zh: '听众很少会记住某一个擦边的音，但他们永远能感受到音乐的脉搏是否始终活着。', phonetic: 'a single smudged note | pulse stayed alive', blanks: ['smudged', 'pulse'], phrases: [{ text: 'a single smudged note', phonetic: '/ə ˈsɪŋɡəl smʌdʒd nəʊt/', meaning: '某一个轻微擦脏/蹭到的音', tip: '比 wrong note 更细腻准确' }] }
    ]
  },
  {
    id: 'mat-comp-10', track: 'competition', level: 'C1 · 室内乐排练沟通',
    title: 'Chamber Music · Balancing Piano with Violin & Cello',
    subtitle: '钢琴三重奏排练：与弦乐搭档磨合弓速、共鸣与声部交接',
    strategy: '捕捉柔和提议句型（what if we, would it help if, match your bow speed）。',
    question: 'How did the pianist adjust accompaniment in the slow movement?',
    options: ['By playing an octave higher', 'By lightening the chordal voicing so the cello’s baritone register sings through effortlessly', 'By keeping the lid fully open'],
    answerIdx: 1,
    sentences: [
      { en: 'In bar forty-two, let me match the slow draw of your bow rather than hitting the downbeat too percussively.', zh: '第 42 小节让我配合你缓慢的运弓速度，不要把第一拍弹得太有打击感。', phonetic: 'match the slow draw‿of your bow | percussively', blanks: ['draw', 'percussively'], phrases: [{ text: 'hitting the downbeat too percussively', phonetic: '/ˈhɪtɪŋ ðə ˈdaʊnbiːt tuː pəˈkʌsɪvli/', meaning: '把重拍弹得过于敲击感', tip: '室内乐音色沟通高频词' }] },
      { en: 'If I thin out the middle notes of my chord, the cello’s baritone register will ring right through the texture.', zh: '如果我把和弦中间音放轻一点，大提琴的男中音区就能直接穿透织体唱出来。', phonetic: 'thin‿out the middle notes | ring right through', blanks: ['texture', 'ring'], phrases: [{ text: 'thin out the middle notes', phonetic: '/θɪn aʊt ðə ˈmɪdəl nəʊts/', meaning: '把和弦内声部收薄/让出空间', tip: '极其地道的声部让位表达' }] },
      { en: 'Would it help if we keep the short lid stick during rehearsal and check the full stick once we move onstage?', zh: '排练时先支半盖，等上舞台后再试全盖，这样会不会更好？', phonetic: 'short lid stick | move‿onstage', blanks: ['stick', 'rehearsal'], phrases: [{ text: 'keep the short lid stick', phonetic: '/kiːp ðə ʃɔːt lɪd stɪk/', meaning: '支起短撑杆（半开琴盖）', tip: '排练室高频实景词' }] },
      { en: 'Let’s trade that chromatic motif like a genuine conversation instead of waiting mechanically for our turns.', zh: '让我们把那个半音动机当成真正的对话来抛接，而不是机械地干等轮到自己。', phonetic: 'trade that chromatic motif | genuine conversation', blanks: ['motif', 'mechanically'], phrases: [{ text: 'trade that motif like a conversation', phonetic: '/treɪd ðæt məʊˈtiːf laɪk ə ˌkɒnvəˈseɪʃən/', meaning: '像对话般抛接那个音乐动机', tip: '室内乐排练极佳沟通句' }] },
      { en: 'That transition finally clicked—the breathing between all three of us felt completely effortless.', zh: '这个过渡终于严丝合缝对上了——我们三个人之间的呼吸完全浑然一体。', phonetic: 'finally clicked | completely effortless', blanks: ['transition', 'clicked'], phrases: [{ text: 'that transition finally clicked', phonetic: '/ðæt trænˈzɪʃən ˈfaɪnəli klɪkt/', meaning: '那个衔接终于严丝合缝对上了', tip: '自然鲜活的欧美排练口语' }] }
    ]
  },
  {
    id: 'mat-comp-11', track: 'competition', level: 'C1 · 音乐学院面试',
    title: 'Conservatory Audition · Explaining Your Artistic Identity',
    subtitle: '欧美顶尖音乐学院面试：教授追问你的曲目视野与教学理想',
    strategy: '学习结构化陈述艺术观的逻辑衔接（first and foremost, over the past few years, ultimately）。',
    question: 'What distinguishes the applicant’s approach to Romantic repertoire?',
    options: ['Maximizing volume at every climax', 'Grounding Romantic expressiveness in classical structural discipline and vocal phrasing', 'Avoiding all pedals'],
    answerIdx: 1,
    sentences: [
      { en: 'Over the past few years, my greatest shift has been listening to Romantic works through a classical lens.', zh: '过去几年我最大的转变，是用古典主义的视角去倾听浪漫派作品。', phonetic: 'my greatest shift | through a classical lens', blanks: ['shift', 'lens'], phrases: [{ text: 'through a classical lens', phonetic: '/θruː ə ˈklæsɪkəl lenz/', meaning: '以古典主义的视角/棱镜审视', tip: '面试学术陈述加分表达' }] },
      { en: 'Chopin deeply revered Bach and Mozart, so excessive sentimentality actually obscures the elegance of his counterpoint.', zh: '肖邦深切敬仰巴赫与莫扎特，所以过度滥情反而会遮蔽他复调线条的优雅。', phonetic: 'deeply revered | obscures the elegance', blanks: ['revered', 'obscures'], phrases: [{ text: 'excessive sentimentality obscures the elegance', phonetic: '/ɪkˈsesɪv ˌsentɪmenˈtæləti əbˈskjʊəz ði ˈelɪɡəns/', meaning: '过度滥情会遮蔽优雅格调', tip: '直接对应你的肖邦审美心得' }] },
      { en: 'When I learn a new concerto, I spend the first week studying the full orchestral score away from the keyboard.', zh: '学一首新协奏曲时，我第一周会离开钢琴先研读总谱。', phonetic: 'full orchestral score | away from the keyboard', blanks: ['orchestral', 'score'], phrases: [{ text: 'studying the full orchestral score', phonetic: '/ˈstʌdiɪŋ ðə fʊl ɔːˈkestrəl skɔː/', meaning: '研读完整交响总谱', tip: '体现成熟演奏家思维' }] },
      { en: 'I’m drawn to your studio because you encourage students to build an unmistakable personal voice rather than imitating recordings.', zh: '贵工作室最吸引我的是，您鼓励学生建立无可替代的个人声音，而非模仿唱片。', phonetic: 'unmistakable personal voice | imitating recordings', blanks: ['unmistakable', 'imitating'], phrases: [{ text: 'an unmistakable personal voice', phonetic: '/ən ˌʌnmɪˈsteɪkəbəl ˈpɜːsənəl vɔɪs/', meaning: '极具辨识度的个人艺术之声', tip: '面试套磁/陈述志愿绝佳句型' }] },
      { en: 'Ultimately, technique is only meaningful when it disappears completely in service of the composer’s narrative.', zh: '归根结底，只有当技术彻底隐形并服务于作曲家的叙事时，它才真正有意义。', phonetic: 'disappears completely | in service of', blanks: ['disappears', 'narrative'], phrases: [{ text: 'in service of the composer’s narrative', phonetic: '/ɪn ˈsɜːvɪs əv ðə kəmˈpəʊzəz ˈnærətɪv/', meaning: '服务于作曲家的叙事脉络', tip: '收尾升华高分表达' }] }
    ]
  },
  {
    id: 'mat-comp-12', track: 'competition', level: 'B2+ · 国际巡演生活',
    title: 'Festival Hospitality · Navigating Jet Lag & Practice Schedules',
    subtitle: '音乐节报到与志愿者沟通倒时差、琴房预订与饮食安排',
    strategy: '练习实用礼貌请求与时间调度表达（slot, jet-lagged, acoustic upright, dietary）。',
    question: 'What practice arrangement did the festival coordinator offer for the morning?',
    options: ['A two-hour slot in Studio 4 before the afternoon dress rehearsal', 'Practicing in the hotel lobby at midnight', 'Sharing one piano with four players'],
    answerIdx: 0,
    sentences: [
      { en: 'Welcome to the festival! You must be pretty jet-lagged after that overnight connection from Asia.', zh: '欢迎来到音乐节！从亚洲坐通宵转机过来，你现在肯定倒时差很累了吧。', phonetic: 'pretty jet-lagged | overnight connection', blanks: ['jet-lagged', 'connection'], phrases: [{ text: 'pretty jet-lagged', phonetic: '/ˈprɪti ˈdʒet læɡd/', meaning: '时差反应挺重', tip: '国际出行寒暄高频词' }] },
      { en: 'We’ve reserved a two-hour slot for you in Studio Four tomorrow morning ahead of the dress rehearsal.', zh: '明天上午彩排前，我们已在四号琴房为你预留了两小时练琴时段。', phonetic: 'two-hour slot | ahead of the dress rehearsal', blanks: ['slot', 'rehearsal'], phrases: [{ text: 'ahead of the dress rehearsal', phonetic: '/əˈhed əv ðə dres rɪˈhɜːsəl/', meaning: '在带装彩排之前', tip: '场馆日程实用短语' }] },
      { en: 'If you’d like an extra hour in the evening, just drop a quick note at the artist desk before three.', zh: '如果晚上想多加一小时，下午三点前在艺术家接待台留个言就行。', phonetic: 'drop a quick note | artist desk', blanks: ['extra', 'desk'], phrases: [{ text: 'drop a quick note', phonetic: '/drɒp ə kwɪk nəʊt/', meaning: '随手留个言/发条简短消息', tip: '自然亲切的欧美职场口语' }] },
      { en: 'Also, let us know if you have any dietary preferences before tonight’s welcome dinner with the jury.', zh: '另外，今晚与评委的欢迎晚宴前，如果有任何忌口或饮食偏好请告诉我们。', phonetic: 'dietary preferences | welcome dinner', blanks: ['dietary', 'preferences'], phrases: [{ text: 'dietary preferences', phonetic: '/ˈdaɪətəri ˈprefərənsɪz/', meaning: '饮食偏好/忌口', tip: '海外接待高频标准表达' }] },
      { en: 'The shuttle to the hall leaves every twenty minutes from the side entrance, and your badge covers local transit too.', zh: '去音乐厅的摆渡车每 20 分钟从侧门发车，你的参赛证也可以免费坐当地公交。', phonetic: 'shuttle to the hall | covers local transit', blanks: ['shuttle', 'transit'], phrases: [{ text: 'your badge covers local transit', phonetic: '/jɔː bædʒ ˈkʌvəz ˈləʊkəl ˈtrænzɪt/', meaning: '你的证件包含当地公共交通免费通行', tip: '欧洲音乐节常见福利表达' }] }
    ]
  },
  {
    id: 'mat-comp-13', track: 'competition', level: 'C1 · 媒体播客长访谈',
    title: 'Classical Radio Podcast · Why Live Performance Still Matters',
    subtitle: '做客欧美古典电台播客：探讨现场音乐会为何不可替代',
    strategy: '训练深层观点表达与比喻句听辨（unrepeatable, communal silence, algorithm）。',
    question: 'According to the speaker, what makes live performance irreplaceable in the streaming era?',
    options: ['Tickets are always cheaper than streaming', 'The shared, unrepeatable risk and communal silence between performer and audience', 'Live audio has zero background noise'],
    answerIdx: 1,
    sentences: [
      { en: 'Studio recordings can be edited to sterile perfection, yet they inevitably freeze a piece in a single mood.', zh: '录音室唱片可以剪辑到无菌般的完美，但不可避免地把作品凝固在了单一情绪里。', phonetic: 'sterile perfection | inevitably freeze', blanks: ['sterile', 'inevitably'], phrases: [{ text: 'edited to sterile perfection', phonetic: '/ˈedɪtɪd tuː ˈsteraɪl pəˈfekʃən/', meaning: '剪辑到毫无生气的无菌完美', tip: '极具思辨力的评论表达' }] },
      { en: 'In a concert hall, you feel the communal silence of a thousand strangers leaning into the same fragile pianissimo.', zh: '在音乐厅里，你能感受到一千位陌生人共同屏息、倾身聆听同一句脆弱极弱奏的寂静。', phonetic: 'communal silence | fragile pianissimo', blanks: ['communal', 'fragile'], phrases: [{ text: 'the communal silence', phonetic: '/ðə kəˈmjuːnəl ˈsaɪləns/', meaning: '全场共享的屏息寂静', tip: '极富画面感的文学表达' }] },
      { en: 'That element of live risk is precisely what keeps classical music electric rather than turning it into a museum exhibit.', zh: '正是这种现场不可预测的风险感，让古典音乐保持电光石火的生命力，而非沦为博物馆展品。', phonetic: 'live risk | museum exhibit', blanks: ['electric', 'exhibit'], phrases: [{ text: 'turning it into a museum exhibit', phonetic: '/ˈtɜːnɪŋ ɪt ˈɪntuː ə mjuːˈziːəm ɪɡˈzɪbɪt/', meaning: '使其沦为陈旧的博物馆展品', tip: '文化类高频高端隐喻' }] },
      { en: 'Every hall teaches you something unexpected about a score you thought you already knew by heart.', zh: '每一座音乐厅都会教会你关于一部自以为早已烂熟于心的作品的新东西。', phonetic: 'something unexpected | knew by heart', blanks: ['unexpected', 'heart'], phrases: [{ text: 'knew by heart', phonetic: '/njuː baɪ hɑːt/', meaning: '烂熟于心/倒背如流', tip: '地道背谱表达' }] },
      { en: 'When an audience walks out humming a phrase they’d never noticed before, the whole evening has succeeded.', zh: '当听众散场时哼着一句他们以前从未留意的乐句走出大厅，整场演出就圆满了。', phonetic: 'walks‿out humming | never noticed before', blanks: ['humming', 'succeeded'], phrases: [{ text: 'walks out humming a phrase', phonetic: '/wɔːks aʊt ˈhʌmɪŋ ə freɪz/', meaning: '哼着一句旋律散场离去', tip: '温暖真挚的访谈结尾句' }] }
    ]
  },
  {
    id: 'mat-comp-14', track: 'competition', level: 'C1 · 评委赛后复盘',
    title: 'Post-Competition Jury Feedback · Translating Criticism into Growth',
    subtitle: '赛后主动向评委请教：如何礼貌接纳批评并转化为练琴方案',
    strategy: '重点辨听评委委婉批评（albeit, pacing, architectural sense, coloristic variety）。',
    question: 'What constructive advice did the juror offer regarding the Beethoven movement?',
    options: ['To play every sforzando twice as loud', 'To preserve tighter rhythmic continuity across the lyrical second theme', 'To switch to a different composer'],
    answerIdx: 1,
    sentences: [
      { en: 'Your command of tone color in the Chopin was genuinely captivating, especially the way you tapered phrase endings.', zh: '你在肖邦里对音色层次的掌控非常迷人，尤其是你收束乐句结尾的方式。', phonetic: 'genuinely captivating | tapered phrase endings', blanks: ['captivating', 'tapered'], phrases: [{ text: 'tapered phrase endings', phonetic: '/ˈteɪpəd freɪz ˈendɪŋz/', meaning: '细腻渐收乐句结尾', tip: '精准描述句尾收音的高级动词 taper' }] },
      { en: 'In the Beethoven, however, the second theme relaxed slightly too much, which loosened the architectural tension.', zh: '不过在贝多芬里，第二主题放得略微松了一些，削弱了整体的建筑张力。', phonetic: 'loosened the architectural tension', blanks: ['relaxed', 'tension'], phrases: [{ text: 'loosened the architectural tension', phonetic: '/ˈluːsənd ði ˌɑːkɪˈtektʃərəl ˈtenʃən/', meaning: '松懈了结构上的建筑张力', tip: '古典奏鸣曲评语高频短语' }] },
      { en: 'Try maintaining an underlying rhythmic pulse even in the most tender moments so the contrast feels organic.', zh: '哪怕在最温柔的段落里也试着守住底层的节奏脉动，这样对比会显得更有机自然。', phonetic: 'underlying rhythmic pulse | feels organic', blanks: ['underlying', 'organic'], phrases: [{ text: 'an underlying rhythmic pulse', phonetic: '/ən ˌʌndəˈlaɪɪŋ ˈrɪðmɪk pʌls/', meaning: '潜藏于底层的稳定节奏脉动', tip: '精准表达“节奏是命脉”' }] },
      { en: 'Thank you so much for pointing that out—I hadn’t realized how much momentum I was giving away in that transition.', zh: '非常感谢您指出这一点——我之前没意识到自己在那个过渡里丢掉了这么多推进力。', phonetic: 'pointing that‿out | giving away momentum', blanks: ['momentum', 'transition'], phrases: [{ text: 'giving away momentum', phonetic: '/ˈɡɪvɪŋ əˈweɪ məʊˈmentəm/', meaning: '无意中丢掉推进势能', tip: '大师课/评委复盘高情商回应' }] },
      { en: 'You have real stage presence; keep refining that structural discipline and you’ll go very far.', zh: '你有真正的舞台气场；继续打磨这种结构自律感，你会走得非常远。', phonetic: 'real stage presence | structural discipline', blanks: ['presence', 'discipline'], phrases: [{ text: 'real stage presence', phonetic: '/rɪəl steɪdʒ ˈprezəns/', meaning: '真正的舞台气场与掌控力', tip: '演艺界高频赞誉词' }] }
    ]
  },
  {
    id: 'mat-comp-15', track: 'competition', level: 'C1 · 音乐史导赏讲解',
    title: 'Pre-Concert Talk · Introducing Schumann’s Dual Personas',
    subtitle: '音乐会前导赏发言：向海外听众清晰介绍舒曼作品中的双重性格',
    strategy: '练习面向听众口头导赏的清晰节奏与过渡词（imagine, on the one hand, listen out for）。',
    question: 'What did the speaker ask the audience to listen out for during the performance?',
    options: ['How many times the pianist changes seats', 'The sudden dialogue between impulsive passion and hushed introspection', 'A hidden drum solo'],
    answerIdx: 1,
    sentences: [
      { en: 'Before we begin, I’d love to share a quick compass for navigating Schumann’s imaginative world tonight.', zh: '演出开始前，我想分享一个小指南针，带大家走进今晚舒曼充满想象力的世界。', phonetic: 'a quick compass | navigating Schumann’s world', blanks: ['compass', 'navigating'], phrases: [{ text: 'a quick compass for navigating', phonetic: '/ə kwɪk ˈkʌmpəs fɔː ˈnævɪɡeɪtɪŋ/', meaning: '用来导览/理解的简明指南针', tip: '音乐会导赏极佳开场隐喻' }] },
      { en: 'Schumann invented two fictional alter egos: fiery, impulsive Florestan and dreamy, introspective Eusebius.', zh: '舒曼创造了两重虚构人格：炽热冲动的弗洛雷斯坦，与梦幻内省的欧塞比乌斯。', phonetic: 'fictional alter egos | dreamy, introspective', blanks: ['fictional', 'introspective'], phrases: [{ text: 'fictional alter egos', phonetic: '/ˈfɪkʃənəl ˌɔːltər ˈiːɡəʊz/', meaning: '虚构的另一重自我/分身', tip: '艺术史导赏精准词汇' }] },
      { en: 'As you listen, notice how a stormy outburst can vanish within a single bar into a hushed whisper.', zh: '聆听时请留意，一阵暴风骤雨般的爆发如何在短短一小节内骤然化作轻声呢喃。', phonetic: 'stormy outburst | hushed whisper', blanks: ['outburst', 'hushed'], phrases: [{ text: 'vanish into a hushed whisper', phonetic: '/ˈvænɪʃ ˈɪntuː ə hʌʃt ˈwɪspə/', meaning: '骤然隐入轻声呢喃', tip: '极富听觉画面感的描述' }] },
      { en: 'Listen out for the recurring five-note motto that quietly weaves these contrasting scenes into one diary.', zh: '请留意那个反复出现的五音动机，它悄然把这些反差强烈的场景编织成同一本日记。', phonetic: 'Listen‿out for | recurring motto', blanks: ['recurring', 'weaves'], phrases: [{ text: 'listen out for the recurring motto', phonetic: '/ˈlɪsən aʊt fɔː ðə rɪˈkɜːrɪŋ ˈmɒtəʊ/', meaning: '留意听那个反复出现的核心动机', tip: '导赏与观众互动必用短语' }] },
      { en: 'I hope you enjoy discovering those sudden shifts of light and shadow with me tonight.', zh: '愿大家今晚与我一同享受发现这些骤然光影变幻的乐趣。', phonetic: 'shifts of light and shadow', blanks: ['shifts', 'shadow'], phrases: [{ text: 'sudden shifts of light and shadow', phonetic: '/ˈsʌdən ʃɪfts əv laɪt ænd ˈʃædəʊ/', meaning: '光影的骤然明暗转换', tip: '优雅收束音乐会导赏' }] }
    ]
  },
  {
    id: 'mat-comp-16', track: 'competition', level: 'B2+ · 乐器物流与保险',
    title: 'Tour Logistics · Stage Lighting, Bench Height & Acoustics Check',
    subtitle: '走台前与舞台经理确认琴凳高度、聚光灯眩光与上台动线',
    strategy: '掌握舞台技术对接的高频细节词（hydraulic bench, glare, stagehand, bow）。',
    question: 'What lighting adjustment did the pianist politely request during soundcheck?',
    options: ['Turning off all lights in the entire building', 'Dimming the overhead spotlight slightly to reduce glare on the black keys', 'Adding flashing colored disco lights'],
    answerIdx: 1,
    sentences: [
      { en: 'Could we swap this twist-knob stool for a hydraulic bench? It’s much quieter when I shift weight.', zh: '能把这个旋钮琴凳换成液压琴凳吗？我转移重心时液压凳更稳、不会咯吱响。', phonetic: 'hydraulic bench | shift weight', blanks: ['hydraulic', 'weight'], phrases: [{ text: 'a hydraulic bench', phonetic: '/ə haɪˈdrɒlɪk bentʃ/', meaning: '液压升降琴凳', tip: '演出走台实用专业词' }] },
      { en: 'The overhead spotlight is casting a sharp glare right across the upper register—could we soften it by ten percent?', zh: '头顶那盏追光灯在高音区琴键上反光太刺眼了——能稍微调暗 10% 吗？', phonetic: 'casting a sharp glare | soften it by ten percent', blanks: ['glare', 'soften'], phrases: [{ text: 'casting a sharp glare', phonetic: '/ˈkɑːstɪŋ ə ʃɑːp ɡleə/', meaning: '投下刺眼的反光/眩光', tip: '舞台灯光沟通高频句' }] },
      { en: 'Should I enter from stage left and take my first bow facing the center balcony?', zh: '我是从舞台左侧上场，然后面向中央楼座行第一个鞠躬礼吗？', phonetic: 'enter from stage left | center balcony', blanks: ['bow', 'balcony'], phrases: [{ text: 'enter from stage left', phonetic: '/ˈentə frəm steɪdʒ left/', meaning: '从舞台左侧（演奏者视角左侧）上场', tip: '欧美剧场标准方位词' }] },
      { en: 'If the hall warms up once the audience fills in, the tuning tech will touch up the unisons during intermission.', zh: '观众坐满后大厅温度升高的话，调律技师会在中场休息时微调同度音。', phonetic: 'audience fills‿in | touch‿up the unisons', blanks: ['intermission', 'unisons'], phrases: [{ text: 'touch up the unisons', phonetic: '/tʌtʃ ʌp ðə ˈjuːnɪsənz/', meaning: '微调同度琴弦音准', tip: '音乐厅中场调律地道动词 touch up' }] },
      { en: 'Everything feels super comfortable now—thanks to the whole crew for making the setup so seamless.', zh: '现在一切都特别舒服——感谢全体幕后团队把布置安排得如此丝滑顺畅。', phonetic: 'making the setup so seamless', blanks: ['crew', 'seamless'], phrases: [{ text: 'making the setup so seamless', phonetic: '/ˈmeɪkɪŋ ðə ˈsetʌp səʊ ˈsiːmləs/', meaning: '把现场筹备安排得天衣无缝', tip: '高情商致谢舞台工作人员' }] }
    ]
  }
];
