
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    if (process.env.ENABLE_WORKER === 'false') return

    const { startWorker } = await import('./lib/worker')
    startWorker()
  }
}
