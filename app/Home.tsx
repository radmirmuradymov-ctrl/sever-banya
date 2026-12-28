import {useState,useEffect,useRef,type CSSProperties} from 'react'
import {brand,navigation,scene,pathOf} from './content'
import {Icon,Pine,Dialog} from './UI'
import {Weather} from './Weather'
import s from './Home.module.css'

export function Logo(){
  return <a href="#top" className={s.logo} aria-label={brand.name+' · На главную'}><Pine/><span>{brand.name}</span></a>
}
export function Header(){
  const [menu,openMenu]=useState(false)
  const node=useRef<HTMLElement>(null)
  useEffect(()=>{
    const panels=Array.from(document.querySelectorAll<HTMLElement>('[data-light]'))
    const links=node.current!.querySelectorAll('nav a')
    const sections=Array.from(links).map(a=>document.getElementById(a.getAttribute('href')!.slice(1)))
    function position(){
      const header=node.current!
      header.classList.toggle(s.bar,scrollY>64)
      header.classList.toggle(s.light,panels.some(panel=>{
        const rect=panel.getBoundingClientRect()
        return rect.top<42 && rect.bottom>42
      }))
      sections.forEach((section,i)=>{
        const rect=section?.getBoundingClientRect()
        if(rect && rect.top<=innerHeight*.35 && rect.bottom>innerHeight*.35) links[i].setAttribute('aria-current','location')
        else links[i].removeAttribute('aria-current')
      })
    }
    position()
    window.addEventListener('scroll',position,{passive:true})
    return ()=>window.removeEventListener('scroll',position)
  },[])
  const links=navigation.map(([id,text])=><a key={id} href={'#'+id} onClick={()=>openMenu(false)}>{text}</a>)
  return <header className={s.header} ref={node} style={{'--forest':'url('+pathOf(scene.mobileNight)+')'} as CSSProperties}>
    <Logo/>
    <nav aria-label="Главное меню">{links}</nav>
    <a href="#booking" className={s.book} data-magnet=""><Icon name="calendar" size={18}/>Забронировать</a>
    <button className={s.burger} onClick={()=>openMenu(true)} aria-label="Открыть меню" aria-expanded={menu}><Icon name="menu" size={26}/></button>
    {menu&&<Dialog label="Меню" className={s.mobileMenu} onClose={()=>openMenu(false)}>
      <Pine/><nav aria-label="Разделы сайта">{links}<a href="#booking" onClick={()=>openMenu(false)}>Бронирование</a></nav>
    </Dialog>}
  </header>
}

export function Hero(){
  const [day,showDay]=useState(false)
  const [loaded,load]=useState(false)
  const [ready,markReady]=useState(false)
  const stage=useRef<HTMLDivElement>(null)
  function toggle(){
    load(true)
    showDay(!day)
  }
  useEffect(()=>{
    const el=stage.current!
    const reduce=matchMedia('(prefers-reduced-motion:reduce)')
    const point=(e:PointerEvent)=>{
      if(reduce.matches||e.pointerType!=='mouse'||scrollY>innerHeight)return
      el.style.setProperty('--dx',(e.clientX/innerWidth-.5)*-14+'px')
      el.style.setProperty('--dy',(e.clientY/innerHeight-.5)*-9+'px')
    }
    window.addEventListener('pointermove',point,{passive:true})
    return ()=>window.removeEventListener('pointermove',point)
  },[])
  return <section className={s.hero} id="top" data-day={day&&ready}>
    <div className={s.camera} data-camera="">
      <div className={s.stage} ref={stage}>
        <picture>
          <source media="(max-aspect-ratio: 26/25)" srcSet={pathOf(scene.mobileNight)}/>
          <img src={pathOf(scene.night)} fetchPriority="high" alt="" />
        </picture>
        {loaded && <picture className={s.day}>
          <source media="(max-aspect-ratio: 26/25)" srcSet={pathOf(scene.mobileDay)}/>
          <img src={pathOf(scene.day)} onLoad={()=>markReady(true)} alt=""/>
        </picture>}
        <Weather className={s.weather}/>
      </div>
    </div>
    <div className={s.shade}/>
    <div className={s.title} data-title="">
      <h1 aria-label={brand.name}>{Array.from(brand.name).map((ch,i)=><span aria-hidden="true" key={i} style={{animationDelay:(.35+i*.064)+'s'}}>{ch}</span>)}</h1>
      <p>{brand.subtitle}</p>
    </div>
    <div className={s.foot}>
      <a className={'round '+s.discover} data-magnet="" href="#about" aria-label="О комплексе"><Icon name="down"/></a>
      <button role="switch" aria-checked={day} className={s.switcher} onClick={toggle} aria-label="Дневное освещение" title={day?'Показать ночь':'Показать день'}>
        <Icon name="sun" size={20}/><span/><Icon name="moon" size={19}/>
      </button>
    </div>
    <div className={s.mist} aria-hidden="true"><Pine/></div>
  </section>
}
