import { useEffect,useRef } from 'react'

import { mistTexture, steamTrail } from './ambient'

export function Weather({className}:{className:string}) {
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const canvas=ref.current!,c=canvas.getContext('2d')
    if(!c) return
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    const light=(navigator.hardwareConcurrency||8)<=4 || matchMedia('(pointer:coarse)').matches
    const texture=Array.from({length:4},mistTexture)
    const trail=steamTrail(canvas,texture,light)
    const hero=canvas.closest('section')!
    function onMove(event:PointerEvent){
      if(!visible||reduced.matches||document.hidden)return
      if((event.target as Element).closest('a,button'))return
      trail.move(event)
    }
    hero.addEventListener('pointermove',onMove,{passive:true})
    hero.addEventListener('pointerdown',onMove,{passive:true})
    const snow=Array.from({length:light?45:132},()=>[Math.random(),Math.random(),Math.random(),Math.random()])
    let frame=0, previous=0, visible=false, w=0,h=0
    const size=new ResizeObserver(()=>{
      w=canvas.width=Math.floor(canvas.clientWidth*(light?1:Math.min(1.3,devicePixelRatio)))
      h=canvas.height=Math.floor(canvas.clientHeight*(light?1:Math.min(1.3,devicePixelRatio)))
    })
    size.observe(canvas)
    function draw(ms:number){
      frame=requestAnimationFrame(draw)
      if(ms-previous < (light?39:29)||!w||!h||!c)return
      previous=ms
      const t=ms/1000
      c.clearRect(0,0,w,h)
      c.fillStyle='#f8fcff'
      const portrait=w<=h*1.04
      const scale=portrait?Math.max(h,w*1.777):Math.max(w,h*1.777)
      const unit=scale/1570
      for(const [a,b,d,f] of snow){
        const x=(w*a+Math.sin(t*.55+a*35)*22*unit+(8+f*10)*unit*t)%w
        const y=((b*h+t*(16+32*d)*unit)%(h+8))-4
        c.globalAlpha=(.18+f*.5)*(.75+.25*Math.cos(a*31+t))
        c.beginPath()
        c.arc(x,y,Math.max(.55,unit*(.4+d*d*1.6)),0,Math.PI*2)
        c.fill()
      }
      const sw=portrait?scale/1.777:scale,sh=portrait?scale:scale/1.777
      for(const chimney of [false,true]){
        const px=portrait ? (chimney ? .831 : .66) : (chimney ? .812 : .723)
        const py=portrait ? (chimney ? .47 : .70) : (chimney ? .331 : .67)
        const bx=w*.5+sw*(px-.5),by=h*.5+sh*(py-.5)
        for(let i=0;i<13;i++){
          const p=(i/13+t*(chimney ? .19 : .15))%1
          const curl=Math.sin(t*1.1-p*6+i*.4)*22*p+Math.cos(i+p*9)*12*p
          const x=bx+unit*((chimney?82*p:Math.cos(i*14)*63+27*p)+curl)
          const y=by-unit*((chimney?146:173)*p)
          const width=unit*(chimney?38+112*p:95+140*p)
          c.globalAlpha=Math.sin(p*Math.PI)*(chimney ? .175-p*.09 : .26-p*.14)
          c.drawImage(texture[i%texture.length],x-width/2,y-width/2,width,width)
        }
      }
      c.globalAlpha=1
      trail.draw(c,ms)
    }
    function sync(){
      cancelAnimationFrame(frame)
      if(visible&&!document.hidden&&!reduced.matches) frame=requestAnimationFrame(draw)
      else {trail.clear();c?.clearRect(0,0,w,h)}
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
    observer.observe(canvas)
    document.addEventListener('visibilitychange',sync)
    reduced.addEventListener('change',sync)
    return ()=>{
      hero.removeEventListener("pointermove",onMove)
      hero.removeEventListener("pointerdown",onMove)
      observer.disconnect()
      size.disconnect()
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange',sync)
      reduced.removeEventListener('change',sync)
    }
  },[])
  return <canvas aria-hidden="true" ref={ref} className={className}/>
}
