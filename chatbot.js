/* ViarnTech Assistant: a question-and-answer chatbot that explains ViarnTech's
   services and passes leads to the team by email.
   Answers live in KB below; edit them freely. Settings come from config.js. */
(function () {
  var CFG = window.VIARN_CONFIG || {};
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var MAIN_CHIPS = [
    { label: 'Our services', intent: 'services' },
    { label: 'AutoHeal self-healing', intent: 'autoheal' },
    { label: 'AI agentic solutions', intent: 'agents' },
    { label: 'HRMS', intent: 'hrms' },
    { label: 'Cloud & security', intent: 'cloud' },
    { label: 'Pricing', intent: 'pricing' },
    { label: 'Talk to our team', action: 'lead' }
  ];
  var MORE_CHIPS = [
    { label: 'Other services', intent: 'services' },
    { label: 'Talk to our team', action: 'lead' }
  ];

  /* ---------- Knowledge base ---------- */
  var KB = [
    { id: 'greet', keys: ['hi', 'hello', 'hey', 'good morning', 'good evening', 'vanakkam', 'start'],
      answer: "Hi! I'm the ViarnTech assistant. I can tell you what we build, how we work and how to get started. What would you like to know?",
      chips: MAIN_CHIPS },
    { id: 'services', keys: ['service', 'services', 'what do you do', 'offer', 'provide', 'solutions', 'what can you', 'capabilities', 'help with'],
      answer: 'Here is what ViarnTech delivers:<ul><li><b>AutoHeal</b>: self-healing for pipelines, servers, databases and Kubernetes</li><li><b>HRMS</b>: HR automation, from job description to exit</li><li><b>AI agentic solutions</b>: 15+ delivered</li><li>Website design &amp; Google SEO</li><li>CRM and ERP solutions</li><li>Healthcare solutions</li><li>Secure cloud web hosting with disaster recovery</li><li>AWS, Azure &amp; GCP cloud, networking and security</li></ul>Which one should I tell you more about?',
      chips: [{ label: 'AI agents', intent: 'agents' }, { label: 'Website & SEO', intent: 'web' }, { label: 'CRM / ERP', intent: 'crm' }, { label: 'Healthcare', intent: 'healthcare' }, { label: 'AutoHeal self-healing', intent: 'autoheal' }, { label: 'HRMS', intent: 'hrms' }] },
    { id: 'autoheal', keys: ['self-healing', 'self healing', 'selfhealing', 'autoheal', 'auto-heal', 'auto heal', 'pipeline', 'ci/cd', 'cicd', 'build fail', 'deployment fail', 'devops', 'aiops', 'jenkins', 'github actions', 'azure devops', 'azure pipelines', 'aws devops', 'codepipeline', 'gitlab', 'argocd', 'argo cd', 'kubernetes', 'k8s', 'pod', 'crashloop', 'server down', 'web server', 'nginx', 'apache', 'iis', 'database', 'postgres', 'mysql', 'outage'],
      answer: '<b>AutoHeal</b> is our self-healing and auto-heal platform. It watches your whole stack and fixes common failures automatically:<ul><li>CI/CD: Jenkins, Azure Pipelines, AWS CodePipeline, GitHub Actions, GitLab CI</li><li>Kubernetes and Argo CD: crash loops, failed rollouts, out-of-sync apps</li><li>Non-Kubernetes: Linux and Windows VMs, Docker hosts</li><li>Web servers: Nginx, Apache, IIS</li><li>Databases: PostgreSQL, MySQL, SQL Server, MongoDB</li></ul>Each connector plugs in or out on its own, so you only switch on what you need.',
      chips: [{ label: 'See the AutoHeal page', href: 'autoheal.html' }, { label: 'Is it safe?', intent: 'healsafe' }, { label: 'Book a AutoHeal demo', action: 'lead', need: 'AutoHeal demo' }] },
    { id: 'healsafe', keys: ['safe', 'control', 'approve', 'review', 'risk'],
      answer: 'Yes. You choose the mode for each fix: <b>auto-fix</b> for runbooks you have approved, <b>approve first</b> for anything risky, or <b>observe only</b> to watch what it would do. Every action uses least-privilege access, is logged, and can be rolled back.',
      chips: [{ label: 'Book a AutoHeal demo', action: 'lead', need: 'AutoHeal demo' }, { label: 'Other services', intent: 'services' }] },
    { id: 'hrms', keys: ['hrms', 'human resource', 'hr ', 'hiring', 'recruit', 'recruitment', 'onboarding', 'resume', 'cv', 'job description', 'jd', 'candidate', 'interview', 'talent'],
      answer: 'Our <b>HRMS</b> automates HR end to end:<ul><li>Hiring: JD extraction, sourcing, AI screening, interview scheduling, offers</li><li>Onboarding: documents, verification, checklists and day-one setup</li><li>Employee life: records, attendance, leave, payroll inputs, performance</li><li>Self-service: an AI assistant that answers employee HR questions</li><li>Exits: offboarding checklists and access removal</li></ul>',
      chips: [{ label: 'See the HRMS page', href: 'hrms.html' }, { label: 'Book an HRMS demo', action: 'lead', need: 'HRMS demo' }, { label: 'Other services', intent: 'services' }] },
    { id: 'agents', keys: ['agent', 'agents', 'agentic', 'automation', 'automate', 'chatbot', 'bot', 'llm', 'gpt', 'claude', 'rag', 'gen ai', 'genai', 'artificial intelligence', ' ai', 'existing issue', 'problem'],
      answer: 'We take an <b>agentic approach</b> to problems you already have: we study the issue, then build an AI agent that solves it with guardrails and a human approval step where it matters. We have delivered <b>15+ agentic solutions</b> so far, for example:<ul><li>IT incident triage and auto-resolution</li><li>invoice, contract and form processing</li><li>support, sales and HR assistants</li><li>knowledge assistants over company documents</li></ul>',
      chips: [{ label: 'See agentic solutions', href: 'ai-agents.html' }, { label: 'Talk to our team', action: 'lead', need: 'AI agentic solution' }, { label: 'Other services', intent: 'services' }] },
    { id: 'web', keys: ['website', 'web site', 'web design', 'landing page', 'web app', 'webapp', 'redesign', 'ui', 'ux'],
      answer: 'We design and build fast, mobile-first <b>company websites and web apps</b>: clear messaging, modern design, contact and lead forms, analytics, and SEO from day one. We can also host and maintain the site for you.',
      chips: [{ label: 'Google SEO', intent: 'seo' }, { label: 'Talk to our team', action: 'lead', need: 'Website design' }] },
    { id: 'seo', keys: ['seo', 'google', 'ranking', 'rank', 'search engine', 'traffic', 'keywords', 'search console'],
      answer: 'Our <b>Google SEO</b> service covers technical SEO (speed, structure, schema), keyword and content strategy, Google Business Profile and local search, and monthly ranking reports so you can see the progress.',
      chips: [{ label: 'Website design', intent: 'web' }, { label: 'Talk to our team', action: 'lead', need: 'Google SEO' }] },
    { id: 'crm', keys: ['crm', 'sales', 'leads', 'customer management', 'salesforce', 'hubspot', 'zoho'],
      answer: 'We build and customise <b>CRM solutions</b>: sales pipelines, customer 360 views, automated follow-ups and AI lead scoring. We can build one for your process or integrate platforms you already use.',
      chips: [{ label: 'ERP solutions', intent: 'erp' }, { label: 'Talk to our team', action: 'lead', need: 'CRM solution' }] },
    { id: 'erp', keys: ['erp', 'inventory', 'finance', 'accounting', 'procurement', 'supply chain', 'odoo', 'sap'],
      answer: 'Our <b>ERP solutions</b> connect finance, inventory, procurement, HR and operations in one system, with dashboards and AI reports your managers will actually use.',
      chips: [{ label: 'CRM solutions', intent: 'crm' }, { label: 'Talk to our team', action: 'lead', need: 'ERP solution' }] },
    { id: 'healthcare', keys: ['health', 'healthcare', 'hospital', 'clinic', 'patient', 'doctor', 'medical', 'telehealth', 'pharma', 'hipaa'],
      answer: 'For <b>healthcare</b> we build patient management, appointment booking, telehealth, and clinical AI assistants. They are designed with patient-data privacy requirements such as HIPAA in mind: encryption, access control and audit trails.',
      chips: [{ label: 'Security & compliance', intent: 'security' }, { label: 'Talk to our team', action: 'lead', need: 'Healthcare solution' }] },
    { id: 'cloud', keys: ['cloud', 'aws', 'azure', 'gcp', 'google cloud', 'migration', 'migrate', 'kubernetes', 'k8s', 'terraform', 'networking', 'network', 'infrastructure'],
      answer: 'Our engineers work across <b>AWS, Azure and Google Cloud</b>:<ul><li>cloud architecture and migration</li><li>networking: VPC/VNet design, firewalls, VPN, load balancing</li><li>Kubernetes and serverless</li><li>infrastructure as code with Terraform</li><li>cost optimisation</li></ul>',
      chips: [{ label: 'Security services', intent: 'security' }, { label: 'Talk to our team', action: 'lead', need: 'Cloud services' }] },
    { id: 'security', keys: ['security', 'secure', 'secops', 'devsecops', 'soc', 'siem', 'pentest', 'penetration', 'vulnerability', 'zero trust', 'compliance', 'iso', 'soc 2', 'soc2', 'firewall', 'iam'],
      answer: 'Security is built into everything we deliver. Our services include:<ul><li>zero-trust architecture</li><li>identity and access management</li><li>DevSecOps pipelines</li><li>SIEM and SOC monitoring</li><li>vulnerability assessments</li><li>AI and LLM security</li><li>compliance readiness for ISO 27001, SOC 2 and HIPAA</li></ul>',
      chips: [{ label: 'Cloud services', intent: 'cloud' }, { label: 'Talk to our team', action: 'lead', need: 'Security services' }] },
    { id: 'hosting', keys: ['hosting', 'host', 'web hosting', 'deploy my website', 'disaster recovery', 'dr', 'high availability', 'uptime', 'backup', 'failover', 'downtime'],
      answer: 'Yes, we offer <b>secure cloud web hosting</b> on AWS, Azure or Google Cloud:<ul><li>high availability across multiple zones</li><li>disaster recovery to a second region, with failover tests</li><li>automated backups with point-in-time restore</li><li>firewall, DDoS protection and SSL</li><li>zero-downtime deployments and 24/7 monitoring</li></ul>The aim is minimal downtime, with AutoHeal fixing common failures automatically.',
      chips: [{ label: 'Get a hosting quote', action: 'lead', need: 'Cloud web hosting & DR' }, { label: 'Cloud & security', intent: 'cloud' }] },
    { id: 'pricing', keys: ['price', 'pricing', 'cost', 'charge', 'fee', 'budget', 'quote', 'quotation', 'how much', 'rate'],
      answer: "Every project is priced on its scope, so we don't publish fixed prices. You start with a <b>free 30-minute discovery call</b>, then get a written proposal with scope, timeline and cost. We offer fixed-price projects, monthly retainers, and subscriptions for our products.",
      chips: [{ label: 'Get a quote', action: 'lead', need: 'Quote request' }, { label: 'How long does it take?', intent: 'timeline' }] },
    { id: 'timeline', keys: ['how long', 'timeline', 'duration', 'weeks', 'months', 'deadline', 'delivery', 'when can'],
      answer: 'As a rough guide:<ul><li>a company website takes 2–4 weeks</li><li>an AI agent pilot takes 3–6 weeks</li><li>CRM, ERP or healthcare platforms take 2–6 months, depending on modules</li></ul>You get an exact plan after the discovery call.',
      chips: [{ label: 'How do you work?', intent: 'process' }, { label: 'Talk to our team', action: 'lead' }] },
    { id: 'process', keys: ['process', 'how do you work', 'approach', 'methodology', 'steps', 'agile'],
      answer: 'We work in five steps:<ol><li><b>Discover</b> your goals and systems</li><li><b>Design</b> the architecture and security plan</li><li><b>Build</b> in short sprints with a demo every two weeks</li><li><b>Secure</b> with testing and hardening before launch</li><li><b>Run and improve</b> with monitoring and support</li></ol>',
      chips: MORE_CHIPS },
    { id: 'industries', keys: ['industry', 'industries', 'sector', 'domain', 'who do you work with', 'clients', 'b2b'],
      answer: 'We focus on <b>B2B</b> clients: IT and software companies, healthcare providers, manufacturing and retail, finance, and staffing and HR firms. If your business runs on software, we can help it run better.',
      chips: MORE_CHIPS },
    { id: 'privacy', keys: ['nda', 'privacy', 'confidential', 'data protection', 'gdpr', 'dpdp', 'my data', 'ip ', 'intellectual property'],
      answer: 'Your data and code are protected by an NDA from the first conversation. We follow least-privilege access, encrypt data in transit and at rest, and you own the code and IP we build for you.',
      chips: MORE_CHIPS },
    { id: 'support', keys: ['support', 'maintenance', 'maintain', 'after launch', 'sla', '24/7', 'help desk'],
      answer: 'After go-live we offer support and maintenance plans: monitoring, bug fixes, security updates, and improvements. With AutoHeal, many pipeline failures are fixed automatically before anyone notices.',
      chips: MORE_CHIPS },
    { id: 'about', keys: ['who are you', 'about', 'company', 'team', 'viarntech', 'experience', 'background'],
      answer: '<b>ViarnTech</b> is a technology company focused on agentic AI. Our team has hands-on experience across AWS, Azure and Google Cloud, networking and security. Our motto is <b>Innovate · Automate · Empower</b>.',
      chips: MAIN_CHIPS },
    { id: 'thanks', keys: ['thank', 'thanks', 'great', 'awesome', 'cool', 'ok thanks', 'nandri'],
      answer: "You're welcome! Is there anything else you'd like to know?",
      chips: MAIN_CHIPS },
    { id: 'contact', keys: ['contact', 'email', 'mail', 'call', 'phone', 'talk', 'human', 'person', 'sales team', 'demo', 'meeting', 'reach'],
      action: 'lead' }
  ];
  var KB_BY_ID = {};
  KB.forEach(function (k) { KB_BY_ID[k.id] = k; });

  /* ---------- DOM ---------- */
  var root = document.createElement('div');
  root.className = 'vbot';
  root.innerHTML =
    '<button class="vbot-launch" type="button" aria-expanded="false" aria-controls="vbotPanel">' +
      '<span class="vbot-launch-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 5h16v11H8l-4 4z"/><circle cx="9" cy="10.5" r="1"/><circle cx="12" cy="10.5" r="1"/><circle cx="15" cy="10.5" r="1"/></svg></span>' +
      '<span class="vbot-launch-text">Ask ViarnTech</span>' +
    '</button>' +
    '<section class="vbot-panel" id="vbotPanel" role="dialog" aria-label="ViarnTech assistant" hidden>' +
      '<header class="vbot-head">' +
        '<span class="vbot-avatar" aria-hidden="true">V</span>' +
        '<div class="vbot-title"><b>ViarnTech Assistant</b><small><span class="vbot-dot"></span>Online · replies instantly</small></div>' +
        '<button class="vbot-close" type="button" aria-label="Close chat">×</button>' +
      '</header>' +
      '<div class="vbot-log" role="log" aria-live="polite"></div>' +
      '<div class="vbot-chips"></div>' +
      '<form class="vbot-input">' +
        '<label class="vbot-sr" for="vbotText">Type your question</label>' +
        '<input id="vbotText" type="text" autocomplete="off" placeholder="Ask about our services…" maxlength="500">' +
        '<button type="submit" aria-label="Send">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 21 3l-8.5 18-2-7.5z"/></svg>' +
        '</button>' +
      '</form>' +
    '</section>';
  document.body.appendChild(root);

  var launch = root.querySelector('.vbot-launch');
  var panel = root.querySelector('.vbot-panel');
  var log = root.querySelector('.vbot-log');
  var chipsBox = root.querySelector('.vbot-chips');
  var form = root.querySelector('.vbot-input');
  var input = root.querySelector('#vbotText');
  var closeBtn = root.querySelector('.vbot-close');

  var transcript = [];
  var started = false;
  var lead = { step: null };

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function plain(html) {
    var d = document.createElement('div'); d.innerHTML = html;
    Array.prototype.forEach.call(d.querySelectorAll('li'), function (li) { li.insertAdjacentText('afterbegin', ' • '); });
    Array.prototype.forEach.call(d.querySelectorAll('br, ul, ol'), function (el) { el.insertAdjacentText('beforebegin', ' '); });
    return d.textContent.replace(/\s+/g, ' ').trim();
  }
  function scrollDown() { log.scrollTop = log.scrollHeight; }

  function addMsg(who, html) {
    var m = document.createElement('div');
    m.className = 'vbot-msg vbot-' + who;
    m.innerHTML = html;
    log.appendChild(m);
    transcript.push((who === 'bot' ? 'ViarnTech: ' : 'Visitor: ') + plain(html));
    scrollDown();
    return m;
  }

  function setChips(chips) {
    chipsBox.innerHTML = '';
    (chips || []).forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'vbot-chip'; b.textContent = c.label;
      b.addEventListener('click', function () { userSay(c.label); runChip(c); });
      chipsBox.appendChild(b);
    });
  }

  function botSay(html, chips, done) {
    setChips([]);
    var typing = document.createElement('div');
    typing.className = 'vbot-msg vbot-bot vbot-typing';
    typing.innerHTML = '<span></span><span></span><span></span>';
    log.appendChild(typing); scrollDown();
    setTimeout(function () {
      typing.remove();
      addMsg('bot', html);
      setChips(chips);
      if (done) done();
    }, reduceMotion ? 0 : Math.min(1200, 350 + html.length * 2));
  }

  function userSay(text) { addMsg('user', esc(text)); }

  function runChip(c) {
    if (c.href) { window.location.href = c.href; return; }
    if (c.action === 'lead') startLead(c.need);
    else if (c.action === 'send') sendLead();
    else if (c.action === 'cancel') cancelLead();
    else if (c.action === 'skip') leadAnswer('');
    else if (c.action === 'needpick') leadAnswer(c.label);
    else answerIntent(c.intent);
  }

  function answerIntent(id) {
    var k = KB_BY_ID[id];
    if (!k) return fallback();
    if (k.action === 'lead') return startLead();
    botSay(k.answer, k.chips);
  }

  function match(text) {
    var t = ' ' + text.toLowerCase().replace(/[^\w\s/@.-]/g, ' ').replace(/\s+/g, ' ') + ' ';
    var best = null, bestScore = 0;
    KB.forEach(function (k) {
      var score = 0;
      k.keys.forEach(function (key) {
        var kk = key.trim();
        var re = new RegExp('(^|[^a-z0-9])' + kk.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&') + '([^a-z0-9]|$)');
        if (re.test(t)) score += kk.length > 4 ? 2 : 1;
      });
      if (score > bestScore) { bestScore = score; best = k; }
    });
    return best;
  }

  function fallback() {
    botSay("I'm not sure I understood that. I can help with the topics below, or pass your question to our team by email.",
      MAIN_CHIPS);
  }

  /* ---------- Lead capture (connect by email) ---------- */
  var NEED_CHIPS = ['AutoHeal demo', 'HRMS demo', 'AI agents', 'Website & SEO', 'CRM / ERP', 'Healthcare', 'Cloud hosting & DR', 'Cloud & security']
    .map(function (l) { return { label: l, action: 'needpick' }; });
  var CANCEL = { label: 'Cancel', action: 'cancel' };

  function startLead(need) {
    lead = { step: 'name', need: need || '' };
    botSay("Great, I'll connect you with our team by email. First, what's your name?", [CANCEL]);
  }
  function cancelLead() {
    lead = { step: null };
    botSay('No problem. What else would you like to know?', MAIN_CHIPS);
  }

  function leadAnswer(text) {
    var v = (text || '').trim();
    if (lead.step === 'name') {
      if (!v) return botSay('Please type your name so our team knows who to reply to.', [CANCEL]);
      lead.name = v.slice(0, 80); lead.step = 'email';
      return botSay('Thanks, ' + esc(lead.name) + ". What's your work email?", [CANCEL]);
    }
    if (lead.step === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return botSay("That doesn't look like an email address. Could you check it and type it again?", [CANCEL]);
      lead.email = v; lead.step = 'company';
      return botSay('Which company are you with?', [{ label: 'Skip', action: 'skip' }, CANCEL]);
    }
    if (lead.step === 'company') {
      lead.company = v.toLowerCase() === 'skip' ? '' : v.slice(0, 120);
      if (lead.need) { lead.step = 'details'; return askDetails(); }
      lead.step = 'need';
      return botSay('What would you like help with?', NEED_CHIPS.concat([CANCEL]));
    }
    if (lead.step === 'need') {
      if (!v) return botSay('Pick a topic or type what you need.', NEED_CHIPS.concat([CANCEL]));
      lead.need = v.slice(0, 200); lead.step = 'details';
      return askDetails();
    }
    if (lead.step === 'details') {
      lead.details = v.toLowerCase() === 'skip' ? '' : v.slice(0, 1000);
      lead.step = 'confirm';
      return botSay('Here is what I will send to the ViarnTech team:<ul>' +
        '<li><b>Name:</b> ' + esc(lead.name) + '</li>' +
        '<li><b>Email:</b> ' + esc(lead.email) + '</li>' +
        (lead.company ? '<li><b>Company:</b> ' + esc(lead.company) + '</li>' : '') +
        '<li><b>Interested in:</b> ' + esc(lead.need) + '</li>' +
        (lead.details ? '<li><b>Details:</b> ' + esc(lead.details) + '</li>' : '') +
        '</ul>Shall I send it?', [{ label: 'Send to team', action: 'send' }, { label: 'Start over', action: 'lead' }, CANCEL]);
    }
    if (lead.step === 'confirm') {
      if (/^(y|yes|send|ok|sure)/i.test(v)) return sendLead();
      return botSay('Tap <b>Send to team</b> to send it, or <b>Start over</b> to change something.', [{ label: 'Send to team', action: 'send' }, { label: 'Start over', action: 'lead' }, CANCEL]);
    }
  }
  function askDetails() {
    botSay('Anything you would like us to know, such as goals, timeline or current tools? (You can skip this.)', [{ label: 'Skip', action: 'skip' }, CANCEL]);
  }

  function emailBody() {
    return 'Name: ' + lead.name + '\nEmail: ' + lead.email + '\nCompany: ' + (lead.company || '-') +
      '\nInterested in: ' + lead.need + '\nDetails: ' + (lead.details || '-') +
      '\n\n--- Chat transcript ---\n' + transcript.join('\n');
  }

  function sendLead() {
    var payload = {
      _subject: 'ViarnTech chatbot lead: ' + lead.need,
      name: lead.name, email: lead.email, company: lead.company || '',
      interest: lead.need, details: lead.details || '', source: 'Website chatbot', page: location.href,
      transcript: transcript.join('\n')
    };
    lead.step = 'sent';
    if (CFG.formEndpoint) {
      setChips([]);
      fetch(CFG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          botSay('Done! Your message has reached our team, ' + esc(lead.name) + '. An engineer will email you at <b>' + esc(lead.email) + '</b> within one business day.', MAIN_CHIPS);
        })
        .catch(function () {
          lead.step = 'confirm';
          botSay("Sorry, the message didn't go through. Please try again" + (CFG.companyEmail ? ', or email us at <b>' + esc(CFG.companyEmail) + '</b>' : '') + '.',
            [{ label: 'Try again', action: 'send' }, CANCEL]);
        });
      return;
    }
    if (CFG.companyEmail) {
      var href = 'mailto:' + encodeURIComponent(CFG.companyEmail) +
        '?subject=' + encodeURIComponent(payload._subject) + '&body=' + encodeURIComponent(emailBody());
      botSay('Almost done. Tap the button to open your email app with everything filled in, then press send.<br>' +
        '<a class="vbot-mail" href="' + href + '">Open email to ViarnTech</a>' +
        '<br><small>Or write to us at <b>' + esc(CFG.companyEmail) + '</b>.</small>', MAIN_CHIPS);
      return;
    }
    botSay('Thanks, ' + esc(lead.name) + '! <small>(Demo mode: this message was not sent. Add your email or form endpoint in <code>config.js</code> to receive leads.)</small>', MAIN_CHIPS);
  }

  /* ---------- Input handling ---------- */
  function handle(text) {
    if (lead.step && lead.step !== 'sent') {
      if (/^(cancel|stop|exit)$/i.test(text.trim())) return cancelLead();
      return leadAnswer(text);
    }
    var k = match(text);
    if (!k) return fallback();
    answerIntent(k.id);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    input.value = '';
    userSay(text);
    handle(text);
  });

  function open() {
    panel.hidden = false;
    root.classList.add('open');
    launch.setAttribute('aria-expanded', 'true');
    if (!started) { started = true; answerIntent('greet'); }
    setTimeout(function () { input.focus(); }, 50);
  }
  function close() {
    panel.hidden = true;
    root.classList.remove('open');
    launch.setAttribute('aria-expanded', 'false');
    launch.focus();
  }
  launch.addEventListener('click', function () { panel.hidden ? open() : close(); });
  closeBtn.addEventListener('click', close);
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  /* Let any element with data-open-chat open the assistant */
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-open-chat]');
    if (t) { e.preventDefault(); open(); }
  });

  window.ViarnBot = { open: open, close: close };
})();
