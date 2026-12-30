// Own the two scratch journals. A twenty-day reading must not block a
// timer, a saved town, or the HTTP thread driving the rest of the desk.
import {parentPort,workerData} from 'node:worker_threads'
import {twoLetters} from './other-letter.mjs'
parentPort.postMessage(twoLetters(workerData.plan,workerData.source))
