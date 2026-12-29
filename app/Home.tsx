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
    <a href="#booking" className={s.book}><Icon name="calendar" size={19}/>Даты и цены</a>
    <button className={s.burger} onClick={()=>openMenu(true)} aria-label="Открыть меню" aria-expanded={menu}><Icon name="menu" size={26}/></button>
    {menu&&<Dialog label="Меню" className={s.mobileMenu} onClose={()=>openMenu(false)}>
      <Pine/><nav aria-label="Разделы сайта">{links}<a href="#booking" onClick={()=>openMenu(false)}>Даты и цены</a></nav>
    </Dialog>}
  </header>
}

// Буквы вывески. Наклонные срезы повторяют угол ветвей на знаке.
function Wordmark(){
  const e='M0 2H76L78 27H74C70 12 63 9 48 9H28V47H47C57 47 60 43 61 34H65V67H61C60 57 57 54 47 54H28V93H50C65 93 72 87 78 72H82L77 100H0V96L10 92V10L0 6Z'
  return <svg viewBox="0 0 475 102" fill="currentColor" aria-hidden="true">
    <path d="M88 5 90 35H86C81 17 72 7 56 7 35 7 22 25 22 51S35 95 56 95C72 95 82 85 88 65H92L88 95C77 99 67 102 54 102 22 102 1 82 1 52 1 20 25 0 56 0 69 0 78 4 83 5L88 3Z"/>
    <path d={e} transform="translate(105)"/>
    <path fillRule="evenodd" transform="translate(200)" d="M0 2H44C68 2 80 10 80 25 80 37 70 45 58 48 75 50 87 58 87 73 87 91 71 100 46 100H0V96L10 92V10L0 6ZM28 9V46H40C55 46 61 39 61 27S55 9 42 9ZM28 53V93H44C59 93 67 86 67 73S58 53 41 53Z"/>
    <path d={e} transform="translate(298)"/>
    <path fillRule="evenodd" transform="translate(393)" d="M0 2H44C69 2 81 13 81 31 81 49 65 62 42 62H28V91L43 96V100H0V96L10 92V10L0 6ZM28 9V55H39C54 55 61 47 61 32 61 17 54 9 40 9Z"/>
  </svg>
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
      <h1 aria-label={brand.name}>{brand.name==='СЕВЕР'?<Wordmark/>:brand.name}</h1>
      <p>{brand.subtitle}</p>
      <a className={s.choose} href="#houses">Выбрать дом <Icon name="next" size={25}/></a>
    </div>
    <div className={s.foot}>
      <a className={s.discover} href="#about"><Icon name="down" size={24}/>В парную</a>
      <button role="switch" aria-checked={day} className={s.switcher} onClick={toggle} aria-label="Дневное освещение" title={day?'Показать ночь':'Показать день'}>
        <span><Icon name="sun" size={19}/>День</span><span><Icon name="moon" size={18}/>Ночь</span>
      </button>
    </div>
  </section>
}
