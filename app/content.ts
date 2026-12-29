// Контент демонстрационного комплекса. Изображения хранятся в public/images.
export const brand = {
  name: 'СЕВЕР',
  subtitle: 'Загородные бани на дровах',
  intro: ['Из парной', 'виден лес'],
  note: 'За стеклом снег, под ногами тёплое дерево. Между заходами можно выйти на террасу к горячему чану.',
  contacts: { phone: '', email: '', address: '' },
  footer: 'Демонстрационный проект. Изображения созданы с помощью ИИ.',
}
export const navigation = [
  ['about','О комплексе'], ['houses','Банные дома'], ['map','Территория'],
  ['services','Услуги'], ['gallery','Галерея'], ['contacts',Object.values(brand.contacts).some(Boolean)?'Контакты':'О проекте']
]
export const images = {
  dusk: 'Освещённая тропинка в ночном лесу',
  borLarge: 'Дом «Бор» с двумя скатными крышами',
  mossLarge: 'Дом «Мох» на краю леса',
  wide: 'Банный дом среди заснеженных сосен в сумерках',
  wideDay: 'Банный дом в лучах зимнего солнца',
  phone: 'Освещённые ступени к банному дому',
  phoneDay: 'Банный дом днём',
  saunaPhone: 'Вид из парной на заснеженный лес',
  sauna: 'Парная с окном в сосновый лес',
  hero: 'Дом «Сосна» на закате',
  map: 'Вид сверху на три банных дома, чаны и дорожки в лесу',
  bor: 'Дом «Бор» с двумя скатными крышами',
  hall: 'Гостиная с камином в доме «Бор»',
  moss: 'Дом «Мох» на краю леса',
  rest: 'Место для отдыха у окна в доме «Мох»',
  oak: 'Дубовые веники в парной',
  tub: 'Пар над водой в уличном чане',
  spa: 'Масло и тёплые камни для массажа',
  tea: 'Травяной чай с мёдом',
  fire: 'Огонь в чаше гриля',
}
export type Photo = keyof typeof images
export const pathOf = (name:Photo, small=false) => {
  const thumbs:Partial<Record<Photo,string>>={sauna:'sauna-sm',fire:'fire-sm',hero:'hero-sm',borLarge:'bor',mossLarge:'moss',dusk:'dusk-sm'}
  return (process.env.NEXT_PUBLIC_BASE_PATH || '')+'/images/'+(small?thumbs[name]??name:name)+'.webp'
}
export const scene = {
  night:'wide', day:'wideDay', mobileNight:'phone', mobileDay:'phoneDay',
  steamRoom:'sauna', mobileRoom:'saunaPhone', aerial:'map', final:'fire',
  gallery: ['rest','oak','dusk','fire','sauna','tea','hall','tub'],
} satisfies Record<string,Photo|Photo[]>
export type House = {
  name:string, capacity:number, rate:number, photos:Photo[], about:string,
  features:string[], point:[number,number]
}
export const houses: House[] = [
  {name:'Сосна', capacity:6, rate:4500, photos:['hero','sauna','tub','wideDay'],
   about:'С верхнего полка видны заснеженные сосны. От двери до чана всего несколько шагов по деревянной террасе.',
   features:['Дровяная печь','Панорамная парная','Душевая','Своя терраса'], point:[24,35]},
  {name:'Бор', capacity:10, rate:6500, photos:['borLarge','hall','oak','fire'],
   about:'Дом для большой компании. Пока одни парятся, другие могут накрыть стол в гостиной или устроиться у камина.',
   features:['Большая парная','Гостиная с камином','Две душевые','Обеденная зона'],point:[71,22]},
  {name:'Мох', capacity:4, rate:3500, photos:['mossLarge','rest','tub','tea'],
   about:'Небольшой дом в конце лесной тропы. После парной хорошо завернуться в плед и прилечь у окна.',
   features:['Кедровая парная','Комната отдыха','Душевая','Закрытая терраса'],point:[67,66]},
]
export const firepit = {name:'Костровая',point:[42,60],about:'От каждого дома к поляне ведёт тропинка с фонарями. Вокруг очага стоят деревянные скамьи.'}
export const services: {name:string,photo:Photo,price:number,unit:string,about:string}[] = [
  {name:'Парение',photo:'oak',price:2500,unit:'за гостя',about:'Мастер парит в два захода берёзовыми и дубовыми вениками. В перерыве можно выйти на террасу.'},
  {name:'Горячий чан',photo:'tub',price:3500,unit:'за сеанс',about:'Прогреем воду к вашему приезду. Чан стоит под открытым небом на террасе вашего дома.'},
  {name:'Массаж',photo:'spa',price:3000,unit:'за гостя',about:'Мягкий массаж спины и плеч с тёплым маслом длится полчаса.'},
  {name:'Травяной чай',photo:'tea',price:800,unit:'за комплект',about:'К иван-чаю с чабрецом и мятой подадим мёд и лесные ягоды.'},
  {name:'Зона барбекю',photo:'fire',price:1800,unit:'за сеанс',about:'На поляне у костра подготовим гриль, дрова, решётку и щипцы. Продукты привозите с собой.'}
]
// Расписание по местному времени устройства. Часы задаются целыми числами.
export const schedule = { opens:10, closes:23, hours:[2,3,4,5,6], daysAhead:90, initialGuests:2 }
export const rub = (amount:number) => amount.toLocaleString('ru-RU') + ' ₽'
export const guestsText = (n:number) => n+' '+(n===1?'гость':n<5?'гостя':'гостей')
export const hourText = (n:number) => n+(n===1?' час':n<5?' часа':' часов')
