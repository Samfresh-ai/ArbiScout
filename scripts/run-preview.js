const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = process.cwd();
const logPath = path.join('/tmp', 'arbiscout-preview.log');
const pidPath = path.join('/tmp', 'arbiscout-preview.pid');
const out = fs.openSync(logPath, 'a');
const err = fs.openSync(logPath, 'a');

const child = spawn(
  process.execPath,
  ['node_modules/next/dist/bin/next', 'dev', '--hostname', 'localhost'],
  {
    cwd: root,
    detached: true,
    stdio: ['ignore', out, err],
  },
);

fs.writeFileSync(pidPath, String(child.pid));
child.unref();
console.log(JSON.stringify({ ok: true, pid: child.pid, logPath, pidPath }));
