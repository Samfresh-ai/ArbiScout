const fs = require('fs');
const path = require('path');
const pidPath = path.join('/tmp', 'arbiscout-preview.pid');
if (!fs.existsSync(pidPath)) {
  console.log(JSON.stringify({ ok: true, stopped: false, reason: 'no_pid_file' }));
  process.exit(0);
}
const pid = Number(fs.readFileSync(pidPath, 'utf8').trim());
try {
  process.kill(-pid, 'SIGTERM');
  console.log(JSON.stringify({ ok: true, stopped: true, pid }));
} catch (error) {
  console.log(JSON.stringify({ ok: false, stopped: false, pid, error: String(error) }));
  process.exit(1);
}
