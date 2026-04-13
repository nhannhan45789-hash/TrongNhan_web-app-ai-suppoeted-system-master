#!/usr/bin/env node

/**
 * Script to check if required environment variables are set
 * Run this before building to ensure configuration is correct
 */

// Load .env file if it exists
const fs = require('fs');
const path = require('path');

const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const envFile = fs.readFileSync(envPath, 'utf8');
  envFile.split('\n').forEach(line => {
    const trimmedLine = line.trim();
    if (trimmedLine && !trimmedLine.startsWith('#')) {
      const [key, ...valueParts] = trimmedLine.split('=');
      if (key && valueParts.length > 0) {
        const value = valueParts.join('=').trim();
        if (value && !process.env[key.trim()]) {
          process.env[key.trim()] = value;
        }
      }
    }
  });
}

const requiredEnvVars = [
  'NEXT_PUBLIC_API_URL'
];

const optionalEnvVars = [
  'NEXT_PUBLIC_BASE_PATH',
  'PORT'
];

console.log('🔍 Checking environment variables...\n');

let hasErrors = false;
const env = process.env;

// Check required variables
console.log('Required variables:');
requiredEnvVars.forEach(varName => {
  const value = env[varName];
  if (!value) {
    console.error(`  ❌ ${varName} is not set`);
    hasErrors = true;
  } else {
    console.log(`  ✅ ${varName}=${value}`);
  }
});

// Check optional variables
console.log('\nOptional variables:');
optionalEnvVars.forEach(varName => {
  const value = env[varName];
  if (value) {
    console.log(`  ✅ ${varName}=${value}`);
  } else {
    console.log(`  ⚠️  ${varName} is not set (using default)`);
  }
});

// Validate API URL format
const apiUrl = env.NEXT_PUBLIC_API_URL;
if (apiUrl) {
  try {
    const url = new URL(apiUrl);
    console.log(`\n📡 API URL validation:`);
    console.log(`  Protocol: ${url.protocol}`);
    console.log(`  Host: ${url.host}`);
    console.log(`  Path: ${url.pathname}`);
    
    if (!url.protocol.startsWith('http')) {
      console.error(`  ❌ Invalid protocol: ${url.protocol}. Must be http:// or https://`);
      hasErrors = true;
    }
  } catch (e) {
    console.error(`  ❌ Invalid URL format: ${apiUrl}`);
    console.error(`  Error: ${e.message}`);
    hasErrors = true;
  }
}

console.log('\n' + '='.repeat(50));

if (hasErrors) {
  console.error('\n❌ Environment configuration has errors!');
  console.error('Please set the required variables before building.');
  console.error('\nExample .env file:');
  console.error('NEXT_PUBLIC_API_URL=http://localhost:3000/api');
  process.exit(1);
} else {
  console.log('\n✅ All environment variables are configured correctly!');
  process.exit(0);
}

