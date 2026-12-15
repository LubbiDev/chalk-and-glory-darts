// The board photographs are crops of the live WebGL scene. The order
// below follows boards.webp, four columns by three rows.
export const rooms={
  pub:['East End pub','Bent enamel numbers. A warm lamp picks out the worn patch under the 20.'],
  local:['Sunday local','Daylight on a timber cabinet. Round wires frame a lightly used board.'],
  club:['Social club','A white light ring clips onto the board in front of red curtains.'],
  county:['County fixture','Two shielded lamps light a fresh board with pressed steel numbers.'],
  pavilion:['The pavilion','Leaf stamps in the green surround and a fresh set of thin wires.'],
  forum:['The forum','A blue surround with diamond stamps under the stage lights.'],
  palace:['The World Final','Fine steel, bright white light and gold stars on deep red flock.'],
  ballroom:['The ballroom','A blue surround with gold fans framing a bright competition board.'],
  marquee:['Summer marquee','A crown on orange cloth. Practise here on the standard rings.'],
  tower:['The tower','Lightning bolts and a purple surround for the short games.'],
  arena:['League arena','Silver chevrons on violet. The stage lights stay off the scoring beds.'],
  show:['Showtime','A berry red surround and gold starbursts on the shoulders.']
};
const list=Object.keys(rooms);
export function boardCard(ground,browse,lab){
  const i=Math.max(0,list.indexOf(ground));
  const [name,note]=rooms[list[i]];
  const current=lab===list[i];
  const navigation=browse?`
      <div class="board-change">
        <button type="button" data-card="prev" aria-label="Previous board">‹</button>
        <select data-grounds aria-label="Board preview">${list.map((id,index)=>
          `<option value="${id}"${i===index?' selected':''}>${rooms[id][0]}</option>`).join('')}</select>
        <button type="button" data-card="next" aria-label="Next board">›</button>
      </div>`:`<b>${name}</b>`;
  return `<section class="board-guide" data-view="${list[i]}" aria-label="Board preview">
    ${navigation}
    <div class="board-postcard">
      <div role="img" aria-label="${name} dartboard" style="--bx:${(i%4)*100/3}%;--by:${Math.floor(i/4)*50}%"></div>
      <div><small>${browse?'Preview '+(i+1)+' / '+list.length:'Selected venue'}</small>
        <p aria-live="polite">${note}</p>
        <button type="button" data-card="play" ${current?'disabled':''}>${!lab?'Try in Throw Lab ›':current?'Playing here':'Use this board'}</button>
      </div>
    </div>
  </section>`;
}
export function cycleBoard(target,lab){
  const card=target.closest('.board-guide');
  const i=list.indexOf(card.dataset.view);
  const key=target.dataset.card;
  const id=key?list[(i+(key==='prev'?list.length-1:1))%list.length]:target.value;
  const parent=card.parentElement;
  card.outerHTML=boardCard(id,true,lab);
  parent.querySelector(key?'[data-card="'+key+'"]':'[data-grounds]').focus({preventScroll:true});
  return id;
}
