// Atomic collection + revision check. Old tabs cannot overwrite a newer session.
const Vault = (() => {
  let connection, revision = 0
  const legacy = 'recall-knowledge-v1'
  function open() {
    return new Promise((resolve, reject) => {
      const req = globalThis.indexedDB.open('recall-knowledge', 1)
      req.onupgradeneeded = () => {
        req.result.createObjectStore('collection')
        req.result.createObjectStore('copies')
      }
      req.onblocked = () => reject(Error('Close older Recall tabs and reload to finish opening the database.'))
      req.onerror = () => reject(req.error)
      req.onsuccess = () => {
        connection = req.result
        connection.onversionchange = () => connection.close()
        resolve()
      }
    })
  }
  function read(store, key) {
    return new Promise((resolve, reject) => {
      const s = connection.transaction(store).objectStore(store)
      const req = key === undefined ? s.getAllKeys() : s.get(key)
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
  }
  // A restricted browser may expose neither IndexedDB nor writable Web Storage.
  // Keep this copy separate from both IndexedDB and the old v1 migration source.
  const fallbackKey = 'recall-knowledge-browser-v2'
  let mode = 'database', previous = null, recovery = null, alternate = null
  function loadBrowserStorage() {
    let raw, old
    try {
      const store = globalThis.localStorage
      raw = store.getItem(fallbackKey)
      old = store.getItem(legacy)
      const probe = fallbackKey + '-probe'
      store.setItem(probe,'1')
      store.removeItem(probe)
      mode = 'browser'
    } catch {
      mode = 'session'
    }
    if (!raw) return old ? JSON.parse(old) : null
    previous = raw
    const record = JSON.parse(raw)
    if (!record?.data) throw Error('The saved browser copy could not be read.')
    recovery = record.recovery
    return record.data
  }
  function writeBrowserStorage(data, reason) {
    const now = Date.now()
    const old = previous && JSON.parse(previous)
    const date = new Date(now).toDateString()
    const snapshot = reason || old?.date !== date
    const copy = snapshot ? {key:now+' · '+(reason || 'Daily'), data:old?.data || data} : recovery
    if (mode === 'session') {
      previous = JSON.stringify({data,date})
      recovery = copy
      return
    }
    const store = globalThis.localStorage
    if (store.getItem(fallbackKey) !== previous) throw Error('Another tab saved changes. Reload to use its copy.')
    const token = crypto.randomUUID()
    let raw = JSON.stringify({data,date,recovery:copy,token})
    try {
      store.setItem(fallbackKey,raw)
      recovery = copy
    } catch (error) {
      // Never drop a pre-restore safety copy to force a destructive replacement.
      if (reason || error.name !== 'QuotaExceededError') throw error
      raw = JSON.stringify({data,date,token})
      store.setItem(fallbackKey,raw)
      recovery = null
    }
    previous = raw
  }
  async function load() {
    let current
    try {
      if (!globalThis.indexedDB?.open) return loadBrowserStorage()
      await open()
      current = await read('collection', 'current')
    } catch (error) {
      if (mode !== 'database' || !['SecurityError','NotAllowedError','NotSupportedError','InvalidStateError','UnknownError'].includes(error.name)) throw error
      return loadBrowserStorage()
    }
    let raw, old
    try {
      raw = globalThis.localStorage.getItem(fallbackKey)
      old = globalThis.localStorage.getItem(legacy)
    } catch { /* IndexedDB can work even when localStorage is blocked. */ }
    if (current) {
      revision = current.revision
      if(raw){
        try {
          const copy=JSON.parse(raw)
          if(copy?.data && (!copy.token || copy.token!==current.importedBrowserCopy)) alternate=copy.data
        } catch { /* A broken secondary copy must not block the primary collection. */ }
      }
      return current.data
    }
    if (!raw && !old) return null
    const copy = raw && JSON.parse(raw)
    const data = validateCollection(raw ? copy.data : JSON.parse(old))
    await write(data, 'Migration', copy?.token)
    return data
  }
  function write(data, reason, importedBrowserCopy) {
    if(mode !== 'database') return writeBrowserStorage(data,reason)
    return new Promise((resolve, reject) => {
      const tx = connection.transaction(['collection','copies'], 'readwrite')
      const store = tx.objectStore('collection'), copies = tx.objectStore('copies')
      const req = store.get('current')
      let conflict = false
      tx.onabort = () => reject(conflict ? Error('Another tab saved changes. Reload to use its copy.') :
        Error('Could not save. Check available device storage.'))
      tx.oncomplete = () => { revision++; resolve() }
      req.onsuccess = () => {
        const prev = req.result
        if ((prev?.revision || 0) !== revision) { conflict = true; tx.abort(); return }
        const now = Date.now(), daily = new Date(now).toDateString()
        const snapshot = reason || prev?.daily !== daily
        if (snapshot) {
          const key = now + ' · ' + (reason || 'Daily')
          copies.put(reason && prev ? prev.data : data, key)
          const keys = copies.getAllKeys()
          keys.onsuccess = () => {
            for (const group of ['Daily','Other']) {
              const entries = keys.result.filter(k => k.endsWith('Daily') === (group === 'Daily'))
              for (const k of entries.slice(0,-7)) copies.delete(k)
            }
          }
        }
        store.put({revision:revision+1, data, daily, importedBrowserCopy:importedBrowserCopy ?? prev?.importedBrowserCopy}, 'current')
      }
    })
  }
  return {
    load, write,
    get mode(){return mode},
    get alternate(){return alternate},
    copies:async()=>mode==='database'?read('copies'):(recovery?[recovery.key]:[]),
    recover:async key=> mode==='database'?read('copies',key):recovery?.key===key?recovery.data:null
  }
})()

function validateCollection(input) {
  const record = x => x && typeof x === 'object' && !Array.isArray(x)
  const safe = id => typeof id === 'string' && !!id && !(id in Object.prototype)
  const check = condition => { if (!condition) throw Error('Invalid collection or review history.') }
  const data = {log:[],target:90,limit:10,removed:{},undone:{},versions:{},...input}
  check([data.cards,data.reviews,data.removed,data.undone,data.versions].every(record))
  check(Number.isInteger(data.limit) && data.limit >= 0 && data.limit <= 999)
  check(Number.isInteger(data.target) && data.target >= 70 && data.target <= 97)
  for (const map of [data.removed,data.undone,data.versions]) check(Object.keys(map).every(safe))
  for (const [id,c] of Object.entries(data.cards)) {
    check(safe(id) && clean(c).id === id && typeof c.deck === 'string')
  }
  for (const [id,r] of Object.entries(data.reviews)) {
    check(safe(id) && data.cards[id] && Number.isFinite(r.due) && Number.isFinite(+new Date(r.due)))
    if (r.state != null) {
      check([0,1,2,3].includes(r.state) && Number.isFinite(r.stability) && Number.isFinite(r.difficulty))
      check(!r.state || Number.isFinite(+new Date(r.last_review)))
    }
  }
  check(Array.isArray(data.log) && data.log.every(l => l && safe(l.id) && Number.isFinite(l.t) && [1,2,3,4].includes(l.i)))
  return data
}
const eventId = entry => entry.uid || JSON.stringify([entry.id,entry.t,entry.i])
// Merge card text independently from scheduling. Never double-count a rating.
function combine(local, incoming) {
  const result = structuredClone(local)
  result.undone = {...local.undone,...incoming.undone}
  const events = new Map()
  for (const entry of [...local.log,...incoming.log]) {
    const id = eventId(entry)
    if (!result.undone[id]) events.set(id,entry)
  }
  result.log = [...events.values()].sort((a,b) => a.t-b.t)
  const ids = new Set([...Object.keys(incoming.cards),...Object.keys(incoming.removed)])
  for (const id of ids) {
    const here = local.cards[id], there = incoming.cards[id]
    const a = local.versions[id] || 0, b = incoming.versions[id] || 0
    let take = b > a || (!here && !local.removed[id])
    if (a === b && (here || local.removed[id]) && JSON.stringify(here) !== JSON.stringify(there)) {
      take = confirm('Different versions of “'+(here || there).front+'”. Use incoming '+(there?'card':'deletion')+'? Cancel keeps this device’s version.')
      result.versions[id] = Date.now()
    } else if (take) result.versions[id] = b
    if (take && !there) {
      delete result.cards[id]
      delete result.reviews[id]
      result.removed[id] = true
      continue
    }
    if (take) { result.cards[id] = there; delete result.removed[id] }
    if (!result.cards[id]) continue
    const choices = [local.reviews[id], incoming.reviews[id]].filter(r => r && !result.undone[r.event])
    choices.sort((x,y) => (y.last || 0)-(x.last || 0) || String(y.event).localeCompare(String(x.event)))
    if (choices.length) result.reviews[id] = choices[0]
    else delete result.reviews[id]
  }
  return validateCollection(result)
}

// Keep the handle in memory only. A failed write must never roll back a local rating.
const SyncFile = (() => {
  const name = 'Recall Sync.json'
  let handle, previous, status = ''
  const disconnect = message => {
    handle = previous = null
    status = message || ''
  }
  async function read(file) {
    return (await file.getFile()).text()
  }
  async function update(collection) {
    if (!handle) return
    try {
      const file = handle
      const text = JSON.stringify(collection)
      if (await read(file) !== previous) {
        disconnect('File changed elsewhere. Link the folder again to merge it.')
        return status
      }
      // Check for intervening edits again before the atomic file replacement.
      const writer = await file.createWritable({mode:'exclusive'})
      try {
        await writer.write(text)
        if (await read(file) !== previous) throw Error('File changed')
        await writer.close()
      } catch (e) {
        await writer.abort().catch(()=>{})
        throw e
      }
      previous = text
      status = 'Last written at '+new Date().toLocaleTimeString()
    } catch {
      disconnect('Sync paused. Your changes are saved locally. Link the folder again to retry.')
      return status
    }
  }
  async function select() {
    const dir = await window.showDirectoryPicker({mode:'readwrite'})
    const file = await dir.getFileHandle(name,{create:true})
    const raw = await read(file)
    const data = raw ? validateCollection(JSON.parse(raw)) : null
    return {data, connect() { handle = file; previous = raw }}
  }
  return {select,update,disconnect,get linked(){return !!handle},get status(){return status}}
})()
