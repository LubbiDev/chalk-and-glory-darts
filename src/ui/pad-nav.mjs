// Controller navigation only. Polling, input ownership and repeat live at
// the caller. Menu actions go through the same controls as a keyboard user.
// A few lesson dialogs contain a playing surface alongside the buttons.
// Only its active native modal can claim the sticks. Closing a dialog
// releases its input binding with it.
const boards=new WeakMap();
export function bindPadBoard(dialog,handle){boards.set(dialog,handle);}
export const padBoardFor=dialog=>boards.get(dialog);

const control='button,summary,select,input:is([type=checkbox],[type=radio],[type=range]),[role=button][tabindex]';
const layers=[
  '#board-retry','#daily-result-backdrop.open','#chalker-modal-backdrop.open',
  '#pub-mode-backdrop.open','#drawer-backdrop.open','#trev-theater.open',
  '#briefing-backdrop.open','#levelup-banner.show','#welcome-banner.show',
  '#visit-card:not([hidden])','#numpad-panel.visible','body.in-orders #orders','body.in-lobby #foyer',
  'body[data-drill=spectator] #watch-desk'
];
const closeButton={
  'daily-result-backdrop':'#daily-result-close','chalker-modal-backdrop':'#chalker-modal-close',
  'pub-mode-backdrop':'#pub-mode-close','drawer-backdrop':'#drawer-close',
  'briefing-backdrop':'#briefing-x','levelup-banner':'#levelup-close','welcome-banner':'#welcome-close',
  'visit-card':'header button',orders:'[data-room=exit]','watch-desk':'[data-watch=leave]'
};
const safe='[data-pause=stay],[data-leg=stay],[data-safe=cancel]';
const preferred='#home-start,#last-leg,#drawer-close,#briefing-start,#theater-go,[data-k="5"],[data-room="5"],[data-start="5"],[data-rockey="5"],[data-ac="5"],[autofocus]';

