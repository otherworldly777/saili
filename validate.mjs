import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {items,updated}=JSON.parse(readFileSync('docs/events.json','utf8'))
const day=x=>/^20\d\d-\d\d-\d\d$/.test(x)&&new Date(x).toISOString().slice(0,10)===x
assert(day(updated))
assert(items.length>=79)
assert(Array.from({length:79},(_,i)=>'c'+(i+1)).every(id=>items.some(x=>x.id===id)))
assert.equal(new Set(items.map(x=>x.id)).size,items.length)
assert.equal(new Set(items.map(x=>x.code)).size,47)
for(const x of items){
 assert(/^c\d+$/.test(x.id)&&day(x.verified)&&x.verified<=updated)
 assert(/^(?:A[12]|B)-\d\d$/.test(x.code))
 assert(x.title&&x.track&&x.state&&x.from&&x.to&&x.note&&x.links.length)
 if(['报名期内','已定截止'].includes(x.state))assert(day(x.to))
 if(day(x.from)&&day(x.to))assert(x.from<=x.to)
 if(x.time)assert(/^(?:[01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$|^24:00$|^日前$|^开赛前$/.test(x.time))
 for(let [name,url] of x.links){const u=new URL(url);assert(name&&['http:','https:'].includes(u.protocol)&&!u.username&&!u.password)}
}
console.log('Validated',items.length,'entries',updated)
