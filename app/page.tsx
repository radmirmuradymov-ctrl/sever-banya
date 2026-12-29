'use client'
import { useEffect, useState } from 'react'
import { Header,Hero } from './Home'
import { Atmosphere, Houses, Territory, Details } from './Explore'
import { Services,Gallery,End } from './Retreat'
import { Booking } from './Booking'
import './dialog.css'

export default function Page() {
  const [view,show]=useState<number|null>(null)
  const [house,choose]=useState(0)
  const [extras,setExtras]=useState<number[]>([])
  function toggleExtra(index:number){
    setExtras(list=>list.includes(index)?list.filter(i=>i!==index):[...list,index])
  }
  useEffect(()=>{
    let done=false
    let cleanup:(()=>void)|undefined
    import('./motion').then(({setupMotion})=>{ if(!done)cleanup=setupMotion() })
    return ()=>{done=true;cleanup?.()}
  },[])
  function book(){
    if(view===null)return
    choose(view)
    show(null)
    requestAnimationFrame(()=>document.querySelector<HTMLAnchorElement>('header a[href="#booking"]')?.click())
  }
  return <>
    <Header/>
    <main>
      <Hero/>
      <Atmosphere/>
      <Houses show={show}/>
      <Territory show={show}/>
      <Services extras={extras} toggleExtra={toggleExtra}/>
      <Gallery/>
      <Booking index={house} choose={choose} extras={extras} toggleExtra={toggleExtra}/>
    </main>
    <End/>
    {view!==null&&<Details index={view} close={()=>show(null)} book={book}/>}
  </>
}
