// Teacher handouts in the visual styles of the user's own notes (History,
// Geography, Science). Content is rewritten as classroom resources; no names,
// crests or assessment codes from the source notes. L-* classes mark the layer
// each block belongs to in the exploded view.

const box = (x, y, w, h, lines, { id = '', cut = 8 } = {}) => {
  const pts = `${x},${y} ${x + w - cut},${y} ${x + w},${y + cut} ${x + w},${y + h} ${x + cut},${y + h} ${x},${y + h - cut}`;
  const lh = 12.5, top = y + h / 2 - ((lines.length - 1) * lh) / 2 + 4;
  return `<g class="tl-box" data-box="${id}"><polygon points="${pts}"/><text class="tl-t" x="${x + w / 2}" y="${top}">${lines.map((l, i) => `<tspan x="${x + w / 2}" dy="${i ? lh : 0}">${l}</tspan>`).join('')}</text><g class="tl-blank"><circle cx="${x + 18}" cy="${y + h / 2}" r="8"/><text x="${x + 18}" y="${y + h / 2 + 3.5}">${id.slice(-1)}</text><line x1="${x + 32}" y1="${y + h / 2 + 5}" x2="${x + w - 12}" y2="${y + h / 2 + 5}"/></g></g>`;
};
const vline = (x, y1, y2, head) => `<line class="tl-c" x1="${x}" y1="${y1}" x2="${x}" y2="${y2}"/>${head ? `<path class="tl-h" d="M${x - 3.5} ${y2 + (head === 'down' ? -6 : 6)}L${x} ${y2}L${x + 3.5} ${y2 + (head === 'down' ? -6 : 6)}Z"/>` : ''}`;

export function timelineSVG() {
  const years = [['1933', 70], ['1934', 196], ['1935', 340], ['1938', 486], ['1939', 612]];
  const W = 682;
  return `<svg class="tl" viewBox="0 0 ${W} 238" aria-label="Timeline of persecution, 1933 to 1939">
  <polygon class="tl-band" points="18,114 30,102 30,108 ${W - 30},108 ${W - 30},102 ${W - 18},114 ${W - 30},126 ${W - 30},120 30,120 30,126"/>
  ${years.map(([y, x]) => `<text class="tl-y" x="${x}" y="118.5">${y}</text>`).join('')}
  ${vline(196, 92, 106, 'down')}${box(138, 50, 116, 42, ['Jewish actors barred', 'from stage and screen'], { id: 'b1' })}
  ${vline(196, 48, 50)}${box(138, 4, 116, 44, ['Hindenburg dies;', 'Hitler becomes Führer'], { id: 'x1' })}
  ${vline(486, 92, 106, 'down')}${box(428, 50, 116, 42, ['<tspan class="b">April:</tspan> Assets above', 'a threshold registered'], { id: 'x2' })}
  ${vline(486, 48, 50)}${box(428, 6, 116, 42, ['<tspan class="b">November:</tspan>', 'Kristallnacht'], { id: 'b3' })}
  ${vline(70, 122, 140, 'up')}${box(12, 140, 116, 42, ['<tspan class="b">April:</tspan> Boycott of', 'Jewish shops'], { id: 'x3' })}
  ${vline(70, 182, 192)}${box(12, 192, 116, 42, ['<tspan class="b">April:</tspan> Banned from', 'government jobs'], { id: 'x4' })}
  ${vline(340, 122, 140, 'up')}${box(282, 140, 116, 42, ['<tspan class="b">May:</tspan> Banned', 'from the army'], { id: 'x5' })}
  ${vline(340, 182, 192)}${box(282, 192, 116, 42, ['<tspan class="b">15 September:</tspan>', 'Nuremberg Laws'], { id: 'b2' })}
  ${vline(612, 122, 140, 'up')}${box(554, 140, 116, 42, ['<tspan class="b">February:</tspan> Office', 'to force emigration'], { id: 'x6' })}
  ${vline(612, 182, 192)}${box(554, 192, 116, 42, ['War begins in', 'Europe'], { id: 'x7' })}
</svg>`;
}

