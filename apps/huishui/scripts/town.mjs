import {launch} from './launch.mjs'
import {allowExit,requestExit} from './town-session.mjs'
const port=Number(process.env.TABLEMATE_PORT||43723)
try{
  if(process.argv.includes('--stop')){
    console.log(await requestExit(port)?'已结束这份洄水镇服务。':'没有找到从此目录启动的洄水镇服务。')
  }else{
    const server=await launch({town:true,open:!process.argv.includes('--no-open'),port})
    if(server)allowExit(server,port)
  }
}
catch(e){console.error(e.message);process.exitCode=1}
