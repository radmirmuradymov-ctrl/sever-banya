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
        if(lenis)lenis.scrollTo(dest,{offset,duration:Math.min(1.06,.48+Math.abs(dest.getBoundingClientRect().top)/innerHeight*.16),easing:(v)=>1-(1-v)**3})
        else dest.scrollIntoView({behavior:'smooth'})
      })
    }
    document.addEventListener('click',jump)
    const hero={trigger:'#top',start:'top top',end:'bottom top',scrub:true}
    gsap.to('[data-camera]',{scale:desktop?1.085:1.035,yPercent:desktop?10:5,ease:'none',scrollTrigger:hero})
    gsap.to('[data-title]',{yPercent:-24,opacity:0,ease:'none',scrollTrigger:{...hero,end:'52% top'}})
    // Сцена полностью открыта при переходе по ссылке, даже без прокрутки дальше.
    gsap.fromTo('[data-atmosphere] img',{scale:1.075},{scale:1,ease:'none',scrollTrigger:{trigger:'#about',start:'top bottom',end:'top top',scrub:.32}})
    gsap.from('[data-atmosphere] h2, [data-atmosphere] p',{y:26,opacity:.1,stagger:.18,duration:.6,ease:'power2.out',scrollTrigger:{trigger:'#about',start:'top 72%',once:true}})
    gsap.from('[data-rail]',{clipPath:'inset(0 0 18% 0)',duration:1,ease:'power3.out',scrollTrigger:{trigger:'[data-rail]',start:'top 93%',once:true}})
    if(desktop) {
      gsap.fromTo('#contacts img',{yPercent:-4},{yPercent:0,ease:'none',scrollTrigger:{trigger:'#contacts',start:'top bottom',end:'bottom bottom',scrub:.45}})
    }
    // Обновление во время нативной прокрутки прерывает её в мобильных браузерах.
    let pending=0
    const observer=new ResizeObserver(()=>{
      clearTimeout(pending)
      pending=window.setTimeout(()=>ScrollTrigger.refresh(true),900)
    })
    observer.observe(document.body)
    return ()=>{
      document.removeEventListener('click',jump)
      observer.disconnect()
      clearTimeout(pending)
      gsap.ticker.remove(frame)
      lenis?.destroy()
    }
  })
  return ()=>media.revert()
}
