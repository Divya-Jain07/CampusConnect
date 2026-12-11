/**
 * Low-level IndexedDB access. Only the storage service should import this file.
 * Requests and attachments both live in IndexedDB. Small session settings live
 * in LocalStorage (see accounts.js).
 */

const DB_NAME = 'campus-connect'
const DB_VERSION = 1
const STORE_NAMES = ['requests', 'attachments', 'meta']

let databasePromise = null

export function openDatabase() {
  if (databasePromise) return databasePromise

  databasePromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('This browser cannot store requests locally.'))
      return
    }

    const openRequest = indexedDB.open(DB_NAME, DB_VERSION)

    openRequest.onupgradeneeded = () => {
      const db = openRequest.result
      if (!db.objectStoreNames.contains('requests')) {
        const store = db.createObjectStore('requests', { keyPath: 'id' })
        store.createIndex('ownerId', 'ownerId', { unique: false })
      }
      if (!db.objectStoreNames.contains('attachments')) {
        const store = db.createObjectStore('attachments', { keyPath: 'id' })
        store.createIndex('requestId', 'requestId', { unique: false })
      }
      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta', { keyPath: 'key' })
      }
    }

    openRequest.onsuccess = () => resolve(openRequest.result)
    openRequest.onerror = () =>
      reject(openRequest.error || new Error('The local database could not be opened.'))
  })

  return databasePromise
}

function resultOf(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function readAll(storeName) {
  const db = await openDatabase()
  return resultOf(db.transaction(storeName, 'readonly').objectStore(storeName).getAll())
}

export async function readOne(storeName, key) {
  const db = await openDatabase()
  return resultOf(db.transaction(storeName, 'readonly').objectStore(storeName).get(key))
}

export async function readByIndex(storeName, indexName, value) {
  const db = await openDatabase()
  const store = db.transaction(storeName, 'readonly').objectStore(storeName)
  return resultOf(store.index(indexName).getAll(value))
}

export async function writeOne(storeName, value) {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite')
    transaction.objectStore(storeName).put(value)
    transaction.oncomplete = () => resolve(value)
    transaction.onerror = () => reject(transaction.error)
    transaction.onabort = () => reject(transaction.error || new Error('The write was cancelled.'))
  })
}

export async function writeMany(storeName, values) {
  if (!values.length) return values
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite')
    const store = transaction.objectStore(storeName)
    values.forEach((value) => store.put(value))
    transaction.oncomplete = () => resolve(values)
    transaction.onerror = () => reject(transaction.error)
    transaction.onabort = () => reject(transaction.error || new Error('The write was cancelled.'))
  })
}

export async function removeOne(storeName, key) {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite')
    transaction.objectStore(storeName).delete(key)
    transaction.oncomplete = () => resolve(true)
    transaction.onerror = () => reject(transaction.error)
  })
}

export async function clearStores(names = STORE_NAMES) {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(names, 'readwrite')
    names.forEach((name) => transaction.objectStore(name).clear())
    transaction.oncomplete = () => resolve(true)
    transaction.onerror = () => reject(transaction.error)
  })
}