export function nurembergSVG() {
  const leaf = (x, lines) => `<rect class="nt-leaf" x="${x}" y="150" width="96" height="58"/><text class="nt-t" x="${x + 48}" y="${179 - ((lines.length - 1) * 11.5) / 2 + 3.5}">${lines.map((l, i) => `<tspan x="${x + 48}" dy="${i ? 11.5 : 0}">${l}</tspan>`).join('')}</text>`;
  return `<svg class="nt" viewBox="0 0 420 212" aria-label="Diagram of the two Nuremberg Laws">
  <rect class="nt-root" x="115" y="2" width="190" height="48" rx="9"/>
  <text class="nt-rt" x="210" y="22"><tspan class="u">The Nuremberg Laws</tspan><tspan x="210" dy="15">15 September 1935</tspan></text>
  <path class="nt-c" d="M210 50V62M104 62H316M104 62V74M316 62V74M50 132V142M50 142V150M154 132V142M154 142V150M50 142H154M266 132V142M370 132V142M266 142H370M266 142V150M370 142V150M104 132V142M316 132V142"/>
  <rect class="nt-mid" x="12" y="74" width="184" height="58" rx="9"/><text class="nt-mt" x="104" y="99"><tspan x="104">Reich Citizenship</tspan><tspan x="104" dy="14">Law</tspan></text>
  <rect class="nt-mid" x="224" y="74" width="184" height="58" rx="9"/><text class="nt-mt" x="316" y="92"><tspan x="316">Law for the Protection</tspan><tspan x="316" dy="14">of German Blood</tspan><tspan x="316" dy="14">and Honour</tspan></text>
  ${leaf(2, ['Only those of', '“German blood”', 'could be citizens'])}${leaf(106, ['Jewish people', 'lost their rights', 'as citizens'])}${leaf(218, ['Banned marriage', 'between Jews and', 'other Germans'])}${leaf(322, ['Banned', 'relationships with', 'other Germans'])}
</svg>`;
}

const lines = (n, cls = '') => Array.from({ length: n }, () => `<i class="wl ${cls}"></i>`).join('');

export function historyHandout() {
  return `<div class="hx hx-history">
<header class="hh-top L-page"><span>Year 10 History</span><span>Topic 3 · Persecution in Nazi Germany</span></header>
<h1 class="hh-title L-text">Persecution in Nazi Germany, 1933–1939</h1>
<div class="hh-name L-page">Name <u></u> Class <u class="s"></u></div>
<h2 class="hh-h L-text"><span class="n">1</span>The road to Kristallnacht</h2>
<p class="hh-ins L-text">Read the timeline. Circle the event you think changed daily life most for Jewish families.</p>
<div class="hh-tl L-diagram">${timelineSVG()}<p class="hh-miss">Missing events: <b>Kristallnacht</b> · <b>Jewish actors barred from stage and screen</b> · <b>Nuremberg Laws</b></p></div>
<p class="hh-cap L-text">Persecution of Jewish people in Nazi Germany</p>
<h2 class="hh-h L-text"><span class="n">2</span>The Nuremberg Laws (1935)</h2>
<div class="hh-two">
  <div class="hh-col L-text"><p>Anyone with three or more Jewish grandparents was classed as Jewish, <u class="ul">whether or not they practised Judaism</u>.</p><p>In 1938, Jewish people with assets above a set value had to register them.</p></div>
  <div class="hh-nt L-diagram">${nurembergSVG()}</div>
</div>
<h2 class="hh-h L-text"><span class="n">3</span>What changed?</h2>
<p class="hh-ins L-text">Complete the table. The first row has been done for you.</p>
<table class="hh-tab L-table"><thead><tr><th>Law or event</th><th>Year</th><th>What changed for Jewish people?</th></tr></thead>
<tbody><tr><td>Boycott of Jewish shops</td><td>1933</td><td>Nazi organisers discouraged people from shopping at Jewish-owned businesses.</td></tr>
<tr><td>Nuremberg Laws</td><td>1935</td><td>${lines(2)}</td></tr>
<tr><td>Kristallnacht</td><td>1938</td><td>${lines(2)}</td></tr></tbody></table>
<h2 class="hh-h L-text"><span class="n">4</span>Why do historians see Kristallnacht as a turning point? <em>(4 marks)</em></h2>
<div class="hh-lines L-table">${lines(3)}</div>
<footer class="hh-foot L-page"><span>Year 10 History · Persecution 1933–1939</span><span>Page 1</span></footer>
</div>`;
}

