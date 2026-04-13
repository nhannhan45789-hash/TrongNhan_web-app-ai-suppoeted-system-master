#!/usr/bin/env node

// Start script that prioritizes PORT environment variable, defaults to 3003
const { spawn } = require('child_process');

const port = process.env.PORT || '3003';
const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

console.log('='.repeat(50));
console.log('🚀 Starting Next.js server...');
console.log(`   Port: ${port}`);
console.log(`   API URL: ${apiUrl}`);
if (!process.env.NEXT_PUBLIC_API_URL) {
  console.warn('   ⚠️  WARNING: NEXT_PUBLIC_API_URL not set, using default');
}
console.log('='.repeat(50));

const nextStart = spawn('next', ['start', '-p', port], {
  stdio: 'inherit',
  shell: true,
});

nextStart.on('error', (error) => {
  console.error('Error starting server:', error);
  process.exit(1);
});

nextStart.on('exit', (code) => {
  process.exit(code || 0);
});

