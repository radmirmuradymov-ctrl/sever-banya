import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/manrope'
import '@fontsource-variable/cormorant-garamond'
import 'lenis/dist/lenis.css'
import './global.css'
import { brand } from './content'

export const metadata:Metadata = {
  title: brand.name+' | '+brand.subtitle,
  description: 'Демонстрация банного комплекса среди сосен. Посмотрите дома, изучите территорию и рассчитайте стоимость отдыха.',
  robots: {index:false, follow:false}
}
export const viewport: Viewport = {themeColor:'#121717',viewportFit:'cover'}
export default function Layout({ children }:{children:React.ReactNode}) {
  return <html lang="ru"><body>{children}</body></html>
}
