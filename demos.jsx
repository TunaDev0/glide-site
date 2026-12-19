import {arrows,clamp,screenEvents} from './interaction.js'
import React, {useEffect, useRef, useState} from 'react'
import {createRoot} from 'react-dom/client'
import icon from './assets/icon.png'

// Play once on entry. Any user interaction takes priority over the demo.
function usePreview(initial, sequence) {
  const box = useRef(null)
  const [value,set] = useState(initial)
  const [manual,stop] = useState(false)
  useEffect(()=>{
    if(manual) return
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    const timers=[]
    const cancel=()=>timers.splice(0).forEach(clearTimeout)
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.intersectionRatio < .35 || motion.matches) return cancel()
      if(timers.length) return
      set(initial)
      sequence.forEach(([delay,state],i)=>timers.push(setTimeout(()=>{
        set(state)
        if(i===sequence.length-1) observer.disconnect()
      },delay)))
    },{threshold:.35})
    observer.observe(box.current)
    motion.addEventListener('change',cancel)
    return ()=>{
      cancel()
      observer.disconnect()
      motion.removeEventListener('change',cancel)
    }
  },[manual,sequence,initial])
  return [box,value,next=>{stop(true);set(next)},manual]
}

function Window({children,status='Preview'}){
  return <div className="preview">
    <div className="bar"><img src={icon} width="22" alt=""/>Glide <span>{status}</span></div>
    {children}
  </div>
}

const stages=[[1700,1],[3600,2]]
function Wizard(){
  const [ref,step,choose]=usePreview(0,stages)
  const [code,setCode]=useState('528 194')
  const [name,rename]=useState('MacBook Pro')
  const labels=['Name this computer','Confirm the same code','Arrange your screens']
  return <div ref={ref}>
    <Window status="Setup preview">
      <div className="progress" style={{width:(step+1)*100/3+'%'}}/>
      <div className="wizard-body" key={step}>
        <h3>{labels[step]}</h3>
        {step===0?<input aria-label="Computer name" maxLength={24} value={name}
          onFocus={()=>choose(0)} onChange={event=>rename(event.target.value)}/>:
          step===1?<button className="digits" aria-label="Generate another preview code" onClick={()=>{
            choose(1)
            const digits=String(Math.floor(100000+Math.random()*900000))
            setCode(digits.slice(0,3)+' '+digits.slice(3))
          }}>{code} ↻</button>:
          <Board mini/>}
        <small>{['Choose a name you’ll recognize on your desk.','Check both computers before pairing.',(name.trim()||'Mac')+' and Studio'][step]}</small>
      </div>
      <div className="actions">
        <div className="flex gap-1">{labels.map((label,i)=><button key={i} aria-label={label} aria-pressed={i===step} onClick={()=>choose(i)}>{i+1}</button>)}</div>
        <button onClick={()=>choose((step+1)%3)}>{step===2?'Replay':'Next →'}</button>
      </div>
    </Window>
  </div>
}

const origin=[[25,12],[24,53],[58,53]]
const miniOrigin=[[16,28],[56,28]]
const move=[[550,[[25,12],[24,53],[70,40]]],[1900,origin]]
const still=[]
function Board({mini=false}){
  const start=mini?miniOrigin:origin
  const [ref,points,update,manual]=usePreview(start,mini?still:move)
  const [active,select]=useState(points.length-1)
  const drag=useRef(null)
  const labels=mini?['1','2']:['PC · 2 displays','Mac','Studio']
  function place(i,x,y){
    const wide=!mini && i===0
    const next=[clamp(x,2,wide?53:71),clamp(y,3,mini?50:wide?71:66)]
    update(points.map((p,j)=>j===i?next:p))
    select(i)
  }
  function begin(event,i){
    if(!event.isPrimary || event.button!==0)return
    const target=event.currentTarget
    const rect=target.getBoundingClientRect()
    drag.current={x:event.clientX-rect.left,y:event.clientY-rect.top}
    target.setPointerCapture(event.pointerId)
    place(i,target.offsetLeft/target.parentElement.clientWidth*100,target.offsetTop/target.parentElement.clientHeight*100)
  }
  function moveTile(event,i){
    if(!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId))return
    const box=event.currentTarget.parentElement.getBoundingClientRect()
    place(i,100*(event.clientX-box.left-drag.current.x)/box.width,
      100*(event.clientY-box.top-drag.current.y)/box.height)
  }
  return <div ref={ref}>
    <div className={mini?"map compact":manual?"map":"map playing"} onClick={event=>{
      if(event.target!==event.currentTarget)return
      const tile=event.currentTarget.children[active]
      place(active,(event.nativeEvent.offsetX-tile.offsetWidth/2)*100/event.currentTarget.clientWidth,
        (event.nativeEvent.offsetY-tile.offsetHeight/2)*100/event.currentTarget.clientHeight)
    }}>
      {points.map(([x,y],i)=><button key={i} className={mini?'tile':['windows','mac','studio'][i]}
        aria-pressed={active===i} aria-label={'Move '+labels[i]+' with arrow keys or drag'}
        style={{left:x+'%',top:y+'%',zIndex:active===i?1:0}}
        onPointerDown={e=>begin(e,i)} onPointerMove={e=>moveTile(e,i)}
        onLostPointerCapture={()=>drag.current=null}
        onClick={()=>{select(i);update(points)}}
        onKeyDown={e=>arrows(e,(dx,dy)=>place(i,x+3*dx,y+3*dy))}>{labels[i]}</button>)}
    </div>
    <div className="actions"><span>Drag any computer or use arrow keys</span>
      <button onClick={()=>{update(start);select(start.length-1)}}>{mini?'Restore':'Reset'}</button>
    </div>
  </div>
}
function Layout(){
  return <Window status="Screen layout"><Board/></Window>
}

const handoff=[[900,1],[3100,0]]
function Control(){
  const [ref,active,select]=usePreview(0,handoff)
  const [point,setPoint]=useState(null)
  function place(x,y){
    const peer=x>=50
    select(peer?1:0)
    setPoint([peer?clamp(x,53,89):clamp(x,6,42),clamp(y,26,68)])
  }
  const machines=['MacBook Pro','Studio']
  return <div ref={ref}>
    <Window status="Control preview">
      <div className="peers">
        {machines.map((name,i)=><button key={name} aria-pressed={active===i} {...screenEvents(i,place)}>{name}</button>)}
        <svg aria-hidden="true" style={point?{left:point[0]+'%',top:point[1]+'%',transition:'none'}:{left:active?'73%':'23%',top:active?'52%':'44%'}} viewBox="0 0 48 56"><path fill="white" stroke="#07252b" strokeWidth="2" d="M4 3L44 33 25 35 15 52Z"/></svg>
      </div>
      <div className="actions"><span>{active?'Controlling Studio':'Local control'}</span><button onClick={()=>{setPoint(null);select(1-active)}}>{active?'Return to Mac':'Control Studio'}</button></div>
    </Window>
  </div>
}

for(const [target,Demo] of [['wizard',Wizard],['layout-demo',Layout],['comparison',Control]]){
  createRoot(document.querySelector('.'+target)).render(<Demo/>)
}
