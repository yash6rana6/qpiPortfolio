
module.exports = {
  apps: [
    {
      name: 'qpie',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3000 -H 127.0.0.1',
      exec_mode: 'cluster',
      instances: Number(process.env.PM2_INSTANCES) || 2,
      max_memory_restart: '800M',
      env: { NODE_ENV: 'production' }
    }
  ]
}