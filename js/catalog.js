import { RESOURCE_CATALOG } from './resources.js';
import { MATH_CATALOG } from './math-resources.js';
export const EXISTING_RESOURCES = [
 {id:'history',title:'The road to Kristallnacht',subject:'History',format:'Worksheet',description:'A timeline, a law diagram and a written explanation.',shape:'page'},
 {id:'geo',title:'Mangroves & the coast',subject:'Geography',format:'Worksheet',description:'Label a coastal cross-section and explain its protection.',shape:'page'},
 {id:'sci',title:'Accuracy & reliability',key:'sci-answers',subject:'Science',format:'Practical analysis',description:'Repeated measurements, averages and percentage error.',shape:'page'},
 {id:'sci-support',title:'Accuracy, with a little support',subject:'Science',format:'Supported worksheet',description:'Formula frames, calculation hints and larger type.',shape:'page'},
 {id:'handout',title:'When evidence challenges belief',subject:'Humanities',format:'Worksheet',description:'A cloze passage, word bank and careful-response table.',shape:'page'},
 {id:'support',title:'Thinking clearly, step by step',subject:'Humanities',format:'Supported worksheet',description:'First-letter hints and sentence starters.',shape:'page'},
 {id:'geo-slide',title:'A coast worth protecting',subject:'Geography',format:'Lesson slide',description:'A diagram-led, two-minute opening question.',shape:'slide'},
 {id:'slide',title:'What would change your mind?',subject:'Humanities',format:'Lesson slide',description:'A paired discussion starter about evidence.',shape:'slide'},
 {id:'geo-quiz',title:'Mangroves: quick retrieval',subject:'Geography',format:'Quiz',description:'Six short questions, with a separate teacher key.',shape:'page',key:'geo-answers'},
 {id:'quiz',title:'Thinking clearly: retrieval',subject:'Humanities',format:'Quiz',description:'Six questions about claims, reasoning and fair tests.',shape:'page',key:'thinking-answers'},
 {id:'geo-answers',title:'Mangroves: teacher key',subject:'Geography',format:'Answer key',description:'Suggested answers and diagram labels.',shape:'page'},
 {id:'sci-answers',title:'Accuracy & reliability: teacher key',subject:'Science',format:'Answer key',description:'Worked calculations and interpretation guidance.',shape:'page'},
 {id:'thinking-answers',title:'Thinking clearly: teacher key',subject:'Humanities',format:'Answer key',description:'Suggested responses and prompts for discussion.',shape:'page'},
 {id:'sci-booklet',title:'Working scientifically: excerpt',subject:'Science',format:'Booklet',description:'A contents page and a complete practical analysis sheet.',shape:'spread'},
 {id:'booklet',title:'Thinking clearly: booklet excerpt',subject:'Humanities',format:'Booklet',description:'Contents and student handout, ready to print together.',shape:'spread'},
 {id:'history-objective',title:'From an objective to a task',subject:'History',format:'Planning card',description:'A teaching objective with an unconfirmed curriculum reference.',shape:'card'}
];
export const CATALOG = [...MATH_CATALOG, ...RESOURCE_CATALOG, ...EXISTING_RESOURCES];
export const findResource = id => CATALOG.find(r => r.id === id);
export const resourceURL = id => `examples/${encodeURIComponent(id)}.html`;
export const dimensions = shape => ({slide:[640,360],spread:[1612,1123],card:[420,300]}[shape] || [794,1123]);
