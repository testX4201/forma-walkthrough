import katex from '../assets/vendor/katex/katex.mjs';
export function math(tex, display = false) {
 return katex.renderToString(tex,{displayMode:display,throwOnError:true,output:'htmlAndMathml',strict:'error',trust:false});
}