export function mangroveDiagram({ labels = false } = {}) {
  const L = labels ? ['Canopy', 'Sea level', 'Prop roots', 'Trapped sediment'] : ['1', '2', '3', '4'];
  return `<svg class="mg" viewBox="0 0 320 210" aria-label="Cross-section of a mangrove shoreline">
  <rect x="0" y="0" width="320" height="210" fill="#f3f6f8"/>
  <path d="M0 150 C80 140 160 128 320 112 V210 H0Z" fill="#c9b48f"/>
  <path d="M0 150 C80 140 160 128 320 112" fill="none" stroke="#9b8560" stroke-width="1.2"/>
  <rect x="0" y="118" width="320" height="34" fill="#9cc7dd" opacity=".55"/>
  <line x1="0" y1="118" x2="320" y2="118" stroke="#3d7ea6" stroke-width="1.4" stroke-dasharray="5 4"/>
  <g fill="#5b8f3c"><circle cx="150" cy="54" r="30"/><circle cx="182" cy="62" r="26"/><circle cx="122" cy="66" r="22"/><circle cx="168" cy="38" r="22"/></g>
  <path d="M158 70 V112" stroke="#6b4f33" stroke-width="7" stroke-linecap="round"/>
  <g fill="none" stroke="#6b4f33" stroke-width="3" stroke-linecap="round"><path d="M158 96 C140 104 128 120 124 140"/><path d="M158 100 C170 110 182 124 190 136"/><path d="M158 106 C150 116 146 128 146 144"/><path d="M158 104 C164 118 168 128 170 142"/><path d="M158 92 C132 98 114 116 104 144"/></g>
  <g fill="none" stroke="#2f5d8a" stroke-width="1.6" stroke-linecap="round"><path d="M14 134 C24 128 34 140 44 134 C54 128 64 140 74 134"/><path d="M60 134 l8 -4 m-8 4 l8 4" /></g>
  <g class="mg-lab">${[[214, 30, 190, 48], [246, 108, 290, 118], [222, 132, 186, 132], [250, 168, 200, 150]].map(([x, y, lx, ly], i) => `<line x1="${lx}" y1="${ly}" x2="${x - 4}" y2="${y - 4}" stroke="#333" stroke-width=".8"/><rect x="${labels ? Math.min(x - 4, 248) : x - 4}" y="${y - 14}" width="${labels ? 70 : 22}" height="18" rx="3" fill="#fff" stroke="#6b3fb3"/><text x="${labels ? Math.min(x - 4, 248) + 35 : x + 7}" y="${y - 1}" text-anchor="middle">${L[i]}</text>`).join('')}</g>
  <text x="18" y="152" class="mg-w">waves</text>
</svg>`;
}

export function geoHandout({ title = 'MANGROVES' } = {}) {
  return `<div class="hx hx-geo">
<header class="gh-top"><div><p class="gh-subj">GEOGRAPHY</p><p class="gh-meta">Year 8 · Ecosystems at risk</p></div><div class="gh-name">Name <u></u><br>Class <u class="s"></u></div></header>
<h1 class="gh-title">${title}</h1>
<div class="gh-two">
  <div><h2 class="gh-h">Overview</h2><p>Mangroves are salt-tolerant trees and shrubs that grow along sheltered tropical and subtropical coasts and estuaries.</p><p>Their roots trap sediment and can reduce wave energy, helping to protect shorelines from erosion and storms.</p></div>
  <figure class="gh-fig">${mangroveDiagram()}<figcaption>A mangrove shoreline in cross-section</figcaption></figure>
</div>
<div class="gh-task"><span class="gh-n">1</span><div><b>Match the numbered labels</b> to the words in the box.<div class="gh-words"><span>Canopy</span><span>Sea level</span><span>Prop roots</span><span>Trapped sediment</span></div><div class="gh-answers"><span>1. __________________</span><span>2. __________________</span><span>3. __________________</span><span>4. __________________</span></div></div></div>
<h2 class="gh-h">Threats to mangroves</h2>
<ul class="gh-list"><li><b>Development:</b> fish farms, tourism and housing are built on cleared mangrove coast.</li><li><b>Resource extraction:</b> trees are cut for timber and fuelwood.</li><li><b>Pollution and dams:</b> change the soil and the saltiness of the water.</li></ul>
<div class="gh-task"><span class="gh-n">2</span><div><b>Explain two ways</b> mangroves protect coastal communities.</div></div>
<div class="gh-lines">${lines(4)}</div>
<div class="gh-task"><span class="gh-n">3</span><div><b>Suggest one way</b> people could protect mangroves. Give a reason.</div></div>
<div class="gh-lines">${lines(3)}</div>
<footer class="gh-foot"><span>Ecosystems at risk</span><span>1</span></footer>
</div>`;
}

export function geoSlide({ question = 'How do mangroves protect the coast?' } = {}) {
  return `<div class="slide gslide"><div class="gs-main"><p class="gs-k">GEOGRAPHY · STARTER</p><p class="gs-t">MANGROVES</p><p class="gs-q">${question}</p><p class="gs-p">Look at the diagram. Find two clues in 2 minutes.</p></div><div class="gs-fig">${mangroveDiagram()}</div><i class="gs-band"></i></div>`;
}