function foreground(){
  // Native top-layer order is independent of source order. A modal's
  // backdrop also hit-tests to that dialog, even for a small centre panel.
  const modal='dialog[open]';
  const open=document.querySelector(modal);
  if(open)return document.elementFromPoint(window.innerWidth/2,window.innerHeight/2)?.closest(modal)
    ||document.activeElement?.closest(modal)||open;
  for(const selector of layers){
    const el=document.querySelector(selector);
    if(el?.getClientRects().length&&getComputedStyle(el).visibility==='visible')return el;
  }
  return null;
}
function geometry(el){
  if(el.matches(':disabled')||el.closest('[hidden],[inert],[aria-hidden=true],[aria-disabled=true]'))return;
  const box=el.getBoundingClientRect();
  if(!box.width||!box.height)return;
  // The compact game picker is a native select stretched over a visible
  // label. Keep hit-testing the real control and test the label’s paint.
  const visible=el.matches('select[data-pad-pick]')?el.labels[0]:el;
  const style=getComputedStyle(visible);
  if(style.visibility!=='visible'||style.pointerEvents==='none'||style.opacity==='0')return;
  if(visible.checkVisibility&&!visible.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))return;
  return {el,x:box.left+box.width/2,y:box.top+box.height/2,w:box.width,h:box.height};
}
function exposed(point){
  if(!point)return false;
  const {x,y,el}=point;
  return x>=0&&y>=0&&x<window.innerWidth&&y<window.innerHeight&&document.elementFromPoint(x,y)?.closest(control)===el;
}
// A long settings sheet can have the next row just outside its scrollport.
// Reveal that row before giving it focus. Never uncover a covered button by
// scrolling another layer or activate a control on the strength of old bounds.
function reveal(point,root){
  const course=point.el.closest('.fc');
  if(course){
    // In portrait the lesson actions stick over the last lines of the
    // calculation. Moving onto that row must also reveal the last step.
    const sheet=course.parentElement,foot=course.querySelector('.fc-foot');
    if(foot?.contains(point.el)||point.el.closest('.fc-bar')){
      sheet.scrollTop=foot?.contains(point.el)?sheet.scrollHeight:0;
      return exposed(geometry(point.el));
    }
    const y=sheet.getBoundingClientRect();
    if(point.y-point.h/2<y.top||point.y+point.h/2>(foot?.getBoundingClientRect().top??y.bottom)){
      point.el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
      return exposed(geometry(point.el));
    }
  }
  // The library header sticks over the list. Keep the whole game card
  // readable, including when travelling back up through a tall shelf.
  if(point.el.matches('.db-choice,.db-filters button')){
    const top=root.querySelector('.hp-face>header').getBoundingClientRect().bottom;
    if(point.y-point.h/2<top||point.y+point.h/2>root.getBoundingClientRect().bottom-root.clientTop){
      point.el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
      return exposed(geometry(point.el));
    }
  }
  if(exposed(point))return true;
  for(let p=point.el.parentElement;p&&root.contains(p);p=p.parentElement){
    const box=p.getBoundingClientRect(),style=getComputedStyle(p);
    const x=(point.x<box.left||point.x>=box.right)&&/auto|scroll/.test(style.overflowX);
    const y=(point.y<box.top||point.y>=box.bottom)&&/auto|scroll/.test(style.overflowY);
    if(x||y){
      point.el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
      return exposed(geometry(point.el));
    }
  }
  return false;
}
function ordered(points,from,key){
  const sideways=key==='left'||key==='right',sign=key==='up'||key==='left'?-1:1;
  const axis=sideways?'x':'y',cross=sideways?'y':'x',size=sideways?'h':'w';
  const costs=[];
  for(const p of points){
    if(p===from)continue;
    const ahead=(p[axis]-from[axis])*sign,off=Math.abs(p[cross]-from[cross]);
    const gap=Math.max(0,off-(p[size]+from[size])/2);
    // Follow the current row/column first. On a numeric keypad this
    // wraps 9 to 7 instead of landing on a distant action above it.
    const aligned=off<(p[size]+from[size])/2-1;
    const group=aligned?(ahead>1?0:sideways?1:2):(ahead>1?1:3);
    costs.push({p,group,cost:ahead+off*.75+gap*2});
  }
  return costs.sort((a,b)=>a.group-b.group||a.cost-b.cost).map(row=>row.p);
}
function adjust(el,step){
  if(el.matches('select')){
    const options=[...el.options].filter(o=>!o.matches(':disabled')&&!o.closest('[hidden]'));
    const at=options.indexOf(el.selectedOptions[0]);
    const next=options[at+step];
    if(!next)return false;
    el.selectedIndex=next.index;
  }else if(el.matches('input[type=range]')){
    const before=el.value;
    if(el.step==='any'||el.matches('[data-scrub],.kc-seek')){
      // A millisecond per press makes a film effectively unseekable.
      const min=Number(el.min||0),max=Number(el.max||100);
      el.valueAsNumber+=step*(max-min)/100;
    }else if(step<0)el.stepDown();else el.stepUp();
    if(el.value===before)return false;
  }else return false;
  el.dispatchEvent(new Event('input',{bubbles:true}));
  if(el.isConnected&&exposed(geometry(el)))el.dispatchEvent(new Event('change',{bubbles:true}));
  return true;
}
function back(root){
  // The practice phone has several pages inside the same native dialog.
  const previous=root.querySelector('.hp-face header [data-home][aria-label="Back"],.fc .fc-bar button');
  if(previous){
    const point=geometry(previous);
    if(point&&reveal(point,root))previous.click();
    return;
  }
  const selector=closeButton[root.id]||safe+',[data-rocback],[data-start=back],[data-ac=pick][aria-pressed=true],[data-ac=result],[data-tmact=prev]:enabled';
  const target=root.querySelector(selector);
  if(target){
    if(exposed(geometry(target)))target.click();
    return;
  }
  if(root.matches('dialog[open]')){
    // Native cancel listeners handle stacked pages and in-dialog editing.
    if(root.getAttribute('closedby')==='none')return;
    if(root.requestClose)root.requestClose();
    else if(root.dispatchEvent(new Event('cancel',{cancelable:true}))&&root.open)root.close();
  }else if(root.matches('#numpad-panel,#trev-theater')){
    root.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true,cancelable:true}));
  }
}

