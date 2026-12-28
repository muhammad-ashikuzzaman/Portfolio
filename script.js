/* Omar Hedfi portfolio. Copyright (c) Omar HEDFI. All rights reserved. */
{
  const $ = (id) => document.getElementById(id);
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  document.documentElement.classList.add('js');

  const year = $('year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Freeze the SVG map for visitors who prefer less motion
  const map = $('socmap');
  if (calm && map && map.pauseAnimations) map.pauseAnimations();

  // Scroll progress and pipeline-style navigation: passed stages, current stage
  const bar = $('progress');
  const navLinks = Array.from(document.querySelectorAll('#nav a'));
  const navTargets = navLinks.map((a) => document.querySelector(a.getAttribute('href')));
  const onScroll = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
    const line = window.scrollY + window.innerHeight * 0.35;
    let now = -1;
    navTargets.forEach((sec, k) => { if (sec && sec.offsetTop <= line) now = k; });
    navLinks.forEach((a, k) => {
      a.classList.toggle('done', k < now);
      a.classList.toggle('now', k === now);
    });
    navTargets.forEach((sec, k) => { if (sec) sec.classList.toggle('live', k === now); });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // Simulated lab event feed under the map
  const events = [
    'worker-02 · sshd · 6 failed logins from 10.0.3.14',
    'AI triage · severity high · brute force, block suggested',
    'CI gate · Trivy · 2 critical CVEs, image rejected',
    'worker-01 · FIM · /etc/passwd checksum changed',
    'AI triage · severity medium · new local user, check change ticket',
    'CI gate · Hadolint · DL3007, avoid the latest tag',
    'soc master · sudo to root by deploy',
    'AI triage · severity low · inside maintenance window',
    'CI gate · SonarQube · quality gate passed'
  ];
  const feed = $('feed');
  if (feed && !calm) {
    let i = 0;
    setInterval(() => {
      const li = document.createElement('li');
      li.className = 'new';
      li.textContent = events[i % events.length];
      i += 1;
      feed.appendChild(li);
      while (feed.children.length > 3) feed.removeChild(feed.firstElementChild);
    }, 2600);
  }

  // AI triage demo (answers are pre-written for the demo)
  const alerts = [
    {
      src: 'soc-worker2 · sshd',
      title: '6 failed SSH logins from 10.0.3.14 in 60 seconds',
      answer: 'Severity: HIGH\nWhat it is: a password brute force on SSH (MITRE ATT&CK T1110).\nWhy: several failures from one source in a short window, against more than one account name.\nCheck first: auth.log for a successful login from the same IP after the failures.\nSuggested action: block 10.0.3.14 at the firewall, keep key-only SSH, open an incident if any login succeeded.'
    },
    {
      src: 'soc-worker1 · FIM',
      title: '/etc/passwd checksum changed',
      answer: 'Severity: MEDIUM\nWhat it is: a local account was added or changed (T1136, create account).\nWhy: file integrity monitoring saw a new line in /etc/passwd outside of a deployment.\nCheck first: which user was added, by whom, and whether a change ticket exists.\nSuggested action: if there is no ticket, disable the account and review sudo rights on the node.'
    },
    {
      src: 'CI gate · Trivy',
      title: '2 critical CVEs in the web image base layer',
      answer: 'Severity: HIGH (pre-production)\nWhat it is: the base image ships vulnerable OS packages.\nWhy: Trivy matched two critical CVEs with a fixed version available.\nCheck first: whether the vulnerable packages are reachable at runtime.\nSuggested action: keep the release blocked, bump the base image, rebuild and rescan. Nothing reached production.'
    },
    {
      src: 'soc-master · sudo',
      title: 'User deploy became root at 03:12',
      answer: 'Severity: LOW\nWhat it is: privilege use by a service account.\nWhy: it happened inside the planned maintenance window and matches the usual deploy commands.\nCheck first: that the commands match the runbook.\nSuggested action: no incident. Tag as expected and lower the noise for this pattern during maintenance windows.'
    }
  ];
  const alertBox = $('alerts');
  const answer = $('answer');
  if (alertBox && answer) {
    alertBox.innerHTML = alerts.map((a, k) =>
      `<button class="alert-btn" type="button" aria-pressed="false" data-k="${k}"><small>${esc(a.src)}</small>${esc(a.title)}</button>`
    ).join('');
    const btns = Array.from(alertBox.querySelectorAll('.alert-btn'));
    let typer = null;
    const pick = (k) => {
      btns.forEach((b, j) => b.setAttribute('aria-pressed', String(j === k)));
      const a = alerts[k];
      answer.innerHTML = `<p class="answer-head">security-agent · triage of: ${esc(a.title)}</p><p class="answer-body"></p>`;
      const body = answer.querySelector('.answer-body');
      if (typer) clearInterval(typer);
      if (calm) { body.textContent = a.answer; return; }
      let n = 0;
      body.classList.add('typing');
      typer = setInterval(() => {
        n += 3;
        body.textContent = a.answer.slice(0, n);
        if (n >= a.answer.length) { clearInterval(typer); typer = null; body.classList.remove('typing'); }
      }, 16);
    };
    btns.forEach((b, k) => b.addEventListener('click', () => pick(k)));
  }

  // Pipeline explainer
  const stages = [
    { name: 'Commit', tool: 'Git, GitHub', stops: 'Every push starts the pipeline, so nothing reaches production without going through the gates below.' },
    { name: 'SAST', tool: 'SonarQube', stops: 'Bugs, code smells and risky patterns such as injection, caught in the source code before it is built.' },
    { name: 'SCA', tool: 'OWASP Dependency-Check', stops: 'Third-party libraries with known CVEs, matched against the National Vulnerability Database.' },
    { name: 'Dockerfile lint', tool: 'Hadolint', stops: 'Unpinned base images, missing cleanup and other Dockerfile mistakes that make images bigger and weaker.' },
    { name: 'Image scan', tool: 'Trivy, Dockle', stops: 'Vulnerable OS packages in the image and bad container practice, such as running as root.' },
    { name: 'Deploy', tool: 'Docker, Kubernetes, K3s', stops: 'Broken rollouts: health probes and separate environments keep a bad release away from users.' },
    { name: 'DAST', tool: 'OWASP ZAP', stops: 'Weaknesses in the running app, such as missing security headers or exposed endpoints.' },
    { name: 'Monitor', tool: 'Wazuh, Grafana, Prometheus', stops: 'Suspicious activity after release: file changes, failed logins and unusual load on the nodes.' },
    { name: 'AI summary', tool: 'Local LLM with Ollama', stops: 'Alert fatigue: a local model turns long scan reports and alerts into a short summary a human can act on.' }
  ];
  const stageBar = $('stages');
  const detail = $('stage-detail');
  if (stageBar && detail) {
    stageBar.innerHTML = stages.map((s, n) =>
      `<button class="stage" type="button" role="tab" id="stage-${n}" aria-selected="false" aria-controls="stage-detail"><span class="n">${n + 1}</span><span>${esc(s.name)}<small>${esc(s.tool)}</small></span></button>`
    ).join('');
    const buttons = Array.from(stageBar.querySelectorAll('.stage'));
    let current = 0;
    let timer = null;
    const show = (n, focus) => {
      current = (n + stages.length) % stages.length;
      buttons.forEach((b, k) => {
        b.setAttribute('aria-selected', String(k === current));
        b.tabIndex = k === current ? 0 : -1;
        b.classList.toggle('done', k < current);
      });
      const s = stages[current];
      detail.innerHTML = `<div><h3>${esc(s.name)}</h3><p class="tool">${esc(s.tool)}</p></div><p class="stops">${esc(s.stops)}</p>`;
      const b = buttons[current];
      stageBar.scrollTo({ left: b.offsetLeft - stageBar.clientWidth / 2 + b.clientWidth / 2, behavior: calm ? 'auto' : 'smooth' });
      if (focus) b.focus({ preventScroll: true });
    };
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
    buttons.forEach((b, k) => b.addEventListener('click', () => { stop(); show(k); }));
    stageBar.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { stop(); show(current + 1, true); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { stop(); show(current - 1, true); e.preventDefault(); }
    });
    show(0);
    if (!calm && 'IntersectionObserver' in window) {
      const pipeWatch = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting && !timer) timer = setInterval(() => show(current + 1), 2800);
          if (!en.isIntersecting) stop();
        });
      }, { threshold: 0.4 });
      pipeWatch.observe(stageBar);
      const takeOver = () => { stop(); pipeWatch.disconnect(); };
      stageBar.addEventListener('pointerdown', takeOver);
      stageBar.addEventListener('focusin', takeOver);
    }
  }

  // Interactive terminal
  const MAIL = 'omarhedfi99@gmail.com';
  const commands = {
    help: 'Commands: whoami, availability, skills, projects, chair, training, contact, social, clear, sudo hire omar',
    whoami: 'Omar Hedfi. Cybersecurity engineering student in Tunis.\nDevSecOps, SOC and AI security. Chair of the IEEE iTeam University Student Branch for 2027.',
    availability: 'pfe-internship   Ready   1 Feb to 5 Jun 2027, SOC or DevSecOps with AI\nfreelance        Ready   pipelines, containers, Wazuh, labs, training\nremote-job       Ready   full-time or part-time, UTC+1',
    skills: 'devsecops  Jenkins, GitHub Actions, SonarQube, OWASP ZAP, Dependency-Check, Trivy, Dockle, Hadolint\nsoc        Wazuh SIEM/XDR, EDR, FIM, log analysis\nai         Ollama, local LLM triage agents\ncloud      Docker, Kubernetes, K3s, OpenStack, KVM\nnetwork    Cisco CCNA 1 to 3, VPN, TCP/IP, Linux',
    projects: 'Industrial CyberGuard   Wazuh on K3s with a local AI triage agent (IEEE TSYP14, phase 2)\nDevSecOps AI pipeline   Jenkins + 5 scanners + Kubernetes + LLaMA report summaries\nCloud lab               OpenStack and KVM/QEMU/libvirt\nDarLink TN              Docker Compose, Caddy HTTPS, isolated PostgreSQL',
    chair: 'Chair, IEEE iTeam University Student Branch, 2027 term.\nGoal: every IEEE competition we can enter, CTFs, and hands-on training.',
    training: 'iTeam TechPlus DevSecOps bootcamp, Oct 2026:\n- Security Checks & Scans: SonarQube (SAST) and OWASP ZAP (DAST) in GitHub Actions\n- Continuous Monitoring: Prometheus, Grafana and alerting',
    contact: `Email: ${MAIL}\nLinkedIn: linkedin.com/in/omarelhedfi\nGitHub: github.com/OmarHdf`,
    social: 'linkedin.com/in/omarelhedfi · github.com/OmarHdf',
    ls: 'about.md  availability.yaml  projects/  Jenkinsfile  hire-omar.sh',
    pwd: '/home/guest',
    date: () => new Date().toString(),
    'sudo hire omar': `[sudo] permission granted. Good choice.\nNext step: write to ${MAIL}`,
    'cat about.md': 'I build labs, then I teach what I learn. Looking for a team where security, automation and AI are part of everyday engineering.',
    './hire-omar.sh': `Opening a channel... send a short note to ${MAIL}`,
    'rm -rf /': 'Nice try. This terminal runs with least privilege.',
    exit: 'There is no exit. Only deployment.'
  };
  const out = $('term-out');
  const form = $('term-form');
  const input = $('term-input');
  if (out && form && input) {
    const history = [];
    let back = 0;
    const print = (text, cls) => {
      const li = document.createElement('li');
      if (cls) li.className = cls;
      li.textContent = text;
      out.appendChild(li);
      out.scrollTop = out.scrollHeight;
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = input.value.trim();
      input.value = '';
      if (!raw) return;
      history.push(raw);
      back = history.length;
      print('guest@hedfi:~$ ' + raw, 'in');
      const cmd = raw.toLowerCase().replace(/\s+/g, ' ');
      if (cmd === 'clear') { out.innerHTML = ''; return; }
      const hit = commands[cmd];
      if (hit) print(typeof hit === 'function' ? hit() : hit);
      else if (cmd.startsWith('sudo')) print('guest is not in the sudoers file. This incident will be reported. Try: sudo hire omar');
      else print(`command not found: ${raw}. Type help.`);
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' && back > 0) { back -= 1; input.value = history[back]; e.preventDefault(); }
      if (e.key === 'ArrowDown') { back = Math.min(history.length, back + 1); input.value = history[back] || ''; e.preventDefault(); }
    });
  }

  // Copy email
  const copy = $('copy');
  const copied = $('copied');
  if (copy && copied) {
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(MAIL);
        copied.textContent = 'Copied';
      } catch (err) {
        copied.textContent = MAIL;
      }
      setTimeout(() => { copied.textContent = ''; }, 2500);
    });
  }

  // Gentle reveal of blocks as they scroll in
  if (!calm && 'IntersectionObserver' in window) {
    const items = document.querySelectorAll('.band h2, .report, .figures li, .ways article, .log > li, .feature, .cards article, .triage, .timeline article, .trio > div');
    const revealWatch = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('seen'); revealWatch.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    items.forEach((el) => { el.classList.add('reveal'); revealWatch.observe(el); });
  }

  console.log('%cHi there. Looking for a security intern, a freelancer or a remote teammate? ' + MAIL, 'color:#ff4a1c;font-weight:bold');
}