export function geoQuiz() {
  const qs = ['Where do mangroves grow?', 'Name one way mangrove roots protect the coast.', 'What is trapped sediment?', 'Give one human threat to mangroves.', 'Why are mangroves called a natural barrier?', 'Suggest one way to protect mangroves.'];
  return `<div class="hx hx-geo"><header class="gh-top"><div><p class="gh-subj">GEOGRAPHY</p><p class="gh-meta">Year 8 · Quick quiz</p></div><div class="gh-name">Name <u></u><br>Class <u class="s"></u></div></header>
<h1 class="gh-title" style="font-size:52px">MANGROVES QUIZ</h1>
<ol class="gq">${qs.map((q, i) => `<li><span class="gh-n">${i + 1}</span><div>${q}${lines(4)}</div></li>`).join('')}</ol>
<footer class="gh-foot"><span>Ecosystems at risk</span><span>1</span></footer></div>`;
}

export function sciHandout({ supported = false } = {}) {
  const data = [['10', '19.0', '18.9', '18.8'], ['20', '38.3', '38.0', '38.2'], ['30', '57.4', '57.1', '57.6']];
  return `<div class="hx hx-sci${supported ? ' is-supported' : ''}">
<header class="sh-top"><div><h1 class="sh-title">Accuracy and reliability</h1><p class="sh-sub">Working scientifically${supported ? ' · Supported version' : ''}</p></div><span class="sh-tag">Year 10 Science</span></header>
<p class="sh-bar">Accuracy</p>
<table class="sh-tab"><thead><tr><th>How to discuss accuracy</th><th>How NOT to discuss accuracy</th></tr></thead>
<tbody><tr><td>Calculate a <u class="ul">percentage error</u>:<br><span class="sh-f">% error = |measured − accepted| ÷ accepted × 100</span></td><td>Unqualified claims:<br>“It was close, so it must be accurate.”</td></tr>
<tr><td>A smaller percentage error means the result is closer to the accepted value.</td><td>“It is accurate because it is only 1 mL out.”</td></tr></tbody></table>
<p class="sh-bar">Reliability</p>
<table class="sh-tab"><thead><tr><th>How to discuss reliability</th><th>How NOT to discuss reliability</th></tr></thead>
<tbody><tr><td>Calculate a <u class="ul">percentage range</u>:<br><span class="sh-f">% range = (highest − lowest) ÷ average × 100</span></td><td>“My values were 6.6, 6.7 and 6.8, so it was reliable.”</td></tr></tbody></table>
<p class="sh-bar">Your turn</p>
<p class="sh-q"><b>1.</b> Complete the average column. Volume of gas (mL) produced over time.</p>
<table class="sh-data"><thead><tr><th>Time (s)</th><th>Trial 1</th><th>Trial 2</th><th>Trial 3</th><th>Average</th></tr></thead><tbody>${data.map((r, i) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}<td>${i === 0 ? '18.9' : supported ? '<span class="sh-hint">add, then ÷ 3</span>' : ''}</td></tr>`).join('')}</tbody></table>
<p class="sh-q"><b>2.</b> The accepted volume at 30 s is 57.0 mL. Calculate the percentage error using your average. What does it tell you?</p>
${supported ? '<p class="sh-scaf">% error = | ______ − 57.0 | ÷ 57.0 × 100 = ______ %</p>' : ''}
<div class="sh-lines">${lines(supported ? 2 : 3)}</div>
<p class="sh-q"><b>3.</b> Calculate the percentage range for the three trials at 30 s. What does the range suggest about the consistency of the results?</p>
${supported ? '<p class="sh-scaf">% range = ( ______ − ______ ) ÷ ______ × 100 = ______ %</p>' : ''}
<div class="sh-lines">${lines(supported ? 2 : 3)}</div>
<p class="sh-bar">Check your answer</p>
<div class="sh-check"><span>Did you show the formula?</span><span>Did you include %?</span><span>Did you explain your result?</span></div>
<footer class="sh-foot"><span>Working scientifically</span><span>Year 10 Science · 1</span></footer>
</div>`;
}

export function sciContents() {
  return `<div class="hx hx-sci"><header class="sh-top"><div><h1 class="sh-title">Working scientifically</h1><p class="sh-sub">Planned unit contents · excerpt</p></div><span class="sh-tag">Year 10 Science</span></header>
