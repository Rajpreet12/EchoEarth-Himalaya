import {build} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
const clips={}
for(const scene of ['valley','town','ice']) for(let i=0;i<5;i++){
 const name=scene+i
 clips[name]='data:audio/mpeg;base64,'+readFileSync('audio/'+name+'.mp3').toString('base64')
}
const result=await build({entryPoints:['main.js'],define:{NARRATION:JSON.stringify(clips)},bundle:true,minify:true,write:false})
writeFileSync('public/index.html',readFileSync('page','utf8').replace('/*BUNDLE*/',()=>result.outputFiles[0].text.replaceAll('</script','<\\/script')))

mkdirSync('dist',{recursive:true})
copyFileSync('public/index.html','dist/index.html')
