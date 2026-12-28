import { useState, useRef, useEffect, type CSSProperties } from 'react'
import { Icon, ImageView, Dialog, PhotoSeries, Lightbox } from './UI'
import { brand, houses, rub, scene, firepit, pathOf } from './content'
import s from './Explore.module.css'

export function Atmosphere(){
  const words=brand.note.split(" ")
  return <section id="about" className={s.about} aria-label="О комплексе">
    <div className={s.inside} data-atmosphere="">
      <picture>
        <source media="(max-aspect-ratio: 1/1)" srcSet={pathOf(scene.mobileRoom)}/>
        <ImageView name={scene.steamRoom} decor/>
      </picture>
      <h2>{brand.intro.map(line=><span key={line}>{line}</span>)}</h2>
      <p>{words.map((word,i)=><span key={i}>{word}{i<words.length-1?'\u00a0':''}</span>)}</p>
    </div>
  </section>
}

type OpenHouse = { show:(n:number)=>void }
export function Houses({show}:OpenHouse){
  const list=useRef<HTMLDivElement>(null)
  const [edge,setEdge]=useState(0)
  useEffect(()=>{
    const el=list.current!
    const sync=()=>setEdge(el.scrollLeft<4?0:el.scrollLeft+el.clientWidth>el.scrollWidth-5?2:1)
    const resize=new ResizeObserver(sync)
    resize.observe(el)
    el.addEventListener('scroll',sync,{passive:true})
    return ()=>{resize.disconnect();el.removeEventListener('scroll',sync)}
  },[])
  function step(dir:number){
    const el=list.current!
    const slides=Array.from(el.children) as HTMLElement[]
    const stops=slides.map(slide=>Math.min(slide.offsetLeft-slides[0].offsetLeft,el.scrollWidth-el.clientWidth))
    const left=dir>0?stops.find(x=>x-el.scrollLeft>5):stops.reverse().find(x=>el.scrollLeft-x>5)
    el.scrollTo({left,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
  }
  return <section className={s.houses} id="houses">
    <div className="sectionHead">
      <h2>Банные дома</h2>
      <div className={s.controls}>
        <button className="round" data-magnet="" aria-label="Предыдущий дом" disabled={edge===0} onClick={()=>step(-1)}><Icon name="prev"/></button>
        <button className="round" data-magnet="" aria-label="Следующий дом" disabled={edge===2} onClick={()=>step(1)}><Icon name="next"/></button>
      </div>
    </div>
    <div className={s.list} ref={list} data-rail="">
      {houses.map((house,i)=><button className={s.house} key={house.name} aria-label={'Подробнее о доме «'+house.name+'»'} onClick={()=>show(i)}>
        <span className={s.cover}><ImageView name={house.photos[0]} decor/></span>
        <span className={s.caption}>
          <span className={s.name}>{house.name}</span>
          <span className={s.meta}>До {house.capacity} гостей <i/> {rub(house.rate)} в час</span>
          <span className="round"><Icon name="open"/></span>
        </span>
      </button>)}
    </div>
    <p className={s.demo}>Указаны демонстрационные тарифы за дом целиком.</p>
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
      if(rect.bottom>innerHeight-10||rect.top<82) {
        requestAnimationFrame(()=>map.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'}))
      }
    }
    else if(last.current!==null) links.current[last.current]?.focus({preventScroll:true})
    last.current=active
  },[active])
  const [x,y]=point?.point??[50,50]
  const camera={ '--x':x+'%','--y':y+'%', '--pan':((x<50?29:71)-x)+'%', '--raise':Math.min(16,(50-y)*.78)+'%' } as CSSProperties
  return <section id="map" className={s.map} onKeyDown={e=>{if(e.key==='Escape')setActive(null)}}>
    <div className="sectionHead">
      <h2>Территория</h2>
      <p>Выберите дом или костровую на карте</p>
    </div>
    <div className={s.terrain} ref={terrain} data-zoom={point!==null} style={camera}>
      <div className={s.aerial}>
        <ImageView name={scene.aerial}/>
        {points.map((location,i)=><button className={s.pin} key={location.name} ref={node=>{links.current[i]=node}}
          style={{left:location.point[0]+'%',top:location.point[1]+'%'}} disabled={!!point}
          onClick={()=>setActive(i)} aria-label={'Приблизить «'+location.name+'»'}>
          <span>{location.name}</span><Icon name="plus" size={18}/>
        </button>)}
      </div>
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