export function createPadNav(){
  let marked=null,owner=null;
  function clear(){
    marked?.classList.remove('pad-focus');
    marked=owner=null;
  }
  function focus(point,root){
    clear();
    point.el.focus({preventScroll:true});
    if(document.activeElement!==point.el||!root.contains(point.el)||!exposed(geometry(point.el)))return;
    owner=root;marked=point.el;marked.classList.add('pad-focus');
  }
  // A game sheet can contain a long run of text, rules or scorecard rows
  // between controls. Keep moving through the fields as usual, but page
  // across those gaps before wrapping or landing on the sticky Play button.
  function readSheet(points,current,root,down){
    const top=root.scrollTop,end=root.scrollHeight-root.clientHeight;
    if(down?top>=end-1:top<1)return false;
    const foot=root.querySelector('.db-foot');
    const flow=points.filter(p=>!foot?.contains(p.el));
    const next=current&&ordered(flow,current,down?'down':'up')
      .find(p=>(down?p.y-current.y:current.y-p.y)>1);
    if(next&&exposed(next))return false;
    const page=root.clientHeight-(foot?.offsetHeight||0);
    const hidden=flow.filter(p=>!exposed(p));
    root.scrollBy({top:(down?1:-1)*Math.floor(page*.65),behavior:'instant'});
    const shown=hidden.filter(p=>exposed(geometry(p.el)));
    const target=shown.includes(next)?next:down?shown[0]:shown.at(-1);
    if(target)focus(target,root);
    else if(down&&root.scrollTop>=end-1&&foot)focus({el:foot.querySelector('button')},root);
    else{clear();root.focus({preventScroll:true});}
    return true;
  }
  function act(action){
    if(!['up','down','left','right','accept','back'].includes(action))return false;
    const root=foreground();
    if(!root){clear();return false;}
    if(owner!==root||document.activeElement!==marked||!root.contains(marked))clear();
    if(action==='back'){
      clear();
      if(!root.closest('[hidden],[inert]')&&getComputedStyle(root).visibility==='visible')back(root);
      return true;
    }
    // A long guide may have no controls between the title and footer.
    // Page with overlap so the player can read it all under a sticky header.
    const desk=root.id==='input-desk',down=action==='down';
    if((down||action==='up')&&(desk||root.matches('.practice-phone')&&root.querySelector('.hp-route'))){
      const top=root.scrollTop;
      const beforeTabs=desk&&down&&!top&&document.activeElement.matches('[data-desk=close]');
      if(!beforeTabs&&root.scrollHeight>root.clientHeight+1&&(down||top)){
        clear();
        root.scrollBy({top:(down?1:-1)*Math.floor(root.clientHeight*.65),behavior:'instant'});
        const target=root.querySelector(down?'[data-desk=warm],.hp-go':'[data-method][aria-pressed=true],.hp-face header [aria-label="Back"]');
        const point=target&&geometry(target);
        if(exposed(point))focus(point,root);
        return true;
      }
    }
    const points=[...root.querySelectorAll(control)].map(geometry).filter(Boolean);
    const current=points.find(p=>p.el===document.activeElement&&exposed(p));
    if(!current)clear();
    if((down||action==='up')&&root.matches('.practice-phone')&&
       root.querySelector('.db-rules,.db-stripe,.db-golf,.db-marks')&&readSheet(points,current,root,down))return true;
    const sequence=root.hasAttribute('data-pad-sequence')||!!root.querySelector('[data-pad-sequence]');
    const pick=current?.el.matches('select[data-pad-pick]');
    if(pick&&(action==='left'||action==='right'||action==='accept'&&marked)){
      // Browsing a destination must not open it on the first D-pad step.
      const key=action==='accept'?'Enter':action==='left'?'ArrowLeft':'ArrowRight';
      current.el.dispatchEvent(new KeyboardEvent('keydown',{key,code:key,bubbles:true,cancelable:true}));
      if(!marked&&current.el===document.activeElement&&foreground()===root)focus(current,root);
    }else if(action==='accept'&&marked){
      if(!marked.matches('select,input[type=range]')){
        const pressed=marked;
        pressed.click();
        // Touch controls blur after each tap. Keep the same key for
        // repeated digits, or the equivalent switch after a phone redraw.
        if(pressed.matches('.np-key[data-k],.practice-phone button[data-home]')&&
           document.activeElement===document.body&&foreground()===root&&
           root.contains(pressed)&&exposed(geometry(pressed)))focus({el:pressed},root);
        else if(pressed.matches('[data-home][aria-pressed]')&&foreground()===root){
          const next=root.querySelector('[data-home="'+pressed.dataset.home+'"][aria-pressed]');
          const point=next&&geometry(next);
          if(point&&reveal(point,root))focus(point,root);
        }
      }
    }else if(action==='accept'||!current){
      // Never blindly accept the first control on a freshly opened surface.
      const entry=sequence&&points.find(p=>p.el.matches(
        '.fc-main .rb-go,.fc-picks button[aria-pressed=true],.fc-options button,.fc-rounds button,.fc-keys button')&&exposed(p));
      const seed=points.find(p=>p.el.matches(safe)&&exposed(p))||current||entry||
        points.find(p=>p.el.matches(preferred)&&exposed(p))||points.find(exposed);
      if(seed)focus(seed,root);
    }else{
      // Left and right edit settings. Up and down leave them.
      const sideways=action==='left'||action==='right';
      if(sideways&&adjust(current.el,action==='left'?-1:1)){
        if(current.el===document.activeElement&&foreground()===root)focus(current,root);
      }else{
        // A split lesson can have a short row of routes with no control
        // above or beside it. Continue across row ends like Tab so none
        // get stranded. Up and down retain the usual spatial shortcuts.
        let candidates;
        // Side by side on the card, both selectors already use left and
        // right to change values. Down must reach Target without editing.
        if(sequence&&(sideways||current.el.matches('[data-card-choice]'))){
          const i=points.indexOf(current);
          candidates=points.slice(i+1).concat(points.slice(0,i));
          if(action==='left'||action==='up')candidates.reverse();
        }else candidates=ordered(points,current,action);
        const next=candidates.find(p=>reveal(p,root));
        focus(next||current,root);
      }
    }
    // A lesson can redraw on a click or a selector change. Keep the ring
    // on its explicit next choice, never an unrelated newly opened dialog.
    const next=document.activeElement;
    if(sequence&&current&&next!==current.el&&next!==marked&&root.contains(next)&&
      next.matches('button[data-fc],button[data-kev],button[data-film],button[data-card],select[data-card-choice]')&&foreground()===root){
      const point=geometry(next);
      if(point&&reveal(point,root))focus(point,root);
    }
    if(marked&&(document.activeElement!==marked||foreground()!==owner||!marked.isConnected))clear();
    return true;
  }
  return {act,clear,foreground};
}
