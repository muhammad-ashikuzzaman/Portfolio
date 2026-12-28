/* Omar Hedfi portfolio. Copyright (c) Omar HEDFI. All rights reserved. */
{
  const $ = (id) => document.getElementById(id);
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  // Footer year
  const year = $('year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Hero map: freeze the SVG animation for visitors who prefer less motion
  const map = $('socmap');
  if (calm && map && map.pauseAnimations) map.pauseAnimations();

  // Simulated lab event feed under the map
  const events = [
    'worker-02 · sshd · 6 failed logins from 10.0.3.14',
    'AI triage · severity high · brute force, block suggested',
    'CI gate · Trivy · 2 critical CVEs, image rejected',
    'worker-01 · FIM · /etc/passwd checksum changed',
    'AI triage · severity medium · user added by admin',
    'CI gate · Hadolint · DL3007, avoid the latest tag',
    'k3s master · rule 5402 · sudo to root',
    'AI triage · severity low · expected maintenance window',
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
  const bar = $('stages');
  const detail = $('stage-detail');
  if (bar && detail) {
    bar.innerHTML = stages.map((s, n) =>
      `<button class="stage" type="button" role="tab" id="stage-${n}" aria-selected="false" aria-controls="stage-detail"><span class="n">${n + 1}</span><span>${s.name}<small>${s.tool}</small></span></button>`
    ).join('');
    const buttons = Array.from(bar.querySelectorAll('.stage'));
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
      detail.innerHTML = `<div><h3>${s.name}</h3><p class="tool">${s.tool}</p></div><p class="stops">${s.stops}</p>`;
      const b = buttons[current];
      bar.scrollTo({ left: b.offsetLeft - bar.clientWidth / 2 + b.clientWidth / 2, behavior: calm ? 'auto' : 'smooth' });
      if (focus) b.focus({ preventScroll: true });
    };
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };

    buttons.forEach((b, k) => b.addEventListener('click', () => { stop(); show(k); }));
    bar.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { stop(); show(current + 1, true); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { stop(); show(current - 1, true); e.preventDefault(); }
    });
    show(0);

    // Auto-play once the section is on screen, until the visitor takes over
    if (!calm && 'IntersectionObserver' in window) {
      const pipeWatch = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting && !timer) timer = setInterval(() => show(current + 1), 2800);
          if (!en.isIntersecting) stop();
        });
      }, { threshold: 0.4 });
      pipeWatch.observe(bar);
      bar.addEventListener('pointerdown', () => { stop(); pipeWatch.disconnect(); });
      bar.addEventListener('focusin', () => { stop(); pipeWatch.disconnect(); });
    }
  }

  // Copy email
  const copy = $('copy');
  const copied = $('copied');
  if (copy && copied) {
    copy.addEventListener('click', async () => {
      const mail = 'omarhedfi99@gmail.com';
      try {
        await navigator.clipboard.writeText(mail);
        copied.textContent = 'Copied';
      } catch (err) {
        copied.textContent = mail;
      }
      setTimeout(() => { copied.textContent = ''; }, 2500);
    });
  }

  // Gentle reveal of sections as they scroll in
  if (!calm && 'IntersectionObserver' in window) {
    const items = document.querySelectorAll('.band h2, .ways article, .feature, .cards article, .timeline article, .skills > div, .trio > div');
    const revealWatch = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('seen'); revealWatch.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    items.forEach((el) => { el.classList.add('reveal'); revealWatch.observe(el); });
  }

  console.log('%cHi there. Looking for a security intern, a freelancer or a remote teammate? omarhedfi99@gmail.com', 'color:#ff4a1c;font-weight:bold');
}
