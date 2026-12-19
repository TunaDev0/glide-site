export const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))

export function arrows(event,move){
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key]
  if(!delta)return
  event.preventDefault()
  move(...delta)
}

// Use local offsets so pointer coordinates follow the tilted screen plane.
export function screenEvents(index,place){
  function track(event){
    const button=event.currentTarget
    const area=button.parentElement
    const x=(button.offsetLeft+event.nativeEvent.offsetX)*100/area.clientWidth
    const y=(button.offsetTop+event.nativeEvent.offsetY)*100/area.clientHeight
    place(x,y)
  }
  return {
    onPointerDown(event){
      if(!event.isPrimary || event.button!==0)return
      event.currentTarget.setPointerCapture(event.pointerId)
      track(event)
    },
    onPointerMove(event){
      if(event.currentTarget.hasPointerCapture(event.pointerId))track(event)
    },
    onClick(event){
      if(event.detail===0)place(index?74:25,52)
    },
    onKeyDown(event){
      const area=event.currentTarget.parentElement
      const pointer=area.querySelector('svg')
      arrows(event,(dx,dy)=>place(parseFloat(getComputedStyle(pointer).left)*100/area.clientWidth+dx*4,
        parseFloat(getComputedStyle(pointer).top)*100/area.clientHeight+dy*5))
    }
  }
}
