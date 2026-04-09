'use strict'

const fs = require('fs')
const yaml = require('js-yaml')
const serveStatic = require('serve-static')
const path = require('path')

const { getModels, initModels } = require('./models/index')
const router = require('./router/index')

global._pangolier = {
  getModels: getModels,
  token: require('./helper/token'),
  utils: require('./helper/utils')
}

const setupApp = (fastify) => {
  fastify.use('/', (req, res, next) => {
    const token = req.headers['x-blackcat-token']
    const uid = _pangolier.token.getUid(token)

    req.userStatus = { token, uid, isAuthed: Boolean(uid) }
    next()
  })

  fastify.use('/', (req, res, next) => {
    const origin = req.headers['origin']
    res.setHeader('Access-Control-Allow-Origin', origin || '*')
    res.setHeader('Access-Control-Allow-Credentials', 'true')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Content-Length, Authorization, Accept, X-Requested-With , yourHeaderFeild, X-BLACKCAT-TOKEN')
    res.setHeader('Access-Control-Allow-Methods', 'PUT,POST,GET,DELETE,OPTIONS')

    next()
  })

  fastify.register(router, { prefix: '/api/v1' })

  return fastify
}

let appPromise = null

const getApp = () => {
  if (appPromise) return appPromise
  appPromise = initModels().then(() => {
    const fastify = require('fastify')({ logger: true })
    setupApp(fastify)
    return new Promise((resolve, reject) => {
      fastify.ready(err => {
        if (err) reject(err)
        else resolve(fastify)
      })
    })
  })
  return appPromise
}

if (require.main === module) {
  const fastify = require('fastify')({ logger: true })
  setupApp(fastify)
  fastify.use('/test', serveStatic(path.join(__dirname, '/test')))

  initModels().then(() => {
    const config = yaml.safeLoad(fs.readFileSync(path.join(__dirname, '..', 'config.yml')))
    fastify.listen(config.port, '0.0.0.0', err => {
      if (err) {
        console.log('err', err)
        fastify.log.error(err)
        process.exit(1)
      }
    })
  })
}

module.exports = { getApp }
