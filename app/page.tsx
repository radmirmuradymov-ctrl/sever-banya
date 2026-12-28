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
      <Services/>
      <Gallery/>
      <Booking index={house} choose={choose}/>
    </main>
    <End/>
    {view!==null&&<Details index={view} close={()=>show(null)} book={book}/>}
  </>
}