<p class="sh-bar">Contents preview</p>
<div class="sh-toc">${['Accuracy and reliability', 'Drawing graphs', 'Lines of best fit', 'Variables and hypotheses', 'Risk assessments', 'Uncertainty'].map((t, i) => `<p><span>${i + 1}</span>${t}<i></i>${i * 2 + 2}</p>`).join('')}</div>
<footer class="sh-foot"><span>Contents · preview</span><span>Year 10 Science · 1</span></footer></div>`;
}

// Teacher copies pair with the prepared student resources above.
export function geoAnswers() {
  const answers = [
    ['Where do mangroves grow?', 'Along sheltered tropical and subtropical coasts and estuaries.'],
    ['Name one way mangrove roots protect the coast.', 'They trap sediment or reduce wave energy, helping to limit erosion.'],
    ['What is trapped sediment?', 'Particles such as sand, silt and mud that settle among the roots.'],
    ['Give one human threat to mangroves.', 'Clearing for development, timber or fuelwood; pollution; or changes to water flow.'],
    ['Why are mangroves called a natural barrier?', 'Their trees and roots can reduce wave energy and help shelter the shoreline.'],
    ['Suggest one way to protect mangroves.', 'Protect existing mangrove habitat from clearing; accept other plausible actions with a reason.']
  ];
  return `<div class="hx hx-geo hx-key"><header class="gh-top"><div><p class="gh-subj">GEOGRAPHY</p><p class="gh-meta">Year 8 · Ecosystems at risk</p></div><span class="key-tag">TEACHER COPY</span></header>
<h1 class="gh-title">MANGROVES QUIZ</h1><p class="key-intro">Suggested answers · Accept equivalent wording and other supported examples.</p>
<ol class="key-list">${answers.map(([q, a], i) => `<li><span class="gh-n">${i + 1}</span><div><b>${q}</b><p>${a}</p></div></li>`).join('')}</ol>
<section class="key-note"><h2>Diagram key</h2><p>1 Canopy &nbsp; · &nbsp; 2 Sea level &nbsp; · &nbsp; 3 Prop roots &nbsp; · &nbsp; 4 Trapped sediment</p><p>Discuss how the roots interact with moving water and sediment. Mangroves can reduce wave energy, but their protective effect depends on local conditions.</p></section>
<footer class="gh-foot"><span>Ecosystems at risk · Answer key</span><span>1</span></footer></div>`;
}

export function sciAnswers() {
  return `<div class="hx hx-sci hx-key"><header class="sh-top"><div><h1 class="sh-title">Accuracy and reliability</h1><p class="sh-sub">Working scientifically · Answer key</p></div><span class="key-tag">TEACHER COPY</span></header>
<p class="sh-bar">Suggested answers</p><p class="key-intro">Calculations below use the unrounded mean until the final step. Accept sensible rounding.</p>
<section class="sk-answer"><h2>1. Complete the average column</h2><table class="sh-data"><thead><tr><th>Time (s)</th><th>Trial 1</th><th>Trial 2</th><th>Trial 3</th><th>Average (mL)</th></tr></thead><tbody><tr><td>10</td><td>19.0</td><td>18.9</td><td>18.8</td><td><b>18.9</b></td></tr><tr><td>20</td><td>38.3</td><td>38.0</td><td>38.2</td><td><b>38.2</b></td></tr><tr><td>30</td><td>57.4</td><td>57.1</td><td>57.6</td><td><b>57.4</b></td></tr></tbody></table><p>For 30 s: (57.4 + 57.1 + 57.6) ÷ 3 = 57.366… mL, or 57.4 mL to one decimal place.</p></section>
<section class="sk-answer"><h2>2. Percentage error</h2><p class="sk-formula">|57.366… − 57.0| ÷ 57.0 × 100 = <b>0.64%</b></p><p>The mean is close to the accepted value: its error is less than 1%. Using the rounded mean gives approximately 0.70%.</p></section>
<section class="sk-answer"><h2>3. Percentage range</h2><p class="sk-formula">(57.6 − 57.1) ÷ 57.366… × 100 = <b>0.87%</b></p><p>The trials have a small range relative to their mean, suggesting consistent results. Repeated trials help assess reliability; consistency alone does not establish accuracy.</p></section>
<section class="key-note"><h2>Teaching note</h2><p>Percentage error compares a measured value with an accepted value. Percentage range describes the spread of repeated results. Both percentages are dimensionless.</p></section>
<footer class="sh-foot"><span>Working scientifically · Answer key</span><span>Year 10 Science · 1</span></footer></div>`;
}
