// A proposed alteration and a worn costume may have the same base. Never
// leak the proposed cloth, pattern or stitching onto the person in town.
export function dressed(z,k=z.wear){
  return z.wishes.findLast(q=>q.look===k&&q.status==='worn'&&(!z.dressed?.[k]||q.id===z.dressed[k]))
}
export function sketchOf(z,k){
  return z.wishes.findLast(q=>q.look===k&&['open','later','agreed'].includes(q.status))||dressed(z,k)
}
export function clothOf(a){
  return {...a?.style,ink:a?.print||null,...(a?.habit?{seam:a.habit}:{}),
    ...(a?.role&&{dream:{key:a.role.key,goal:a.role.goal,branch:a.role.branch}})}
}
export const wardrobe=(w,k,preview=false)=>clothOf((preview?sketchOf:dressed)(w.identity,k))
