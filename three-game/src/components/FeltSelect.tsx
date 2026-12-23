import {useEffect,useId,useLayoutEffect,useRef,useState,type KeyboardEvent} from 'react';
import './felt-select.css';

type Choice<T> = {value:T; label:string; disabled?:boolean};
type Props<T> = {field:string; id?:string; label:string; value:T; choices:readonly Choice<T>[];
  onChange:(value:T)=>void; className?:string; disabled?:boolean};

// Keep the popup in its owning dialog tree. The top layer avoids both the
// dialog's scroll clipping and transformed/stacked lobby panels.
export default function FeltSelect<T extends string|number>({field,id,label,value,choices,onChange,className='',disabled}:Props<T>) {
  const uid=useId(), trigger=useRef<HTMLButtonElement>(null), popup=useRef<HTMLDivElement>(null);
  const [open,setOpen]=useState(false),[active,setActive]=useState(-1);
  const type=useRef({s:'',at:0});
  const selected=choices.findIndex(c=>c.value===value);
  const name=choices[selected]?.label??'';
  const index=(start:number,dir:number)=>{
    for(let i=start;i>=0&&i<choices.length;i+=dir)if(!choices[i].disabled)return i;
    return -1;
  };
  const first=index(0,1), last=index(choices.length-1,-1);
  const blocked=disabled||first<0;
  const optionId=(i:number)=>uid+'-option-'+i;
  function begin(at=selected) {
    if(blocked)return;
    trigger.current?.focus({preventScroll:true});type.current={s:'',at:0};setActive(at>=0&&!choices[at]?.disabled?at:first);setOpen(true);
  }
  function choose(at:number) {
    const choice=choices[at];
    if(!choice||choice.disabled)return;
    setOpen(false);
    trigger.current?.focus({preventScroll:true});
    if(choice.value!==value)onChange(choice.value);
  }
  function keys(e:KeyboardEvent<HTMLButtonElement>) {
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Tab'){if(open)setOpen(false);return;}
    if(e.key==='Escape'&&open){e.preventDefault();e.stopPropagation();setOpen(false);return;}
    const movement=['ArrowDown','ArrowUp','Home','End'].includes(e.key);
    if(movement){
      e.preventDefault();e.stopPropagation();
      const target=e.key==='Home'?first:e.key==='End'?last:index(active+(e.key==='ArrowDown'?1:-1),e.key==='ArrowDown'?1:-1);
      if(!open)begin(e.key==='Home'?first:e.key==='End'?last:selected);
      else if(target>=0)setActive(target);
    }else if(e.key==='Enter'||e.key===' '){
      e.preventDefault();e.stopPropagation();
      if(e.repeat)return;
      if(open)choose(active);else begin();
    }else if(e.key.length===1&&!e.nativeEvent.isComposing&&!blocked){
      e.preventDefault();e.stopPropagation();
      const now=performance.now(),old=type.current;
      const s=((now-old.at<650?old.s:'')+e.key).toLocaleLowerCase();
      type.current={s,at:now};
      const prefix=[...s].every(c=>c===s[0])?s[0]:s;
      const origin=open?active:selected;
      for(let off=prefix.length===1?1:0;off<=choices.length;off++){
        const i=(origin+off+Math.max(1,choices.length))%choices.length,c=choices[i];
        if(!c?.disabled&&c?.label.trim().toLocaleLowerCase().startsWith(prefix)){
          if(open)setActive(i);
          else {setActive(i);setOpen(true);}
          break;
        }
      }
    }
  }
  useLayoutEffect(()=>{
    if(!open)return;
    const box=popup.current,button=trigger.current;
    if(!box||!button)return;
    const position=()=>{
      const r=button.getBoundingClientRect(),v=window.visualViewport,margin=8,gap=5;
      const left=(v?.offsetLeft??0)+margin, top=(v?.offsetTop??0)+margin;
      const right=(v?.offsetLeft??0)+(v?.width??innerWidth)-margin, bottom=(v?.offsetTop??0)+(v?.height??innerHeight)-margin;
      const width=Math.min(Math.max(166,r.width),Math.max(0,right-left));
      box.style.width=width+'px';
      const below=bottom-r.bottom-gap, above=r.top-top-gap, wanted=Math.min(box.scrollHeight+4,304);
      const up=below<wanted&&above>below;
      const height=Math.max(0,Math.min(304,up?above:below));
      box.style.maxHeight=height+'px';
      box.style.left=Math.max(left,Math.min(r.left,right-width))+'px';
      const y=up?r.top-gap-box.offsetHeight:r.bottom+gap;
      box.style.top=Math.max(top,Math.min(y,bottom-box.offsetHeight))+'px';
    };
    box.showPopover?.();position();
    const dismiss=(e:PointerEvent)=>{
      const path=e.composedPath();
      if(!path.includes(box)&&!path.includes(button))setOpen(false);
    };
    const reflow=()=>position();
    // Scrolling choices changes neither the field anchor nor the popup size.
    const reflowOnOuterScroll=(event:Event)=>{if(event.target!==box)position();};
    document.addEventListener('pointerdown',dismiss,true);
    window.addEventListener('resize',reflow);
    window.addEventListener('scroll',reflowOnOuterScroll,true);
    window.visualViewport?.addEventListener('resize',reflow);
    window.visualViewport?.addEventListener('scroll',reflow);
    return ()=>{
      box.hidePopover?.();document.removeEventListener('pointerdown',dismiss,true);
      window.removeEventListener('resize',reflow);window.removeEventListener('scroll',reflowOnOuterScroll,true);
      window.visualViewport?.removeEventListener('resize',reflow);window.visualViewport?.removeEventListener('scroll',reflow);
    };
  },[open,choices.length]);
  useLayoutEffect(()=>{
    if(!open||active<0)return;
    const p=popup.current,e=p?.children[active] as HTMLElement|undefined;
    if(!p||!e)return;
    const a=e.offsetTop,b=a+e.offsetHeight;
    if(a<p.scrollTop)p.scrollTop=a;
    else if(b>p.scrollTop+p.clientHeight)p.scrollTop=b-p.clientHeight;
  },[open,active]);
  useEffect(()=>{if(blocked)setOpen(false);},[blocked]);
  // Older browsers retain the native screenreader/platform picker rather than
  // moving an interactive fallback behind a modal's focus/inert boundary.
  if(typeof HTMLElement!=='undefined'&&typeof HTMLElement.prototype.showPopover!=='function'){
    return <select id={id} className={'felt-native '+className} data-felt-select={field}
      aria-label={label} disabled={blocked} value={String(value)} onChange={e=>{
        const c=choices.find(opt=>String(opt.value)===e.currentTarget.value);if(c&&!c.disabled)onChange(c.value);
      }}>{choices.map(c=><option key={c.value} value={c.value} disabled={c.disabled}>{c.label}</option>)}</select>;
  }
  return <>
    <button type="button" id={id} ref={trigger} className={'felt-select '+className}
      data-felt-select={field} data-value={value} role="combobox" disabled={blocked} title={name}
      aria-label={label} aria-describedby={uid+'-value'} aria-haspopup="listbox" aria-expanded={open} aria-controls={open?uid:undefined}
      aria-activedescendant={open&&active>=0?optionId(active):undefined}
      onClick={()=>open?setOpen(false):begin()} onKeyDown={keys}>
      <span className="felt-select-value" id={uid+'-value'}>{name}</span><span className="felt-select-caret" aria-hidden="true"/>
    </button>
    {open&&<div ref={popup} id={uid} role="listbox" popover="manual" className="felt-select-popup"
      data-felt-popup="" aria-label={label}>
      {choices.map((c,i)=><div key={c.value} role="option" id={optionId(i)}
        aria-selected={i===selected} aria-disabled={c.disabled||undefined} data-active={i===active}
        onMouseDown={e=>e.preventDefault()} onClick={e=>{e.preventDefault();choose(i);}}>
        <span>{c.label}</span><span className="felt-select-tick" aria-hidden="true">{i===selected?'✓':''}</span>
      </div>)}
    </div>}
  </>;
}

