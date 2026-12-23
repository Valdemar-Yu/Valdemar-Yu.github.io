// Each pair of strings is [English, 中文]. Research prototypes stay separate from published work.
const interests = [
  {
    title: ["Memory for streaming video", "长程流式视频记忆"],
    body: ["A viewer can ask about a brief event long after it happened. I study how to divide a fixed memory budget between recent details and earlier evidence.",
           "观众可能在很久以后才问起一闪而过的细节。我研究如何在固定的记忆预算下，为近期画面和早期证据分配空间。"]
  },
  {
    title: ["Real-time multimodal interaction", "实时全模态交互"],
    body: ["In Bica, a local model handles live conversation while a remote model reasons in the background. I study when a delayed reply is still useful after the speaker changes their mind.",
           "在 Bica 原型中，端侧模型负责实时对话，云端模型在后台推理。我关心的是，当用户中途改口，迟到的推理结果是否还值得说出口。"]
  }
]
const papers = [
  {
    slug:"wu2026dual", short:"IEEE TNNLS", year:"2026",
    title:"Dual-Teacher and Dual-Prompt Pool for Few-Shot Dialog State Tracking",
    authors:["Di Wu","Yuheng Li","Zhizhi Yu"],
    journal:"IEEE Transactions on Neural Networks and Learning Systems",
    volume:"37",number:"9",pages:"4106--4120",
    doi:"10.1109/TNNLS.2026.3659341"
  },
  {
    slug:"wu2025cater",short:"EMNLP Findings",year:"2025",
    title:"CaTER: A Framework for Context-aware Topology Entity Retrieval Contrastive Learning in End-to-End Task-Oriented Dialogue Systems",
    authors:["Di Wu","Zhizhi Yu"],
    booktitle:"Findings of the Association for Computational Linguistics: EMNLP 2025",
    pages:"11633--11648", doi:"10.18653/v1/2025.findings-emnlp.624",
    url:"https://aclanthology.org/2025.findings-emnlp.624/",
    pdf:"https://aclanthology.org/2025.findings-emnlp.624.pdf"
  },
  {
    slug:"wu2025catcpr",short:"ICIC",year:"2025",
    title:"CAT-CPR-TOD: A Framework for Context-Aware Training with Clue-Guided Prompt Reasoning in Task-Oriented Dialogue",
    authors:["Di Wu","Zhizhi Yu","Yuheng Li"],
    booktitle:"Advanced Intelligent Computing Technology and Applications",pages:"174--185",
    doi:"10.1007/978-981-96-9994-0_15"
  }
]
const projects = [
  {name:"Baton",path:"Baton",body:["A workflow for coordinating coding agents. One agent plans the work, another carries it out, and a third reviews the evidence.","把任务规划、代码执行和结果审查交给不同的智能体，让协作者可以回看每次决策的依据。"]},
  {name:"HarnessHop",path:"harnesshop",body:["Move a coding session from Codex to Hermes with its tool calls, results and conversation history intact.","把 Codex 会话迁移到 Hermes，同时保留对话历史、工具调用和执行结果。"]},
  {name:"MIL Paper Advisor",path:"mil-paper-advisor",body:["A set of tools for shaping a paper’s argument, checking experiments and designing figures with the author.","一组辅助科研写作的工具，帮助作者梳理论证、检查实验设计和绘制论文插图。"]}
]
const notes = [
  {
    slug:"evidence",tag:["Video memory","视频记忆"],
    title:["Does keeping more frames preserve more evidence?","保留更多帧，就能留下更多证据吗？"],
    paragraphs:[
      ["Imagine a camera pointed at a desk for an hour. A hand puts a key under a book, then leaves. For the next fifty minutes, the book barely moves.","想象一台摄像机对着书桌拍了一个小时。一只手把钥匙藏到书下，随后离开。接下来五十分钟，书几乎没动过。"],
      ["If I ask where the key is, a thousand sharp pictures of that book may be less useful than one blurry frame of the hand. If I ask about the title on the spine, the ranking flips.","如果我问钥匙在哪里，一千张清晰的书本照片，可能还不及一张模糊的手部画面。如果我问的是书脊上的标题，这些画面的价值就倒过来了。"],
      ["This is the difficulty of streaming video. The system often has to discard information before it knows the question. Counting retained frames tells us how much space it used. It tells us little about the questions we can still answer.","这正是流式视频的难点。问题还没出现，系统就必须丢弃一些信息。统计保留的帧数能告诉我们用了多少空间，却很难说明哪些问题仍然可以回答。"],
      ["One test I like is to change a single detail. Hide the key under a different book and keep the final image identical. If the answer stays the same, try restoring the missing moment. Does the answer follow the evidence now?","我喜欢的检验方法是只改一个细节。让那只手把钥匙藏到另一本书下，保持最后的画面完全相同。若模型答案不变，再把关键瞬间补回去。这一次，答案会跟着证据改变吗？"]
    ]
  },
  {
    slug:"late-reply",tag:["Interaction","实时交互"],
    title:["When should an assistant leave a question unanswered?","什么时候，助手应该把答案留在心里？"],
    paragraphs:[
      ["“Tell me when the blue bus arrives.” A few seconds later, the same person says, “Never mind, I’m walking.” The camera still sees the bus. A cloud model sends back a perfectly accurate description.","“蓝色公交车来了叫我。”几秒后，同一个人说，“算了，我走过去吧。”摄像头依然拍到了那辆车，云端模型也给出了完全正确的描述。"],
      ["Should the assistant speak? I would want it to stay quiet. If I later ask whether the bus ever came, I still expect it to remember.","助手这时应该开口吗？我希望它保持安静。但如果一会儿我问那辆车究竟来没来，我仍然希望它记得。"],
      ["This is an interesting test for a system with a fast conversational model and a slower reasoning model. By the time a result arrives, the request that triggered it may have expired. A shorter timeout can help in some cases, but the user can change their mind in less than a second.","对于快慢模型协同的系统，这是个有意思的测试。推理结果返回时，发起推理的请求可能已经失效。缩短超时时间能缓解部分问题，可用户在一秒内就能改变主意。"],
      ["I would test two abilities separately. Can the system recall the event? Can it tell whether the person still wants an interruption? An assistant that simply forgets everything after a cancellation passes only one of those tests.","我会分别测试两种能力。系统还记得发生过的事吗？它能判断用户是否还希望被打断吗？如果助手在任务取消后忘掉一切，就只能通过其中一项测试。"]
    ]
  }
]
const scenes = [
  ["The cat watches a red ball of yarn.","小猫盯着红色毛线球。"],
  ["The cat pushes the yarn over the edge.","小猫把毛线球推到了桌子边。"],
  ["The cat peers down over the desk.","小猫探头往桌下看。"],
  ["The cat licks its paw.","小猫在舔爪子。"],
  ["The cat looks out over the lake.","小猫转过身去看湖面。"],
  ["The cat falls asleep.","小猫蜷起来睡着了。"]
]
const questions = [
  {text:["What was the cat playing with?","小猫刚才在玩什么？"],answer:["A red ball of yarn.","一个红色的毛线球。"],evidence:[0,1]},
  {text:["What was the cat doing in frame 4?","第 4 帧里小猫在做什么？"],answer:["Licking its paw.","在舔爪子。"],evidence:[3]},
  {text:["Where was the cat looking in frame 5?","第 5 帧里小猫在看哪里？"],answer:["Out over the lake.","窗外的湖面。"],evidence:[4]}
]
