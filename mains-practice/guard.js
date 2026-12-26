/* Deters copying of RRR Shala answers. The student's own writing box stays usable. */
(()=>{const own=e=>e.target.closest&&e.target.closest('textarea,input,select');
const c=document.createElement('style');c.textContent='body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}textarea,input{-webkit-user-select:text;user-select:text}@media print{body>*{display:none!important}body::before{content:"www.rrrshala.com";font:700 28px sans-serif}}';document.head.append(c);
for(const t of['copy','cut','contextmenu','dragstart','selectstart'])document.addEventListener(t,e=>{if(!own(e))e.preventDefault()});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!own(e)&&'acspx'.includes(e.key.toLowerCase()))e.preventDefault()})})();
