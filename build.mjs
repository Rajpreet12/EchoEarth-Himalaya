import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const result=await build({entryPoints:['main.js'],bundle:true,minify:true,write:false})
writeFileSync('public/index.html',readFileSync('page','utf8').replace('/*BUNDLE*/',()=>result.outputFiles[0].text.replaceAll('</script','<\\/script')))
