import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react'
import { images, pathOf, type Photo } from './content'

const paths = {
  calendar:'M4 5.5h16a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1ZM7.5 3v5m9-5v5M3 10.5h18',
  next:'M2 12h19m-7-7 7 7-7 7', prev:'M22 12H3m7-7-7 7 7 7', down:'M12 1v21m-7-7 7 7 7-7',
  up:'M12 23V2m-7 7 7-7 7 7', open:'M4 20 20 4M6 4h14v14',
  close:'M4 4l16 16M4 20 20 4', plus:'M3 12h18M12 3v18', minus:'M3 12h18', menu:'M1 8h22M1 16h22',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v2.5m0 17V23M1 12h2.5m17 0H23M4.2 4.2 6 6m12 12 1.8 1.8m0-15.6L18 6M6 18l-1.8 1.8',
  moon:'M20.9 14A9.25 9.25 0 0 1 10 3.1 9.2 9.2 0 1 0 20.9 14Z',
  check:'M3 12.4 9.1 18 21 5',chev:'M5 8.5l7 7 7-7',
  expand:'M9 4H4v5m11-5h5v5m0 6v5h-5M4 15v5h5',
  people:'M14 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM3 20a7.5 6 0 0 1 15 0M17 5a3.5 3.5 0 0 1 0 6m1 3q4 1 4 6'
}
export function Icon({name,size=22}:{name:keyof typeof paths,size?:number}){
  return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}
export function Pine(){
  return <svg aria-hidden="true" viewBox="0 0 44 52" width="44" height="52" fill="currentColor">
    <path d="M22 0 37 22 22 10 7 22ZM22 16 41 37 22 26 3 37ZM22 32 44 52 22 42 0 52Z"/>
  </svg>
}
export function ImageView({name,small=false,eager=false,decor=false,className}:{name:Photo,small?:boolean,eager?:boolean,decor?:boolean,className?:string}){
  return <img className={className} draggable="false" loading={eager?'eager':'lazy'} decoding="async" src={pathOf(name,small)} srcSet={!small && pathOf(name,true)!==pathOf(name)?pathOf(name,true)+' 850w, '+pathOf(name)+' 1600w':undefined} sizes="100vw" alt={decor?'':images[name]}/>
}

export function useSwipe(next:(direction:number)=>void){
  const touch=useRef<[number,number]|null>(null)
  return {
    onTouchStart:(e:TouchEvent)=>{touch.current=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},
    onTouchCancel:()=>{touch.current=null},
    onTouchEnd:(e:TouchEvent)=>{
      if(!touch.current)return
      const dx=e.changedTouches[0].clientX-touch.current[0],dy=e.changedTouches[0].clientY-touch.current[1]
      touch.current=null
      if (Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)*1.4) next(dx<0?1:-1)
    }
  }
}

export function Dialog({label,children,className,onClose}:{label:string,children:ReactNode,className:string,onClose:()=>void}){
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const el=ref.current!
    el.showModal()
    return ()=>{ el.close() }
  },[])
  function close(){
    const el=ref.current
    if(!el || el.hasAttribute('data-closing')) return
    el.setAttribute('data-closing','')
    const done=()=>{el.close();onClose()}
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) done()
    else setTimeout(done,220)
  }
  return <dialog className={className} aria-label={label} ref={ref} data-lenis-prevent=""
    onCancel={e=>{e.preventDefault();close()}}
    onClick={e=>{
      if((e.target as HTMLElement).closest('[data-close]')) close()
      if(e.target===ref.current){
        const box=ref.current.getBoundingClientRect()
        if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom) close()
      }
    }}>
    <button type="button" className="round closeDialog" data-close="" aria-label="Закрыть"><Icon name="close"/></button>
    {children}
  </dialog>
}

export function PhotoSeries({photos,start=0,large=false,expand}:{photos:Photo[],start?:number,large?:boolean,expand?:(index:number)=>void}){
  const [index,set]=useState(start)
  const go=(n:number)=>set(i=>(i+n+photos.length)%photos.length)
  const swipe=useSwipe(go)
  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault()
        set(i=>(i+(e.key==='ArrowLeft'?-1:1)+photos.length)%photos.length)
      }
    }
    document.addEventListener('keydown',key)
    return ()=>document.removeEventListener('keydown',key)
  },[photos.length])
  return <div className={'series'+(large?' large':'')} {...swipe}>
    <div key={index} className="currentFrame"><ImageView eager name={photos[index]}/></div>
    <div className="seriesBar">
      <button className="round" onClick={()=>go(-1)} aria-label="Предыдущая фотография"><Icon name="prev"/></button>
      {large?<span aria-live="polite">{images[photos[index]]}</span>:<div className="seriesTicks">{photos.map((p,i)=><button key={p} aria-label={images[p]} aria-pressed={index===i} onClick={()=>set(i)}/>)}</div>}
      <button className="round" onClick={()=>go(1)} aria-label="Следующая фотография"><Icon name="next"/></button>
    </div>
    {expand && <button className="round expand" onClick={()=>expand(index)} aria-label="На весь экран"><Icon name="expand"/></button>}
  </div>
}

export function Lightbox({photos,start,origin,close}:{photos:Photo[],start:number,origin?:DOMRect,close:()=>void}){
  const host=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const el=host.current
    if(!origin || !el || matchMedia('(prefers-reduced-motion:reduce)').matches) return
    const r=el.getBoundingClientRect()
    const from='translate('+ (origin.left+origin.width/2-r.width/2)+'px,'+(origin.top+origin.height/2-r.height/2)+'px) scale('+Math.min(origin.width/r.width,origin.height/r.height)+')'
    el.animate([{transform:from},{transform:'none'}],{duration:600,easing:'cubic-bezier(.16,.8,.23,1)'})
  },[origin])
  return <Dialog label="Просмотр фотографий" className="lightbox" onClose={close}><div ref={host}><PhotoSeries photos={photos} start={start} large/></div></Dialog>
}
