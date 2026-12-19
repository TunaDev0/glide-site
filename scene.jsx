import './demos.jsx'
import {clamp,screenEvents} from './interaction.js'
import React, {useLayoutEffect} from 'react'
import {createRoot} from 'react-dom/client'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Render a continuous ribbon across two separate desktops, once per mount.
function wallpaper(canvas) {
  const ctx=canvas.getContext('2d')
  ctx.scale(2,2)
  ctx.globalCompositeOperation='lighter'
  for(let i=0;i<380;i++){
    const t=i/380
    ctx.beginPath()
    ctx.moveTo(-50, 106+t*185)
    ctx.bezierCurveTo(235,440-t*60, 350,25+t*320, 635,170+t*53)
    ctx.bezierCurveTo(950,370-t*280, 980,-60+t*540, 1260,100+t*180)
    ctx.strokeStyle='hsla('+(166+74*t)+',95%,57%,'+(.055+.33*Math.pow(1-t,14))+')'
    ctx.lineWidth=i%8===0?1.4:.6
    ctx.stroke()
  }
}
function Stage(){
  const animation=React.useRef(null)
  const [paused,pause]=React.useState(false)
  const [point,setPoint]=React.useState(null)
  function place(x,y){
    animation.current?.pause()
    pause(true)
    const inset=innerWidth<=600?17:4
    setPoint([clamp(x,inset,96-inset),clamp(y,7,78)])
  }
  function toggle(){
    if(paused){
      setPoint(null)
      animation.current?.restart()
    }else animation.current?.pause()
    pause(!paused)
  }
  useLayoutEffect(()=>{
    document.querySelectorAll('.glass canvas').forEach(wallpaper)
    const sky=document.querySelector('.sky')
    const stars=sky.getContext('2d')
    for(let i=0;i<650;i++){
      const radius=Math.random()**3*1.6+.3
      stars.fillStyle='rgba(180,240,255,'+Math.random()*.7+')'
      stars.beginPath()
      stars.arc(Math.random()*2400,Math.random()*1100,radius,0,Math.PI*2)
      stars.fill()
    }
    const media=gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)',()=>{
      gsap.from('.desk',{y:45,opacity:0,duration:1.1,ease:'power3.out'})
      gsap.from('h1 span',{y:18,opacity:.35,duration:.85})
      // Container Scroll Animation, adapted from Manu Arora on 21st.dev.
      gsap.fromTo('.screens',{rotationX:20,scale:1.05},{rotationX:0,scale:1,y:()=>-Math.min(100,innerWidth*.06),ease:'none',
        scrollTrigger:{trigger:'#stage',start:'top 60%',end:'center 35%',scrub:.5,invalidateOnRefresh:true}})
      gsap.to('.sky',{y:-80,ease:'none',scrollTrigger:{trigger:'.opening',start:'top top',end:'bottom top',scrub:true}})
      const travel=gsap.timeline({repeat:-1,repeatDelay:.6,defaults:{ease:'power2.inOut'}})
        .to('.cursor',{left:'47%',top:'41%',duration:1.45})
        .to('.cursor',{left:'54%',duration:.38,ease:'none'})
        .to('.cursor',{left:'76%',top:'55%',duration:1.25})
        .to('.cursor',{left:'27%',top:'52%',duration:2,delay:.9})
      ScrollTrigger.create({trigger:'#stage',onToggle:self=>travel.paused(!self.isActive || document.querySelector('.motion').ariaPressed==='true')})
      animation.current=travel
      gsap.utils.toArray('.section h2, .section figure, .steps li').forEach(el=>{
        gsap.from(el,{y:22,duration:.65,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 95%',once:true}})
      })
      return ()=>{animation.current=null}
    })
    return ()=>media.revert()
  },[])
  return <><canvas className="sky" width="2400" height="1100" aria-hidden="true"/><div className="desk">
    <div className="screens flex justify-between">
      {['MacBook Pro','Studio'].map((name,i)=><button key={name} className="display" {...screenEvents(i,place)} aria-label={"Move pointer on "+name+" with arrow keys or drag"}>
        <span className="glass"><canvas width="2400" height="680"/><span>{name}</span></span>
      </button>)}
      <svg aria-hidden="true" className="cursor" style={point?{left:point[0]+'%',top:point[1]+'%'}:undefined} viewBox="0 0 48 56"><path fill="white" stroke="#07252b" strokeWidth="2" strokeLinejoin="round" d="M4 3L44 33 25 35 15 52Z"/></svg>
    </div>
    <div className="caption flex items-center justify-center gap-4">
      <p>Click a screen or drag the pointer across the edge.</p>
      <button className="motion" onClick={toggle} aria-pressed={paused} aria-label="Pause pointer animation"></button>
    </div>
  </div></>
}
createRoot(document.querySelector('#stage')).render(<Stage/>)
