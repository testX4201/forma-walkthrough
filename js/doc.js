// Prepared example content. Every atom (data-a) exists in both templates so a
// block keeps its identity while the layout around it changes.

const P1 = 'Our mental models are ideas we use to explain the world. When new <span class="gap"></span> challenges a belief, we may feel <span class="gap"></span>. It can be tempting to <span class="gap"></span> the evidence rather than change our mind. A stronger response is to ask what the evidence can actually <span class="gap"></span>.';
const P2 = 'Changing our minds does not mean every earlier idea was <span class="gap"></span>. It means we are willing to <span class="gap"></span> our explanation when there is a better reason to do so.';
const WORDS = ['evidence', 'uncomfortable', 'reject', 'show', 'useless', 'revise'];
const QUOTES = [
  '“I thought heavier objects always fall faster.”',
  '“I’ve used this study method for years, so it must work best.”',
  '“Everyone in my group agrees with this claim.”',
  '“I already spent a week on this explanation.”'
];
const T1 = '<b>Read and complete</b><span class="add"> the passage, using the words in the word bank.</span>';
const T2 = 'Read each example. Complete the response by considering the evidence and the reasons someone might resist it. The first one has been started.';
const T3 = '<b>Before you decide</b><span class="add">, check your thinking.</span>';
const CHECKS = ['Check the source.', 'Consider another explanation.', 'Ask what would change your mind.'];
const WA = 'I should compare objects while controlling the height and air resistance.';
const WE = 'A fair test. Repeatable results.';
const NAME = 'Name <u></u> Class <u class="s"></u> Date <u class="s"></u>';
const PG = '<span class="add">Page </span>1';

const lines = (r, c) => [1, 2, 3].map(k => `<i class="ln" data-a="l${r}${c}${k}"></i>`).join('');
const words = (frame) => WORDS.map((w, i) => `<span class="w${frame ? ' fr' : ''}" data-a="w${i + 1}">${w}</span>${i < WORDS.length - 1 ? `<span class="cm" data-a="m${i + 1}">,</span>` : ''}`).join(' ');

// The plain Word paste: Arial, a bold heading and one long two-column table.
export function roughTemplate() {
  return `
<div class="d-hdr fr gone" data-a="fhdr"><b class="gone" data-a="hdrl">Thinking clearly</b><span class="gone" data-a="hdrr">Year 9 Humanities · Student handout</span></div>
<div class="d-name gone" data-a="name">${NAME}</div>
<h1 data-a="title">When evidence challenges belief</h1>
<div class="tbl fr" data-a="ftbl">
  <div class="c th fr" data-a="ft1"><span class="num fr gone" data-a="n1">1</span><span data-a="t1">${T1}</span></div>
  <div class="c fr" data-a="fc1"><p data-a="p1">${P1}</p><p data-a="p2">${P2}</p></div>
  <div class="c th fr" data-a="fwl"><span data-a="wl">Words</span></div>
  <div class="c fr" data-a="fc2"><span class="bank-line">${words(false)}</span></div>
  <div class="c th fr" data-a="frt"><span class="num fr gone" data-a="n2">2</span><span data-a="rt">Response task</span></div>
  <div class="c fr" data-a="fc3"><span data-a="t2">${T2}</span></div>
  <div class="c th fr" data-a="fh1"><span data-a="h1">First reaction</span></div>
  <div class="c fr" data-a="fh2"><b><span data-a="h2">A more careful response</span> <span data-a="hs">/</span> <span data-a="h3">What evidence would help?</span></b><i class="edge fr" data-a="fh3"></i></div>
  ${QUOTES.map((q, i) => {
    const r = i + 1;
    const body = r === 1
      ? `<span class="blk" data-a="wa">${WA}</span><span class="blk" data-a="we">${WE}</span>`
      : `${lines(r, 'a')}`;
    return `<div class="c fr q" data-a="fq${r}"><span data-a="q${r}">${q}</span></div><div class="c fr" data-a="fa${r}">${body}<i class="edge fr" data-a="fe${r}">${r === 1 ? '' : lines(r, 'e')}</i></div>`;
  }).join('')}
  <div class="c th fr" data-a="fbd"><span class="num fr gone" data-a="n3">3</span><span data-a="t3">${T3}</span></div>
  <div class="c fr" data-a="fc9">${CHECKS.map((c, i) => `<div class="ck"><i class="box fr" data-a="k${i + 1}"></i><span data-a="c${i + 1}">${c}</span></div>`).join('')}</div>
</div>
<span class="d-ftl gone" data-a="ftl">Thinking clearly · Classroom resource</span>
<span class="d-pg" data-a="pg">${PG}</span>`;
}

