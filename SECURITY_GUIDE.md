# 🔒 Security Hardening Guide

## Overview

This document outlines the security improvements made to the Stark Paints Loyalty System and provides instructions for setting up and maintaining a secure environment.

**Last Updated:** November 2024
**Status:** Phase 1 - Security Hardening Complete ✅

---

## Table of Contents

1. [What Changed](#what-changed)
2. [Environment Variables Setup](#environment-variables-setup)
3. [Database Credentials Rotation](#database-credentials-rotation)
4. [Secrets Management](#secrets-management)
5. [Pre-commit Security Hooks](#pre-commit-security-hooks)
6. [Logging & Monitoring](#logging--monitoring)
7. [Deployment Checklist](#deployment-checklist)
8. [Incident Response](#incident-response)

---

## What Changed

### Phase 1: Critical Security Fixes (Completed)

#### 🔴 **Hardcoded Credentials Removed**
- **Google API Key** - Removed from `starkpaints_app_frontend/src/core/screens/Catalogue/FullScreenPdf.js`
- **Test Phone Numbers** - Removed from:
  - `starkpaints_app_backend/apps/loyalty/auth/index.js`
  - `starkpaints_app_backend/apps/loyalty/redeem/index.js`
  - `starkpaints_web_backend/webs/loyalty/auth/controller/sendOTP.js`
  - `starkpaints_web_backend/webs/loyalty/auth/controller/login.js`
- **Test OTPs** - All hardcoded test OTPs (123456, etc.) replaced with environment variables

#### 🟠 **Sensitive Logging Removed**
- OTP codes no longer exposed in console.log statements
- Phone numbers masked in logs (showing only last 4 digits)
- Replaced `console.log/console.error` with Pino structured logging
- Implemented proper error logging without credential exposure

#### 🟡 **.env Management Improved**
- Created `.env.template` for all 4 projects with proper structure
- Enhanced `.gitignore` to exclude all `.env` files and sensitive data
- Added exclusions for certificate files, IDE configs, and generated secrets

---

## Environment Variables Setup

### Step 1: Create .env Files for Each Project

**For Mobile App Backend** (`starkpaints_app_backend/.env`)
```bash
# Copy from template
cp .env.template .env

# Edit with actual values
nano .env  # or use your preferred editor
```

**Required Variables:**
```env
NODE_ENV=development
APP_PORT=3000
DATABASE_URL=mysql://username:password@host:port/database
JWT_SECRET=your-32-char-minimum-secret-key-here
REDIS_URL=redis://localhost:6379
CORS_ORIGINS=http://localhost:3000,http://localhost:5173

# Test Configuration (Development Only)
TEST_PHONES=9319180958
TEST_OTP=123456

# SMS Configuration
SMS_ENABLED=false
SMS_GATEWAY_URL=
SMS_GATEWAY_USERNAME=
SMS_GATEWAY_PASSWORD=
```

**For Web Backend** (`starkpaints_web_backend/.env`)
```env
NODE_ENV=development
APP_PORT=5000
DATABASE_URL=mysql://username:password@host:port/database
JWT_SECRET=your-32-char-minimum-secret-key-here
# ... other vars
```

**For Web Frontend** (`loyalty-frontend-web/.env.local`)
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_ENV=development
```

### Step 2: Verify .env is NOT Committed

```bash
# Check git ignore
git status  # Should NOT show .env files

# Verify .env is in .gitignore
grep -n ".env" .gitignore
```

### Step 3: Environment Variable Naming Convention

Use these patterns for consistency:

| Purpose | Pattern | Example |
|---------|---------|---------|
| Database | `DB_*` | `DB_HOST`, `DB_USER` |
| API Keys | `{SERVICE}_API_KEY` | `GOOGLE_API_KEY`, `STRIPE_API_KEY` |
| JWT/Auth | `JWT_*` | `JWT_SECRET`, `JWT_EXPIRES_IN` |
| Feature Flags | `FEATURE_*_ENABLED` | `FEATURE_OTP_ENABLED` |
| External Services | `{SERVICE}_*` | `SMS_GATEWAY_URL`, `S3_BUCKET` |

---

## Database Credentials Rotation

### ⚠️ CRITICAL: Immediate Action Required

Your database credentials are currently exposed in git history. **FOLLOW THESE STEPS IMMEDIATELY:**

### Step 1: Access Your Database Server

```bash
# SSH into your database server
ssh user@103.13.242.206  # (or your server)

# Connect to MySQL
mysql -u admin -p
```

### Step 2: Create New Database Users

```sql
-- FOR DEVELOPMENT DATABASE
CREATE USER 'starkpaints_dev_new'@'%' IDENTIFIED BY 'StrongPassword123!@#';
GRANT ALL PRIVILEGES ON Starkpaints_DevDB.* TO 'starkpaints_dev_new'@'%';
FLUSH PRIVILEGES;

-- FOR PRODUCTION DATABASE
CREATE USER 'starkpaints_prod_new'@'%' IDENTIFIED BY 'VeryStrongPassword456!@#';
GRANT ALL PRIVILEGES ON starkpaints_db.* TO 'starkpaints_prod_new'@'%';
FLUSH PRIVILEGES;

-- Revoke old user credentials
DROP USER 'Starkpaints_DevUsR'@'%';
DROP USER 'basiq'@'%';
```

### Step 3: Update Application Credentials

**For Development:**
```env
# .env.development (mobile backend)
DATABASE_URL=mysql://starkpaints_dev_new:StrongPassword123!@#@103.13.242.206:3306/Starkpaints_DevDB
```

**For Production:**
```env
# .env.production (web backend)
DATABASE_URL=mysql://starkpaints_prod_new:VeryStrongPassword456!@#@103.13.242.206:3306/starkpaints_db
```

### Step 4: Test Connections

```bash
# Test from application server
mysql -u starkpaints_dev_new -p'StrongPassword123!@#' -h 103.13.242.206 -e "SELECT 1;"
```

### Step 5: Database Access Best Practices

**Implement IP Whitelisting:**
```sql
-- Only allow connections from your application servers
GRANT ALL PRIVILEGES ON Starkpaints_DevDB.*
TO 'starkpaints_dev_new'@'192.168.1.0/24';  -- Your app server subnet
```

**Enable SSL/TLS for Database Connections:**
```env
DATABASE_SSL=true
DATABASE_SSL_CA=/path/to/ca.pem
```

---

## Secrets Management

### Option 1: Local Development (Secure .env approach)

```bash
# 1. Never commit .env files
git add .  # Make sure .env is NOT listed
git status | grep ".env"  # Should show nothing

# 2. Use different .env files per environment
cp .env.template .env.development
cp .env.template .env.production

# 3. Use environment-specific configuration
# In code:
const env = process.env.NODE_ENV || 'development';
const config = require(`./config.${env}`);
```

### Option 2: Self-Hosted Vault (Recommended)

Install HashiCorp Vault for production:

```bash
# Install Vault
wget https://releases.hashicorp.com/vault/1.15.0/vault_1.15.0_linux_amd64.zip
unzip vault_1.15.0_linux_amd64.zip
sudo mv vault /usr/local/bin/

# Initialize Vault
vault server -dev

# Store secrets
vault kv put secret/loyalty/db-credentials \
  username="starkpaints_prod_new" \
  password="VeryStrongPassword456!@#" \
  host="103.13.242.206"

# Retrieve secrets in application
const secrets = await vault.kv.get('secret/loyalty/db-credentials');
```

### Option 3: AWS Secrets Manager (If using AWS)

```javascript
// Install AWS SDK
npm install @aws-sdk/client-secrets-manager

// Retrieve secrets
import { SecretsManagerClient, GetSecretValueCommand } from "@aws-sdk/client-secrets-manager";

const client = new SecretsManagerClient({ region: "us-east-1" });
const response = await client.send(
    new GetSecretValueCommand({ SecretId: "loyalty-app-secrets" })
);

const secrets = JSON.parse(response.SecretString);
```

---

## Pre-commit Security Hooks

### Setup Husky for Pre-commit Checks

```bash
# Install Husky
npm install --save-dev husky lint-staged

# Initialize Husky
npx husky install

# Create pre-commit hook
npx husky add .husky/pre-commit "npm run security-check"

# Create pre-push hook
npx husky add .husky/pre-push "npm run tests"
```

### Add Security Scanning to package.json

```json
{
  "scripts": {
    "security-check": "npm run scan-secrets && npm audit",
    "scan-secrets": "detect-secrets scan --baseline .secrets.baseline",
    "audit-secrets": "detect-secrets audit .secrets.baseline"
  }
}
```

### Install Secret Detection Tool

```bash
# Using detect-secrets
pip install detect-secrets

# Create baseline
detect-secrets scan > .secrets.baseline

# Add to git (commit the baseline, not actual secrets)
git add .secrets.baseline

# On each commit, scan for new secrets
detect-secrets scan --baseline .secrets.baseline
```

---

## Logging & Monitoring

### Understanding Pino Logger Levels

```javascript
import logger from "@shared/utilities/logger.js";

// DEBUG - For development troubleshooting
logger.debug("Development info only");

// INFO - General application flow
logger.info({ phone: "****1234" }, "OTP sent successfully");

// WARN - Warnings that don't stop execution
logger.warn("Database connection slow");

// ERROR - Application errors
logger.error({ error: "Connection failed" }, "Database error");

// FATAL - Application must stop
logger.fatal("Critical error - shutting down");
```

### Secure Logging Practices

✅ **DO:**
```javascript
// Mask sensitive data
logger.info({ phone: phone.replace(/\d(?=\d{4})/g, '*') }, "User action");

// Use structured logging
logger.info({ userId: 123, action: 'login' }, "User logged in");

// Log errors without credentials
logger.error({ code: err.code, message: err.message }, "Error occurred");
```

❌ **DON'T:**
```javascript
// Never log OTP, tokens, or passwords
logger.info(`OTP for ${phone}: ${otp}`);  // WRONG!

// Never log full personal data
logger.info(`User ${name} with SSN ${ssn}`);  // WRONG!

// Never log database URLs
logger.info(`Connected to ${DATABASE_URL}`);  // WRONG!
```

---

## Deployment Checklist

### Before Going to Production

- [ ] All `.env` files created and filled with production credentials
- [ ] All `.env` files added to `.gitignore` and NOT in git history
- [ ] Database credentials rotated and updated in `.env`
- [ ] JWT secrets changed from template defaults
- [ ] SSL certificates installed for database connections
- [ ] API rate limiting configured
- [ ] CORS origins restricted to your domain only
- [ ] All hardcoded test credentials verified removed
- [ ] Pino logger configured with appropriate log levels
- [ ] Logs are not accessible publicly
- [ ] Pre-commit hooks installed on development machines
- [ ] Code reviewed for any `console.log()` statements
- [ ] All dependencies updated and audited (`npm audit`)
- [ ] Security headers configured (HTTPS, X-Frame-Options, etc.)

### Pre-Deployment Commands

```bash
# Audit for secrets
detect-secrets scan --baseline .secrets.baseline

# Check for dependencies vulnerabilities
npm audit

# Verify .env files NOT in git
git ls-files | grep -E "\.env"

# Check git history for secrets
git log -p | grep -i "password\|secret\|key\|token" | head -20
```

---

## Incident Response

### If Credentials Are Exposed

**IMMEDIATE ACTIONS (within 1 hour):**

1. **Disable compromised credentials**
   ```sql
   REVOKE ALL PRIVILEGES FROM 'exposed_user'@'%';
   DROP USER 'exposed_user'@'%';
   ```

2. **Create new credentials**
   ```sql
   CREATE USER 'new_user'@'%' IDENTIFIED BY 'new_strong_password';
   GRANT ALL PRIVILEGES ON database.* TO 'new_user'@'%';
   ```

3. **Update application**
   ```bash
   # Update .env with new credentials
   # Restart application
   systemctl restart loyalty-api
   ```

4. **Review access logs**
   ```bash
   # Check who accessed the database
   SHOW PROCESSLIST;

   # Check for unusual queries
   grep "SELECT" /var/log/mysql/mysql.log
   ```

5. **Audit code history**
   ```bash
   # Search git history for exposed credentials
   git log --all -p | grep -i "password\|secret" | head -50

   # Remove from history (if needed)
   git filter-branch --force --index-filter \
     'git rm --cached --ignore-unmatch .env' \
     --prune-empty --tag-name-filter cat -- --all
   ```

---

## Monitoring & Alerts

### Key Metrics to Monitor

| Metric | Alert Threshold | Action |
|--------|-----------------|--------|
| Failed Login Attempts | > 5 in 5 mins | Review logs, possible brute force |
| Slow Queries | > 10 seconds | Optimize query, check indexes |
| Connection Timeouts | Any | Check network/DB health |
| Unauthorized API Access | Any 401/403 | Review auth tokens |
| Error Rate | > 5% | Investigate errors, review logs |

### Setup Log Monitoring

```bash
# Watch for errors in real-time
tail -f logs/app.log | grep ERROR

# Count errors by type
grep ERROR logs/app.log | cut -d' ' -f2 | sort | uniq -c

# Monitor failed auth attempts
grep "Invalid credentials" logs/app.log | wc -l
```

---

## Security Best Practices Going Forward

1. **Never commit secrets** - Always use `.env.template` as reference
2. **Rotate credentials regularly** - At least every 90 days for production
3. **Use strong passwords** - Minimum 16 characters, mix of uppercase, lowercase, numbers, special chars
4. **Enable 2FA** - For database and admin access
5. **Audit regularly** - `npm audit` on every update
6. **Monitor logs** - Set up alerts for errors and suspicious activity
7. **Keep dependencies updated** - Schedule weekly dependency updates
8. **Use HTTPS everywhere** - All API calls must use HTTPS
9. **Implement rate limiting** - Protect against brute force attacks
10. **Document changes** - Keep this guide updated with new security measures

---

## Support & Questions

If you have questions about security implementation:

1. Check this guide first
2. Review commit messages for context on changes
3. Review `.env.template` files for configuration options
4. Check logs for error details: `tail -f logs/app.log`

---

**Last Updated:** November 2024
**Version:** 1.0
**Status:** Phase 1 Complete ✅
