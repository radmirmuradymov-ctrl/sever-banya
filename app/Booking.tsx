import {useEffect, useState, useRef} from 'react'
import {houses, services, schedule, guestsText, hourText, rub} from './content'
import {available, firstAvailable, localDay, monthStart, starts, clock, prettyDay, calculate} from './availability'
import {Icon,Dialog} from './UI'
import s from './Booking.module.css'

type Panel = {index:number,choose:(value:number)=>void,extras:number[],toggleExtra:(i:number)=>void}
function Calendar({index,hours,now,selected,select}:{index:number,hours:number,now:Date,selected:Date|null,select:(date:Date)=>void}){
  const [month,change]=useState(()=>monthStart(selected||now))
  const next=monthStart(month,1)
  const dates=Array.from({length:new Date(next.getFullYear(),next.getMonth(),0).getDate()},(_,i)=>localDay(month,i))
  const key=selected?.getTime()
  useEffect(()=>{if(key!==undefined)change(monthStart(new Date(key)))},[key])
  return <div className={s.calendar}>
    <div className={s.month}>
      <button className="round" aria-label="Предыдущий месяц" disabled={month<=monthStart(now)} onClick={()=>change(monthStart(month,-1))}><Icon name="prev"/></button>
      <h3 aria-live="polite">{month.toLocaleDateString('ru-RU',{month:'long',year:'numeric'}).replace(/ г\.$/,'')}</h3>
      <button className="round" aria-label="Следующий месяц" disabled={next>localDay(now,schedule.daysAhead)} onClick={()=>change(next)}><Icon name="next"/></button>
    </div>
    <div className={s.days}>
      {['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d=><span key={d}>{d}</span>)}
      {dates.map((date,i)=>
        <button key={i} style={i===0?{gridColumnStart:1+(month.getDay()+6)%7}:undefined}
          aria-label={prettyDay(date)} aria-pressed={date.getTime()===key} onClick={()=>select(date)}
          disabled={!available(date,index,hours,now).length}>{date.getDate()}</button>)}
    </div>
    <p className={s.legend}>Зачёркнутые даты недоступны</p>
  </div>
}

function Form({index,choose,now,extras,toggleExtra}:Panel & {now:Date}){
  const house=houses[index]
  const [count,setCount]=useState(schedule.initialGuests)
  const guests=Math.min(count,house.capacity)
  const [hours,setHours]=useState(schedule.hours[1]??schedule.hours[0])
  const estimate=useRef<HTMLElement>(null)
  const [showJump,setShowJump]=useState(true)
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>setShowJump(!entry.isIntersecting),{rootMargin:'0px 0px -80px 0px'})
    observer.observe(estimate.current!)
    return ()=>observer.disconnect()
  },[])
  const [day,setDay]=useState<Date|null>(null)
  const [start,setStart]=useState<number|null>(null)
  const [receipt,review]=useState(false)
  const selected=day&&available(day,index,hours,now).length?day:firstAvailable(index,hours,now)
  const slots=selected?available(selected,index,hours,now):[]
  const time=start!==null&&slots.includes(start)?start:slots[0]
  const {rent,items,total}=calculate(index,hours,guests,extras)
  const summary=<div className={s.summary}>
    <h3>Дом «{house.name}»</h3>
    <div className={s.when}>{selected?<>
      <p>{prettyDay(selected)}, {clock(time)}–{clock(time+hours)}</p>
      <p>{guestsText(guests)} · {hourText(hours)}</p>
    </>:'Нет доступного времени'}</div>
    <div className={s.cost}><span>Аренда дома</span><span>{rub(rent)}</span></div>
    {items.map(item=><div className={s.cost} key={item.name}><span>{item.name}{item.qty>1?' × '+item.qty:''}</span><span>{rub(item.amount)}</span></div>)}
    <div className={s.total} aria-live="polite"><span>Итого</span><strong>{rub(total)}</strong></div>
  </div>
  return <div className={s.form}>
    <a className={s.jump} data-hidden={!showJump} href="#estimate"><span>К расчёту</span><strong>{rub(total)}</strong><Icon name="down" size={19}/></a>
    <div className={s.left}>
      <div className={s.field}>
        <label htmlFor="house">Банный дом</label>
        <div className={s.input}>
          <select id="house" value={index} onChange={e=>{const n=Number(e.target.value);choose(n);setCount(Math.min(guests,houses[n].capacity))}}>
            {houses.map((h,n)=><option key={h.name} value={n}>{h.name} · {rub(h.rate)} в час</option>)}
          </select><Icon name="chev" size={18}/>
        </div>
      </div>
      <Calendar {...{hours,index,now,selected}} select={setDay}/>
    </div>
    <div className={s.middle}>
      <div className={s.two}>
        <div className={s.field}>
          <label htmlFor="hours">Длительность</label>
          <div className={s.input}>
            <select id="hours" value={hours} onChange={e=>setHours(+e.target.value)}>
              {schedule.hours.map(t=><option key={t} value={t}>{hourText(t)}</option>)}
            </select><Icon name="chev" size={18}/>
          </div>
        </div>
        <div className={s.field}>
          <span>Гости, до {house.capacity}</span>
          <div className={s.counter}>
            <button aria-label="Убрать гостя" disabled={guests<=1} onClick={()=>setCount(guests-1)}><Icon name="minus" size={18}/></button>
            <output aria-label="Число гостей">{guests}</output>
            <button aria-label="Добавить гостя" disabled={guests>=house.capacity} onClick={()=>setCount(guests+1)}><Icon name="plus" size={18}/></button>
          </div>
        </div>
      </div>
      <fieldset className={s.times}>
        <legend>Начало сеанса</legend>
        <div>{starts.map(t=><button key={t} aria-pressed={time===t} disabled={!slots.includes(t)} onClick={()=>setStart(t)}>{clock(t)}</button>)}</div>
      </fieldset>
      <fieldset className={s.options}>
        <legend>Дополнительные услуги</legend>
        {services.map((service,i)=><label key={service.name}>
          <input type="checkbox" checked={extras.includes(i)} onChange={()=>toggleExtra(i)}/>
          <span><Icon name="check" size={15}/></span>
          {service.name}<small>{rub(service.price)}{service.unit==='за гостя'?' × '+guests:''}</small>
        </label>)}
      </fieldset>
    </div>
    <aside className={s.card} ref={estimate} id="estimate">
      {summary}
      <button className="action" disabled={!selected} onClick={()=>review(true)}>Посмотреть итог <Icon name="next"/></button>
      <p>Аренда за весь дом. Оплата не требуется.</p>
    </aside>
    {receipt&&<Dialog label="Стоимость отдыха" className={s.receipt} onClose={()=>review(false)}>
      <p>Предварительный расчёт</p>
      {summary}
      <p>Это демонстрация. Бронь не создана, деньги не списаны.</p>
      <button className="action" data-close="">Изменить выбор <Icon name="prev"/></button>
    </Dialog>}
  </div>
}

export function Booking(props:Panel){
  const [now,refresh]=useState<Date|null>(null)
  useEffect(()=>{
    refresh(new Date())
    const timer=window.setInterval(()=>refresh(new Date()),60000)
    return ()=>clearInterval(timer)
  },[])
  return <section className={s.booking} id="booking" data-light="">
    <div className={s.head}>
      <h2>Даты и цены</h2>
      <p>Цены и даты для примера. Можно рассчитать стоимость, но оформить бронь нельзя.</p>
    </div>
    {now?<Form {...props} now={now}/>:<div className={s.loading} aria-busy="true"/>}
  </section>
}
