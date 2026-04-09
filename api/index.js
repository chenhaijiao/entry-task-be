'use strict'

const { getApp } = require('../src/app')

module.exports = async (req, res) => {
  const app = await getApp()
  await new Promise((resolve, reject) => {
    res.on('finish', resolve)
    res.on('error', reject)
    app.server.emit('request', req, res)
  })
}
