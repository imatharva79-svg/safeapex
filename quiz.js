// SafeApex 2-minute security self-check. Runs only in the browser: nothing is stored or sent.
(function () {
  var QUESTIONS = [
    { key: 'mfa', weight: 3, title: 'Turn on multi-factor login for every email account.', why: 'Stolen email passwords are the most common way small offices get hacked, and a login code stops most of those attacks.' },
    { key: 'backup', weight: 3, title: 'Set up automatic daily backups.', why: 'Without them, one ransomware attack, dead laptop or accidental delete can wipe out years of work.' },
    { key: 'shared', weight: 2, title: 'Give each person their own login.', why: 'Shared logins mean you cannot tell who did what, and you cannot remove one person without changing it for everyone.' },
    { key: 'offboard', weight: 2, title: 'Close accounts the week someone leaves.', why: 'Former staff and volunteers who still have access are a common and easily avoided risk.' },
    { key: 'phish', weight: 2, title: 'Train your team to spot scams.', why: 'Fake invoices and payment-change emails cost small businesses more money than almost any other attack.' },
    { key: 'updates', weight: 2, title: 'Turn on automatic updates and antivirus.', why: 'Most attacks use holes that were fixed months ago on computers that never installed the fix.' },
    { key: 'restore', weight: 2, title: 'Test that your backup actually restores.', why: 'Many offices only find out their backup was broken on the day they need it.' },
    { key: 'pwmgr', weight: 2, title: 'Start using a password manager.', why: 'Reused and written-down passwords let one leak unlock everything else.' },
    { key: 'wifi', weight: 1, title: 'Put visitors on a separate guest Wi-Fi.', why: 'Sharing your office network with the public puts your computers within reach of strangers.' },
    { key: 'dmarc', weight: 1, title: 'Protect your email domain from spoofing.', why: 'Without SPF, DKIM and DMARC, scammers can send emails that look like they came from you to your own customers.' }
  ];

  var form = document.getElementById('quiz');
  var result = document.getElementById('result');
  var left = document.getElementById('left');
  if (!form || !result) return;

  function answerOf(key) {
    var picked = form.querySelector('input[name="' + key + '"]:checked');
    return picked ? picked.value : null;
  }

  function countUnanswered() {
    var n = 0;
    QUESTIONS.forEach(function (q) { if (!answerOf(q.key)) n++; });
    return n;
  }

  form.addEventListener('change', function () {
    var n = countUnanswered();
    left.textContent = n ? n + (n === 1 ? ' question' : ' questions') + ' left' : '';
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = countUnanswered();
    if (n) {
      left.textContent = 'Please answer all 10 questions (' + n + ' left). "Not sure" is fine.';
      var first = QUESTIONS.filter(function (q) { return !answerOf(q.key); })[0];
      var el = form.querySelector('input[name="' + first.key + '"]');
      if (el) { el.closest('fieldset').scrollIntoView({ behavior: 'smooth', block: 'center' }); el.focus({ preventScroll: true }); }
      return;
    }
    show();
  });

  document.getElementById('again').addEventListener('click', function () {
    form.reset();
    left.textContent = '';
    result.hidden = true;
    form.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  function show() {
    var total = 0, got = 0, bigNo = false, unsure = 0, good = 0;
    var gaps = [];
    QUESTIONS.forEach(function (q, i) {
      var a = answerOf(q.key);
      total += q.weight;
      if (a === 'yes') { got += q.weight; good++; }
      else {
        gaps.push({ q: q, a: a, order: i });
        if (a === 'unsure') unsure++;
        if (q.weight === 3) bigNo = true;
      }
    });
    var pct = Math.round((got / total) * 100);
    var level = pct >= 80 ? 'g' : (pct >= 50 ? 'y' : 'r');
    if (level === 'g' && bigNo) level = 'y';

    var ring = document.getElementById('ring');
    ring.className = 'ring ' + level;
    ring.textContent = pct;

    var verdict = document.getElementById('verdict');
    var summary = document.getElementById('summary');
    if (level === 'g') {
      verdict.textContent = 'Green: you are ahead of most small offices';
      summary.textContent = 'Your basics look solid. A full check-up can confirm the settings really match your answers and catch what a quiz cannot.';
    } else if (level === 'y') {
      verdict.textContent = 'Yellow: some important gaps to fix soon';
      summary.textContent = 'You have some good habits, but there are gaps attackers commonly use. Most of them can be fixed in an afternoon.';
    } else {
      verdict.textContent = 'Red: your office is an easy target right now';
      summary.textContent = 'Several of the most common doors attackers use look open. The good news: the fixes are well known, and most are quick and cheap.';
    }

    gaps.sort(function (a, b) { return (b.q.weight - a.q.weight) || (a.order - b.order); });
    var list = document.getElementById('risks');
    list.innerHTML = '';
    gaps.slice(0, 3).forEach(function (g) {
      var li = document.createElement('li');
      var b = document.createElement('b');
      b.textContent = g.q.title + ' ';
      li.appendChild(b);
      li.appendChild(document.createTextNode(g.q.why + (g.a === 'unsure' ? ' (You weren’t sure, which is worth checking.)' : '')));
      list.appendChild(li);
    });
    if (!gaps.length) {
      var li2 = document.createElement('li');
      li2.textContent = 'No gaps from your answers. Nice work.';
      list.appendChild(li2);
    }

    var goodText = 'You answered yes to ' + good + ' of 10.';
    if (unsure) goodText += ' You weren’t sure about ' + unsure + (unsure === 1 ? ' item' : ' items') + '. Not knowing is common, and it is exactly what a check-up answers.';
    document.getElementById('good').textContent = goodText;

    form.hidden = true;
    result.hidden = false;
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
    result.focus({ preventScroll: true });
  }
})();
