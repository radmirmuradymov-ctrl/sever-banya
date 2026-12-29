import { useState, useRef, useEffect, type CSSProperties } from 'react'
import { Icon, ImageView, Dialog, PhotoSeries, Lightbox, useSwipe } from './UI'
import { brand, houses, rub, scene, firepit, pathOf } from './content'
import s from './Explore.module.css'

export function Atmosphere(){
  return <section id="about" className={s.about} aria-label="О комплексе">
    <div className={s.inside} data-atmosphere="">
      <picture>
        <source media="(max-aspect-ratio: 1/1)" srcSet={pathOf(scene.mobileRoom)}/>
        <ImageView name={scene.steamRoom} decor/>
      </picture>
      <h2>{brand.intro.map(line=><span key={line}>{line}</span>)}</h2>
      <p>{brand.note}</p>
    </div>
  </section>
}

type OpenHouse = { show:(n:number)=>void }
export function Houses({show}:OpenHouse){
  const list=useRef<HTMLDivElement>(null)
  const [active,setActive]=useState(0)
  const [nearby,setNearby]=useState(false)
  useEffect(()=>{
    // Браузер заранее запрашивает даже невидимые кадры горизонтального списка.
    const ahead=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return
      setNearby(true)
      ahead.disconnect()
    },{rootMargin:Math.round(innerHeight*.85)+'px 0px'})
    ahead.observe(list.current!)
    return ()=>ahead.disconnect()
  },[])
  useEffect(()=>{
    const el=list.current!
    const sync=()=>setActive(Math.round(el.scrollLeft/Math.max(1,el.clientWidth)))
    const resize=new ResizeObserver(sync)
    resize.observe(el)
    el.addEventListener('scroll',sync,{passive:true})
    return ()=>{resize.disconnect();el.removeEventListener('scroll',sync)}
  },[])
  function step(dir:number){
    const el=list.current!
    const target=el.children[active+dir] as HTMLElement|undefined
    if(target)el.scrollTo({left:target.offsetLeft,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
  }
  const swipe=useSwipe(step)
  return <section className={s.houses} id="houses">
    <h2>Банные дома</h2>
    <div className={s.slider}>
      <div className={s.list} ref={list} data-rail="" {...swipe}>
        {houses.map((house,i)=><button className={s.cover} key={house.name} aria-label={'Открыть «'+house.name+'»'} tabIndex={active===i?0:-1} onClick={()=>show(i)}>
          {nearby && <ImageView name={house.photos[0]} decor/>}
          <span>{house.name}</span>
        </button>)}
      </div>
      <div className={s.controls}>
        <button className="round" aria-label="Предыдущий дом" disabled={active<=0} onClick={()=>step(-1)}><Icon name="prev"/></button>
        <button className="round" aria-label="Следующий дом" disabled={active>=houses.length-1} onClick={()=>step(1)}><Icon name="next"/></button>
      </div>
    </div>
    <div className={s.compare}>
      {houses.map((house,i)=><button className={s.house} key={house.name} data-current={i===active}
        aria-label={'Подробнее о доме «'+house.name+'»'} aria-describedby={'house-meta-'+i} onClick={()=>show(i)}>
        <span className={s.name}>{house.name}</span>
        <span className={s.meta} id={'house-meta-'+i}>До {house.capacity} гостей <i/> {rub(house.rate)} в час</span>
        <Icon name="open" size={27}/>
      </button>)}
      <p className={s.demo}>Цена за весь дом. Тарифы приведены для примера.</p>
    </div>
  </section>
}
export function Details({index,book,close}:{index:number,book:()=>void,close:()=>void}){
  const house=houses[index]
  const [full,expand]=useState<number|null>(null)
  const [start,setStart]=useState(0)
  if(full!==null) return <Lightbox photos={house.photos} start={full} close={()=>{setStart(full);expand(null)}}/>
  return <Dialog label={'Дом «'+house.name+'»'} className={s.details} onClose={close}>
    <PhotoSeries photos={house.photos} start={start} expand={expand}/>
    <div className={s.description}>
      <h2>{house.name}</h2>
      <span className={s.meta}>До {house.capacity} гостей <i/> {rub(house.rate)} в час</span>
      <p>{house.about}</p>
      <ul>{house.features.map(feature=><li key={feature}>{feature}</li>)}</ul>
      <p className={s.note}>Демотариф. Услуги оплачиваются отдельно.</p>
      <button className="action" onClick={book}>Выбрать даты <Icon name="next"/></button>
    </div>
  </Dialog>
}

const points=[...houses,firepit]
export function Territory({show}:OpenHouse) {
  const [active,setActive]=useState<number|null>(null)
  const point=active===null?null:points[active]
  const reset=useRef<HTMLButtonElement>(null)
  const terrain=useRef<HTMLDivElement>(null)
  const links=useRef<(HTMLButtonElement|null)[]>([])
  const last=useRef<number|null>(null)
  useEffect(()=>{
    if(active!==null) {
      reset.current?.focus({preventScroll:true})
      const map=terrain.current!
      const rect=map.getBoundingClientRect()
      const phone=matchMedia('(max-width:760px)').matches
      if(rect.bottom+(phone?240:0)>innerHeight-10||rect.top<(phone?70:80)) {
        requestAnimationFrame(()=>map.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'}))
      }
    }
    else if(last.current!==null) links.current[last.current]?.focus({preventScroll:true})
    last.current=active
  },[active])
  const [x,y]=point?.point??[50,50]
  const raise=Math.min(16,(50-y)*.78)
  const camera={
    '--pan':((x<50?29:71)-x+(50-x)*.65)+'%',
    '--raise':(raise+(50-y)*.65)+'%',
    '--mobile-pan':((50-x)*2.02)+'%',
    '--mobile-raise':(raise+(50-y)*1.02)+'%'
  } as CSSProperties
  return <section id="map" className={s.map} onKeyDown={e=>{if(e.key==='Escape')setActive(null)}}>
    <div className="sectionHead">
      <h2>Территория</h2>
      <p>Нажмите на название, чтобы рассмотреть место ближе.</p>
    </div>
    <div className={s.terrain} ref={terrain} data-zoom={point!==null} style={camera}>
      <div className={s.viewport}><div className={s.aerial}>
        <ImageView name={scene.aerial}/>
        {points.map((location,i)=><button className={s.pin} key={location.name} ref={node=>{links.current[i]=node}}
          style={{left:location.point[0]+'%',top:location.point[1]+'%'}} disabled={!!point}
          onClick={()=>setActive(i)} aria-label={'Приблизить «'+location.name+'»'}>
          <span>{location.name}</span><Icon name="plus" size={18}/>
        </button>)}
      </div></div>
      {point && active!==null && <>
        <button className={s.reset} ref={reset} onClick={()=>setActive(null)}><Icon name="prev"/> Вся карта</button>
        <div className={s.mapInfo} data-right={point.point[0]<50} role="region" aria-label={point.name}>
          <h3>{point.name}</h3>
          <p>{point.about}</p>
          {active<houses.length?<button className="link" onClick={()=>show(active)}>Посмотреть дом <Icon name="next"/></button>:<a className="link" href="#services">Услуги <Icon name="down"/></a>}
        </div>
      </>}
    </div>
  </section>
}
