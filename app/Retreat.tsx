import { useRef,useState } from 'react'
import { brand,images,services,scene,rub } from './content'
import { Icon,ImageView,Lightbox } from './UI'
import { Logo } from './Home'
import s from './Retreat.module.css'

export function Services(){
  const [selected,select]=useState(0)
  const [expanded,expand]=useState(true)
  return <section id="services" className={s.services} data-light="">
    <div className={s.frame} data-mask="">
      <div key={selected} className={s.portrait}><ImageView name={services[selected].photo}/></div>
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
              <span>{rub(service.price)} {service.unit}</span>
            </div>
          </div>
        </div>
      })}
      <p className={s.note}>Цены для примера. Услуги можно добавить при бронировании.</p>
    </div>
  </section>
}
export function Gallery(){
  const [open,setOpen]=useState<{start:number,origin:DOMRect}|null>(null)
  const cursor=useRef<HTMLSpanElement>(null)
  return <section id="gallery" className={s.gallery}>
    <h2>Галерея</h2>
    <div className={s.collage} onPointerMove={e=>{
      cursor.current!.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0)'
    }}>
      {scene.gallery.map((photo,i)=>
        <button key={photo} className={s.shot} data-mask="" aria-label={'Увеличить. '+images[photo]}
          onClick={e=>setOpen({start:i,origin:e.currentTarget.getBoundingClientRect()})}>
          <ImageView name={photo} decor small/>
        </button>
      )}
      <span className={s.cursor} ref={cursor}><Icon name="expand" size={26}/></span>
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
        <a href="#booking" className="action">Забронировать <Icon name="next"/></a>
      </div>
    </div>
    <div className={s.contacts}>
      <Logo/>
      <div><h3>Контакты</h3>
        {address&&<p>{address}</p>}
        {phone&&<a href={'tel:'+phone}>{phone}</a>}
        {email&&<a href={'mailto:'+email}>{email}</a>}
        {!(phone||address||email)&&<p>У демокомплекса нет реального адреса и телефона.</p>}
      </div>
      <a className="round" href="#top" aria-label="В начало"><Icon name="up"/></a>
    </div>
    <p>{brand.footer}</p>
  </footer>
}
