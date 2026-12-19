// Prototype only. Caller supplies an explicit cause and original pointer ownership.
export function release(scene, {cause, owner, moved}) {
  const s=scene.retrieveState
  const ok=scene.phase==='retrieve' && s?.slowHeld && !scene._retrieveReturning
  if (!ok || !owner) return
  const elapsed=scene.time.now-s.lastMoveDecisionAt
  scene._stopSlowRetrieve()
  if(cause==='up' && moved && elapsed>=150 && elapsed<=1800) scene._setRetrieveIdle()
}
