/* Reads the ways in straight out of the live Duxford page's own script, so nothing is retyped. Used by build.py. */
const fs=require('fs'),t=fs.readFileSync(process.argv[2],'utf8');
const list=name=>{const a=t.indexOf('[',t.indexOf(name));let i=a,d=0,q=null;for(;i<t.length;i++){const c=t[i];if(q){if(c==='\\')i++;else if(c===q)q=null;continue}if(c==="'"||c==='"'||c==='`'){q=c;continue}if(c==='[')d++;if(c===']'&&--d===0)break}return t.slice(a,i+1)};
const SW_OFF=eval(list('SW_OFF=')),shuttleTable=()=>'SHUTTLE';
const out=eval(list('DX_SHUTTLE_OUT=')),back=eval(list('DX_SHUTTLE_BACK='));
console.log(JSON.stringify({topics:eval(list('var topics=')).filter(x=>x.id),out,back}));