// The structured handout. State classes (sA…sF) on the root change only CSS.
export function handoutTemplate() {
  return `
<header class="d-hdr fr" data-a="fhdr"><b data-a="hdrl">Thinking clearly</b><span data-a="hdrr">Year 9 Humanities · Student handout</span></header>
<div class="d-name" data-a="name">${NAME}</div>
<h1 data-a="title">When evidence challenges belief</h1>
<div class="task fr" data-a="ft1"><span class="num fr" data-a="n1">1</span><span class="ins"><span data-a="t1">${T1}</span></span></div>
<div class="cloze fr" data-a="fc1"><p data-a="p1">${P1}</p><p data-a="p2">${P2}</p></div>
<div class="bank fr" data-a="fc2"><i class="fr corner" data-a="fwl"></i><span class="bank-label" data-a="wl">Words</span> ${words(true)}</div>
<div class="task fr" data-a="frt"><span class="num fr" data-a="n2">2</span><span class="gone corner-t" data-a="rt">Response task</span><span class="ins fr" data-a="fc3"><span data-a="t2">${T2}</span></span></div>
<div class="rtab fr" data-a="ftbl">
  <div class="cell hd fr" data-a="fh1"><span data-a="h1">First reaction</span></div>
  <div class="cell hd fr" data-a="fh2"><span data-a="h2">A more careful response</span><span class="gone corner-r" data-a="hs">/</span></div>
  <div class="cell hd fr" data-a="fh3"><span data-a="h3">What evidence would help?</span></div>
  ${QUOTES.map((q, i) => {
    const r = i + 1;
    if (r === 1) return `<div class="cell fr q" data-a="fq1"><span data-a="q1">${q}</span></div><div class="cell fr" data-a="fa1"><span data-a="wa">${WA}</span></div><div class="cell fr" data-a="fe1"><span data-a="we">${WE}</span></div>`;
    return `<div class="cell fr q" data-a="fq${r}"><span data-a="q${r}">${q}</span></div><div class="cell fr resp" data-a="fa${r}">${lines(r, 'a')}</div><div class="cell fr resp" data-a="fe${r}">${lines(r, 'e')}</div>`;
  }).join('')}
</div>
<div class="task fr" data-a="fbd"><span class="num fr" data-a="n3">3</span><span class="ins"><span data-a="t3">${T3}</span></span></div>
<div class="checks fr" data-a="fc9">${CHECKS.map((c, i) => `<div class="ck"><i class="box fr" data-a="k${i + 1}"></i><span data-a="c${i + 1}">${c}</span></div>`).join('')}</div>
<footer class="d-foot"><span data-a="ftl">Thinking clearly · Classroom resource</span><span data-a="pg">${PG}</span></footer>`;
}

// Static, flowing markup of the finished handout (print page, try-an-edit, pack).
export function finishedHandout({ starters = false, hints = false, sorted = false, confidence = false, example = 0, examples = null, supported = false } = {}) {
  const ex = examples ? examples[example] : { q: QUOTES[0], a: WA, e: WE };
  const quotes = [ex.q, ...QUOTES.slice(1)];
  const bank = sorted ? [...WORDS].sort() : WORDS;
  const hint = (w) => `<span class="gap hint" data-hint="${w}"><b>${w[0]}</b></span>`;
  const answers = ['evidence', 'uncomfortable', 'reject', 'show', 'useless', 'revise'];
  let n = 0;
  const gapped = (s) => s.replace(/<span class="gap"><\/span>/g, () => (hints || supported) ? hint(answers[n++]) : '<span class="gap"></span>');
  const startersA = ['Using it for years doesn’t prove it works best, because…', 'Agreement isn’t evidence, because…', 'Time spent doesn’t make it correct, because…'];
  const startersE = ['I would need to see…', 'I would need to see…', 'I would need to see…'];
  return `<div class="hd-flow${supported ? ' is-supported' : ''}">
<header class="d-hdr"><b>Thinking clearly</b><span>Year 9 Humanities · ${supported ? 'Supported version' : 'Student handout'}</span></header>
<div class="d-name">${NAME}</div>
<h1>When evidence challenges belief</h1>
<div class="task" data-region="t1"><span class="num">1</span><span class="ins">${T1.replace('<span class="add">', '<span>')}</span></div>
<div class="cloze" data-region="cloze"><p>${gapped(P1)}</p>${supported ? '' : `<p>${gapped(P2)}</p>`}</div>
<div class="bank" data-region="bank">${(supported ? bank.slice(0, 4) : bank).map(w => `<span class="w" data-word="${w}">${w}</span>`).join('')}</div>
<div class="task" data-region="t2"><span class="num">2</span><span class="ins">${supported ? 'Read each example. Finish each sentence. The first one has been done for you.' : T2}</span></div>
<div class="rtab" data-region="table">
  <div class="cell hd">First reaction</div><div class="cell hd">A more careful response</div><div class="cell hd">What evidence would help?</div>
  ${quotes.slice(0, supported ? 3 : 4).map((q, i) => i === 0
    ? `<div class="cell q" data-link="q">${q}</div><div class="cell" data-link="a">${ex.a}</div><div class="cell" data-link="e">${ex.e}</div>`
    : `<div class="cell q">${q}</div><div class="cell resp">${(starters || supported) ? `<span class="starter">${startersA[i - 1]}</span>` : ''}<i class="ln"></i><i class="ln"></i><i class="ln"></i></div><div class="cell resp">${(starters || supported) ? `<span class="starter">${startersE[i - 1]}</span>` : ''}<i class="ln"></i><i class="ln"></i><i class="ln"></i></div>`).join('')}
</div>
<div class="task" data-region="t3"><span class="num">3</span><span class="ins">${T3.replace('<span class="add">', '<span>')}</span></div>
<div class="checks${confidence ? ' has-scale' : ''}" data-region="checks">${CHECKS.map(c => `<div class="ck"><i class="box"></i><span>${c}</span>${confidence ? '<span class="scale"><i></i>Not yet<i></i>Nearly<i></i>Yes</span>' : ''}</div>`).join('')}</div>
<footer class="d-foot"><span>Thinking clearly · Classroom resource</span><span>Page 1</span></footer>
</div>`;
}
