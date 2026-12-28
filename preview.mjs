// Запуск готовой сборки на этом компьютере. Ничего не устанавливает.
import {spawn} from 'node:child_process'
import {existsSync} from 'node:fs'
import {setTimeout as delay} from 'node:timers/promises'

const address='http://127.0.0.1:3220'
async function status(){
  try{
    const response=await fetch(address,{signal:AbortSignal.timeout(1800),redirect:'error'})
    return response.ok && (await response.text()).includes('id="houses"')?'sever':'other'
  }catch{return 'offline'}
}
function launch(){
  console.log('СЕВЕР    '+address)
  if(process.platform==='win32' && !process.argv.includes('--check')){
    spawn('explorer.exe',[address],{windowsHide:true,stdio:'ignore'}).unref()
  }
}
const initial=await status()
if(initial==='sever')launch()
else if(initial==='other'){
  console.error('Локальный порт 3220 занят другим сайтом.')
  process.exitCode=1
}else{
  const next='node_modules/next/dist/bin/next'
  if(!existsSync(next)||!existsSync('.next/BUILD_ID')){
    console.error('Отсутствует сборка. См. README.md в папке проекта.')
    process.exit(1)
  }
  const server=spawn(process.execPath,[next,'start','-H','127.0.0.1','-p','3220'],{stdio:'inherit'})
  server.once('exit',code=>{process.exitCode=code??0})
  for(let i=0;i<60 && server.exitCode===null;i++){
    await delay(240)
    if(await status()==='sever'){
      console.log('Оставьте окно открытым во время показа. Чтобы остановить сервер, нажмите Ctrl+C.')
      launch()
      break
    }
  }
}
