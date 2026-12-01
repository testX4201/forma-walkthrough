import { finishedHandout } from './doc.js';
import { historyHandout, geoHandout, geoSlide, geoQuiz, sciHandout, sciContents, geoAnswers, sciAnswers } from './handouts.js';

import { RESOURCE_CATALOG, renderResource } from './resources.js';
import { MATH_CATALOG, renderMathResource } from './math-resources.js';

// Mini resources used inside chat messages, the canvas pane, the phone and bento cards.
export const EXAMPLES = [
  { label: 'Falling objects', topic: 'Do heavier objects fall faster?', q: '“I thought heavier objects always fall faster.”', a: 'I should compare objects while controlling the height and air resistance.', e: 'A fair test. Repeatable results.' },
  { label: 'Cold weather', topic: 'Does cold weather give you a cold?', q: '“Going out with wet hair in winter gives you a cold.”', a: 'Colds are caused by viruses, so I should look at how they spread.', e: 'Data on when and how colds spread.' }
];

export const slideMarkup = (ex = EXAMPLES[0], { timer = false, prompt = true } = {}) => `
<div class="slide">
  <div class="slide-main">
    <p class="slide-k">Starter · 5 minutes</p>
    <p class="slide-q">${ex.topic}</p>
    ${prompt ? '<p class="slide-p">Talk to the person next to you: what would change your mind?</p>' : ''}
    ${timer ? '<span class="slide-timer">5:00</span>' : ''}
  </div>
  <div class="slide-side"><b>Someone says</b><p class="claim">${ex.q}</p><b>Today</b><p>When evidence challenges belief</p></div>
</div>`;

const page = (inner) => `<div class="hd-flow mini-page">${inner}</div>`;

export const contentsMarkup = () => page(`
<header class="d-hdr"><b>Thinking clearly</b><span>Year 9 Humanities · Booklet excerpt</span></header>
<h1 style="margin-top:56px;font-size:30px">Thinking clearly</h1>
<p style="margin-top:6px;font-size:14px;color:#444">Planned unit contents · Name ____________________</p>
<div class="toc">
  <p><span>1</span>What is a mental model?<i></i>2</p>
  <p><span>2</span>When evidence challenges belief<i></i>4</p>
  <p><span>3</span>What makes a test fair?<i></i>6</p>
  <p><span>4</span>Changing your mind well<i></i>8</p>
  <p><span>5</span>Retrieval quiz<i></i>10</p>
</div>
<footer class="d-foot"><span>Thinking clearly · Classroom resource</span><span>Page 1</span></footer>`);

export const QUIZ = [
  'What is a mental model?',
  'Why might someone reject evidence that challenges a belief?',
  'What makes a test fair?',
  'Give one question you could ask before accepting a claim.',
  'What does it mean to revise an explanation?',
  'Why is agreement in a group not the same as evidence?'
];
export const quizMarkup = ({ mc = false } = {}) => page(`
<header class="d-hdr"><b>Thinking clearly</b><span>Year 9 Humanities · Retrieval quiz</span></header>
<div class="d-name">Name <u></u> Class <u class="s"></u> Date <u class="s"></u></div>
<h1>Retrieval quiz</h1>
<div class="task"><span class="num">1</span><span class="ins">Answer each question in a full sentence. Use the separate teacher answer key to check your work.</span></div>
<ol class="quiz">${QUIZ.map((q, i) => `<li><b>${i + 1}.</b> ${q}${mc && i === 1 ? '<span class="mc"><i></i>It is uncomfortable<i></i>It is always wrong<i></i>It is too long<i></i>It is boring</span>' : '<i class="ln"></i><i class="ln"></i><i class="ln"></i>'}</li>`).join('')}</ol>
<footer class="d-foot"><span>Thinking clearly · Classroom resource</span><span>Page 1</span></footer>`);

export const objectiveMarkup = ({ objective = 'Evaluate how new evidence can change a belief.', tasks = ['Task 1 · cloze', 'Task 2 · responses', 'Task 3 · checklist'] } = {}) => `
<div class="objective">
  <p class="obj-k">Learning objective</p>
  <p class="obj-t">${objective}</p>
  <div class="obj-row">${tasks.map((t) => `<span>${t}</span>`).join('')}</div>
  <p class="obj-k" style="margin-top:14px">Curriculum reference</p>
  <p class="obj-missing">Not set. Add it and it appears beside each task.</p>
</div>`;

