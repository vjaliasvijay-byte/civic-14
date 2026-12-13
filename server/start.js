// Windows-safe production launcher: `NODE_ENV=production node server/index.js`
// fails on Windows (no env-var prefix in cmd/PowerShell), so set it here instead.
process.env.NODE_ENV = process.env.NODE_ENV || 'production';
await import('./index.js');
