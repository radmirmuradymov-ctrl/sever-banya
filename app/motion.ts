import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

export function setupMotion(){
  gsap.registerPlugin(ScrollTrigger)
  const media=gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)',()=>{
    const desktop=matchMedia('(pointer:fine) and (min-width: 900px)').matches
    const lenis=desktop?new Lenis({lerp:.112,smoothWheel:true,autoRaf:false,prevent:node=>!!node.closest('dialog')}):null
    function frame(t:number){lenis?.raf(t*1000)}
    if(lenis){
      lenis.on('scroll',ScrollTrigger.update)
      gsap.ticker.add(frame)
    }
    function jump(event:MouseEvent){
      const link=(event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
      if(!link||event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey) return
      const dest=document.getElementById(link.hash.substring(1))
      if(!dest)return
      event.preventDefault()
      const hash=link.hash
      requestAnimationFrame(()=>{
        if(location.hash!==hash) history.pushState(null,'',hash)
        const offset=-(parseFloat(getComputedStyle(dest).scrollMarginTop)||0)
        if(lenis)lenis.scrollTo(dest,{offset,duration:1.25,easing:(v)=>1-(1-v)**4})
        else dest.scrollIntoView({behavior:'smooth'})
      })
    }
    document.addEventListener('click',jump)
    const hero={trigger:'#top',start:'top top',end:'bottom top',scrub:true}
    gsap.to('[data-camera]',{scale:desktop?1.14:1.065,yPercent:desktop?14:7,ease:'none',scrollTrigger:hero})
    gsap.to('[data-title]',{yPercent:-45,opacity:0,scrollTrigger:{...hero,end:'58% top'}})
    const room=document.querySelector('[data-atmosphere]')!
    const inside=gsap.timeline({scrollTrigger:{trigger:'#about',start:'top 64%',end:'bottom bottom',scrub:.4}})
    inside.fromTo(room.querySelector('img'),{scale:1.01},{scale:desktop?1.19:1.11,duration:1,ease:'none'})
      .from(room.querySelectorAll('h2 span'),{opacity:0,y:34,stagger:.16,duration:.34},.05)
      .from(room.querySelectorAll('p span'),{y:14,opacity:0,stagger:.03,duration:.22},.54)
    gsap.from('[data-rail] button>span:first-child',{clipPath:'inset(0 0 100% 0)',duration:1.1,stagger:.12,ease:'power3.out',scrollTrigger:{trigger:'[data-rail]',start:'top 94%',once:true}})
    gsap.utils.toArray<HTMLElement>('[data-mask]').forEach((el,i)=>{
      const reveal=el.closest('#services')?'inset(0% 100% 0% 0%)':'inset(0% 0% 22% 0%)'
      gsap.from(el,{clipPath:reveal,opacity:0,y:desktop&&i%2?38:12,duration:1.1,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 97%',once:true}})
    })
    document.querySelectorAll('#houses h2,#map h2,#services h2,#gallery h2,#booking h2,#contacts h2').forEach(node=>{
      gsap.from(node,{y:22,opacity:0,duration:.85,ease:'power2.out',scrollTrigger:{trigger:node,start:'top 95%',once:true}})
    })
    if(desktop){
      gsap.fromTo('#contacts img',{objectPosition:'50% 12%'},{objectPosition:'50% 86%',ease:'none',scrollTrigger:{trigger:'#contacts',start:'top bottom',end:'bottom bottom',scrub:.55}})
    }
    const magnets=desktop?Array.from(document.querySelectorAll<HTMLElement>('[data-magnet]')):[]
    function attract(event:PointerEvent){
      const button=event.currentTarget as HTMLElement
      const box=button.getBoundingClientRect()
      gsap.to(button,{x:(event.clientX-box.x-box.width/2)*.14,y:(event.clientY-box.y-box.height/2)*.24,duration:.4,overwrite:true})
    }
    function rest(event:PointerEvent){
      gsap.to(event.currentTarget as Element,{x:0,y:0,duration:.6,overwrite:true,ease:'power3.out'})
    }
    magnets.forEach(el=>{el.addEventListener('pointermove',attract);el.addEventListener('pointerleave',rest)})
    // Обновление во время нативной прокрутки прерывает её в мобильных браузерах.
    let pending=0
    const observer=new ResizeObserver(()=>{
      clearTimeout(pending)
      pending=window.setTimeout(()=>ScrollTrigger.refresh(true),900)
    })
    observer.observe(document.body)
    return ()=>{
      document.removeEventListener('click',jump)
      magnets.forEach(el=>{el.removeEventListener('pointermove',attract);el.removeEventListener('pointerleave',rest);el.style.removeProperty('transform')})
      observer.disconnect()
      clearTimeout(pending)
      gsap.ticker.remove(frame)
      lenis?.destroy()
    }
  })
  return ()=>media.revert()
}