// A sheet scaled into a frame; the frame is sized by CSS, the scale by --s.
export const SHAPES = { slide: 'slide', 'geo-slide': 'slide', booklet: 'spread', 'sci-booklet': 'spread', objective: 'card', 'history-objective': 'card' };
export const shapeOf = (kind) => [...RESOURCE_CATALOG,...MATH_CATALOG].find(r => r.id === kind)?.shape || SHAPES[kind] || 'page';
export const HISTORY_OBJECTIVE = { objective: 'Explain how Nazi policies increased the persecution of Jewish people, 1933–1939.', tasks: ['Task 1 · timeline', 'Task 2 · Nuremberg Laws', 'Task 3 · table'] };

export const sheet = (kind, opts = {}) => {
  if (MATH_CATALOG.some(r => r.id === kind)) return renderMathResource(kind, opts);
  if (RESOURCE_CATALOG.some(r => r.id === kind)) return renderResource(kind, opts);
  if (kind === 'slide') return `<div class="art-slide">${slideMarkup(opts.example, opts)}</div>`;
  if (kind === 'geo-slide') return `<div class="art-slide">${geoSlide(opts)}</div>`;
  if (kind === 'objective') return objectiveMarkup(opts);
  if (kind === 'history-objective') return objectiveMarkup(HISTORY_OBJECTIVE);
  if (kind === 'sci-booklet') return `<div class="art-spread"><div class="art-page">${sciContents()}</div><div class="art-page">${sciHandout().replace('Science · 1', 'Science · 2')}</div></div>`;
  const pages = { history: historyHandout, geo: geoHandout, 'geo-quiz': geoQuiz, 'geo-answers': geoAnswers, 'sci-answers': sciAnswers, sci: () => sciHandout(), 'sci-support': () => sciHandout({ supported: true }) };
  if (pages[kind]) return `<div class="art-page">${pages[kind]({ ...opts })}</div>`;
  let inner;
  if (kind === 'handout') inner = finishedHandout(opts);
  else if (kind === 'support') inner = finishedHandout({ ...opts, supported: true });
  else if (kind === 'quiz') inner = quizMarkup(opts);
  else if (kind === 'thinking-answers') inner = thinkingAnswers();
  else if (kind === 'contents') inner = contentsMarkup();
  else if (kind === 'booklet') return `<div class="art-spread"><div class="art-page">${contentsMarkup()}</div><div class="art-page">${finishedHandout().replace('Page 1', 'Page 2')}</div></div>`;
  if (!inner) return '<div class="art-page"><div class="hd-flow"><h1>Resource unavailable</h1><p>Choose another prepared example.</p></div></div>';
  return `<div class="art-page">${inner}</div>`;
};


export const thinkingAnswers = () => page(`
<header class="d-hdr"><b>Thinking clearly</b><span>Year 9 Humanities · Teacher copy</span></header>
<h1>Retrieval quiz: teacher notes</h1>
<p class="key-intro">Suggested answers. Accept equivalent explanations in students’ own words.</p>
<ol class="answer-key">
<li><b>What is a mental model?</b><p>An internal explanation or set of ideas we use to make sense of the world.</p></li>
<li><b>Why might we reject challenging evidence?</b><p>It may feel uncomfortable, threaten a familiar explanation, or conflict with our group’s beliefs. Those feelings do not determine whether the evidence is sound.</p></li>
<li><b>What makes a test fair?</b><p>Change the factor being investigated while keeping relevant conditions the same. Repeat measurements and consider other explanations.</p></li>
<li><b>What could you ask before accepting a claim?</b><p>“What is the source?”, “Can the result be repeated?”, or “What evidence would change this explanation?”</p></li>
<li><b>What does revising an explanation mean?</b><p>Changing or improving an explanation when stronger evidence or reasoning becomes available.</p></li>
<li><b>Why isn’t agreement the same as evidence?</b><p>A group can share a mistaken assumption. A claim still needs a reason or observation that can be checked.</p></li>
</ol>
<div class="key-note"><b>Listen for the reasoning</b><p>Ask a student to explain why their answer follows from the evidence. Distinguish a useful question from an unsupported claim.</p></div>
<footer class="d-foot"><span>Prepared teaching example · Suggested responses</span><span>Teacher key</span></footer>`);
