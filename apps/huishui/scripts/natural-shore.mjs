// Self-contained story fixture. Only the engine's ordinary half-hour
// advance is allowed. The seed was selected from the eight annual trials.
// Do not preselect a building, trigger a tide or inject an invitation.
import {begin,advance,audit} from '../src/town/engine.mjs'
import assert from 'node:assert/strict'

export const origin={edition:3,seed:'water3',at:Date.parse('2027-01-01T00:00:00+08:00'),tz:480,frontier:true,circle:true}
export function offshore(){
 const j=begin(origin,{frame(){},event(){}})
 const w=j.w
 let half
 while(w.day<=180){
    advance(j,1)
    const q=w.estates.passage
    if(q&&w.tick===Math.round((q.due+q.began)/2)&&!half){
       assert.deepEqual(audit(w),[])
       half=structuredClone(w)
    }
    const destination=half&&w.estates.lands[half.estates.passage.to]
    if(destination?.phase===6){
       assert.deepEqual(audit(w),[])
       assert.equal(destination.turtle?.depart,half.estates.passage.depart)
       return {half,arrival:w}
    }
 }
 throw Error('The first naturally occupied travelling shoal did not open by day 180')
}
