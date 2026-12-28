import { schedule,services,houses } from './content'

export const localDay=(date:Date,add=0)=>new Date(date.getFullYear(),date.getMonth(),date.getDate()+add)
export const monthStart=(date:Date,add=0)=>new Date(date.getFullYear(),date.getMonth()+add,1)
export const prettyDay=(date:Date)=>date.toLocaleDateString('ru-RU',{weekday:'short',day:'numeric',month:'long'})
export const clock=(hour:number)=>String(hour).padStart(2,'0')+':00'
export const starts=Array.from({length:schedule.closes-schedule.opens-Math.min(...schedule.hours)+1},(_,i)=>schedule.opens+i)

// Синтетическая занятость стабильна для одной даты и дома, без обращения к серверу.
export function available(date:Date,index:number,hours:number,now:Date){
  if(date<localDay(now)||date>localDay(now,schedule.daysAhead)) return []
  const seed=date.getFullYear()*367+date.getMonth()*31+date.getDate()+index*13
  if(seed%9===0) return []
  const busy=seed%3===0?[]:[schedule.opens+seed%9, schedule.opens+seed%9+1]
  return starts.filter(time=>{
    if(time+hours>schedule.closes)return false
    const at=new Date(date)
    at.setHours(time,0,0,0)
    return at>now&&!busy.some(hour=>hour>=time&&hour<time+hours)
  })
}
export function firstAvailable(index:number,hours:number,now:Date){
  for(let i=0;i<=schedule.daysAhead;i++){
    const date=localDay(now,i)
    if(available(date,index,hours,now).length) return date
  }
  return null
}
export function calculate(index:number,hours:number,count:number,extra:number[]){
  const rent=houses[index].rate*hours
  const items=services.flatMap((service,i)=>{
    if(!extra.includes(i))return []
    const qty=service.unit==='за гостя'?count:1
    return [{...service,qty,amount:service.price*qty}]
  })
  return {rent,items,total:rent+items.reduce((t,s)=>t+s.amount,0)}
}
