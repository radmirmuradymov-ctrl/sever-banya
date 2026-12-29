import { useState } from 'react'
import { brand,images,services,scene,rub } from './content'
import { Icon,ImageView,Lightbox } from './UI'
import { Logo } from './Home'
import s from './Retreat.module.css'

export function Services({extras,toggleExtra}:{extras:number[],toggleExtra:(i:number)=>void}){
  const [selected,select]=useState(0)
  const [expanded,expand]=useState(true)
  return <section id="services" className={s.services} data-light="">
    <div className={s.frame}>
      {services.map((service,i)=><div key={service.photo} aria-hidden={i!==selected} className={s.portrait}><ImageView name={service.photo}/></div>)}
    </div>
    <div className={s.serviceList}>
      <h2>Услуги</h2>
      {services.map((service,i)=>{
        const open=i===selected&&expanded
        return <div className={s.row} key={service.name}>
          <h3><button onClick={()=>{select(i);expand(!open)}} aria-expanded={open} aria-controls={'service'+i}>
            {service.name}<Icon name="plus" size={24}/>
          </button></h3>
          <div className={s.answer} id={'service'+i} aria-hidden={!open}>
            <div><p>{service.about}</p>
              <div className={s.price}>
                <span>{rub(service.price)} {service.unit}</span>
                <button aria-pressed={extras.includes(i)} disabled={!open} onClick={()=>toggleExtra(i)}>
                  <Icon name={extras.includes(i)?'check':'plus'} size={18}/>
                  {extras.includes(i)?'Убрать из расчёта':'Добавить в расчёт'}
                </button>
              </div>
            </div>
          </div>
        </div>
      })}
      <p className={s.note}><a className="link" href="#booking">Перейти к расчёту <Icon name="next"/></a></p>
    </div>
  </section>
}
export function Gallery(){
  const [open,setOpen]=useState<{start:number,origin:DOMRect}|null>(null)
  return <section id="gallery" className={s.gallery} data-light="">
    <h2>Галерея</h2>
    <div className={s.collage}>
      {scene.gallery.map((photo,i)=>
        <button key={photo} className={s.shot} aria-label={'Увеличить. '+images[photo]}
          onClick={e=>setOpen({start:i,origin:e.currentTarget.getBoundingClientRect()})}>
          <ImageView name={photo} decor/>
        </button>
      )}
    </div>
    {open && <Lightbox {...open} photos={scene.gallery} close={()=>setOpen(null)}/>}
  </section>
}
export function End(){
  const {phone,email,address}=brand.contacts
  return <footer id="contacts" className={s.end}>
    <div className={s.final}>
      <ImageView name={scene.final} decor/>
      <div>
        <h2>Вечер у огня</h2>
        <a href="#booking" className="action">Выбрать даты <Icon name="next"/></a>
      </div>
    </div>
    <div className={s.contacts}>
      <Logo/>
      <div><h3>{phone||address||email?'Контакты':'О проекте'}</h3>
        {address&&<p>{address}</p>}
        {phone&&<a href={'tel:'+phone}>{phone}</a>}
        {email&&<a href={'mailto:'+email}>{email}</a>}
        {!(phone||address||email)&&<p>«Север» — вымышленный банный комплекс. Здесь можно выбрать дом и посчитать стоимость отдыха.</p>}
      </div>
      <a className="round" href="#top" aria-label="В начало"><Icon name="up"/></a>
    </div>
    <p>{brand.footer}</p>
  </footer>
}
