// Small, fixed-scale diagrams for a real board. The three poses face the
// same target. Only shoes are mirrored. Barrel front always means tip end.
const head='<svg viewBox="0 0 320 152" aria-hidden="true" class="hs-guide">';
const label=(x,y,name)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="currentColor">'+name+'</text>';
const ticks=Array.from({length:30},(_,i)=>'M'+(15+10*i)+' 8v'+(i%5===0?8:4)).join('');
function shoes(test,position,left){
  const foot=(x,y,angle,flip=false)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${flip?-1:1} 1)">
    <path d="M-10-10Q-10-25-1-26Q9-25 10-11L8 19Q7 25 0 25Q-9 25-8 17Z" fill="#15383a" stroke="currentColor" stroke-width="2.1"/>
    <path d="M-6-14Q0-20 6-14M-4-8H5M-4-4H5M-4 0H5M-5 11Q0 5 5 11V17Q0 23-5 17Z" stroke="currentColor" stroke-width="1.45" fill="none"/></g>`;
  return head+`<rect x="5" y="5" width="310" height="15" rx="2" fill="#8e6735"/>
    <path d="M6 6h308M6 20h308${ticks}" stroke="#f8de9a" fill="none"/>
    <path d="M105 25v97m110 0V25" stroke="#d7dbcb" opacity=".23"/>`+
    test.options.map((name,i)=>{
      const x=55+i*105;
      return `<g class="${i===position?'hot':''}" transform="translate(${x} 0)">
        <g transform="scale(${left?-1:1} 1)">${foot(i?17:14,[37,49,52][i],[-87,-43,-4][i])}${foot(-19,[93,88,59][i],[-65,-25,-8][i],true)}</g>
        ${label(0,144,name)}</g>`;
    }).join('')+'</svg>';
}
function barrel(test,position,setup){
  const grip=test.key==='pinch',x=[105,160,215][position];
  const ribs=Array.from({length:34},(_,i)=>'<path d="M'+(78+5*i)+' 54v26" stroke="'+(i%5===0?'#091417':'#1e323e')+'" stroke-width="2" opacity=".88"/>').join('');
  const names=['Thumb','Index','Middle','Ring'];
  // The tip is on the left. Additional fingers sit towards the nose,
  // with the index nearest the stem, as on the foreground hand.
  // Keep the pinch in its marked band. At the front, pack the extra
  // contacts closer so even the ring finger still lands on the barrel.
  const front=setup?.[2]==='0',index=[118,171,221][setup?.[2]]??173;
  const spacing=front?17:26;
  const contact=(name,i)=>{
    const cx=[index-7,index,index-spacing,index-2*spacing][i],cy=i===0?88:45;
    const tx=[index-7,index+32,front?84:index-43,front?24:index-102][i],ty=i===0?141:20;
    const half=front&&i?7:12;
    return `<g class="hot"><path d="M${cx} ${cy}L${tx} ${i?26:121}" stroke="currentColor" stroke-width="1.7" fill="none"/>
      <rect x="${cx-half}" y="${cy-9}" width="${2*half}" height="18" rx="8" fill="currentColor" stroke="currentColor" stroke-width="1.7"/>
      ${label(tx,ty,name)}</g>`;
  };
  return head+`<defs><linearGradient id="hs-steel" x1="0" x2="0" y1="0" y2="1">
    <stop stop-color="#738591"/><stop offset=".23" stop-color="#fcfeff"/><stop offset=".45" stop-color="#adbfc9"/><stop offset=".82" stop-color="#405463"/><stop offset="1" stop-color="#9cafb7"/>
    </linearGradient></defs>
    <path d="M5 67L69 63V71Z" fill="url(#hs-steel)"/><path d="M241 58L310 63V71L241 76Z" fill="#16252b" stroke="#76928e"/>
    <path d="M56 64L76 54H247L259 61V73L247 80H76L56 70Z" fill="url(#hs-steel)" stroke="#c4d3dd" stroke-width="1.1"/>
    ${ribs}<path d="M261 60v14" stroke="#eab55d" stroke-width="4"/>
    ${grip?`<g class="hot"><rect x="${x-21}" y="48" width="42" height="38" rx="7" fill="#ffcf6040" stroke="currentColor" stroke-width="2.5"/>
     <path d="M${x-8} 32h16l-8 10zM${x-8} 102h16l-8-10z" fill="currentColor"/></g>
     <g fill="#bbcfc7" font-size="15"><text x="4" y="23">POINT</text><text x="314" y="23" text-anchor="end">STEM</text></g>
     ${test.options.map((name,i)=>'<g class="'+(i===position?'hot':'')+'">'+label(57+i*103,139,name)+'</g>').join('')}`:
     names.slice(0,position+2).map(contact).join('')}</svg>`;
}
export function setupDiagram(test,position,left,setup){
  return test.key==='stance'?shoes(test,position,left):barrel(test,position,setup);
}
