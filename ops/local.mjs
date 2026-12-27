import { spawn } from 'node:child_process'

// The preview is always bound to loopback and keeps writes on this computer.
const server = spawn(process.execPath, [
  'node_modules/next/dist/bin/next', 'dev', '--webpack', '--hostname', '127.0.0.1',
  ...process.argv.slice(2).filter(arg => /^\d{4,5}$/.test(arg)).slice(0,1).flatMap(port => ['--port', port])
], {
  env: { ...process.env, LOCAL_STUDIO: '1', NEXT_PUBLIC_ARCHIVE_LIVE: 'false', NEXT_PUBLIC_STUDIO_ENABLED: 'false' },
  stdio: 'inherit'
})
server.on('exit', code => process.exit(code ?? 1))
