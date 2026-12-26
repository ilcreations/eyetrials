// Settings and best scores, kept in this browser. Works without storage too, just without memory.
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('dtw.'+k))??d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem('dtw.'+k,JSON.stringify(v))}catch{}};
export const settings={control:'head',move:'normal',music:true,effects:true,haptics:true,...read('settings',{})};
export const saveSettings=()=>write('settings',settings);
const today=()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
export const best={classic:read('classic',null),endless:read('endless',null),get daily(){const d=read('daily',null);return d?.date===today()?d.hits:null}};
// Saves a result. Returns true if it beats an earlier one.
export function record(mode,hits,dodged){
 if(mode==='endless'){if(dodged<=(best.endless??0))return false;best.endless=dodged;write('endless',dodged);return true}
 const old=best[mode];if(old!==null&&hits>=old)return false;
 if(mode==='daily')write('daily',{date:today(),hits});else{best.classic=hits;write('classic',hits)}
 return old!==null}
