# Deployment Checklist

Use this checklist to ensure your backend is properly set up and ready for deployment.

## ✅ Pre-Deployment Checklist

### 1. Environment Configuration
- [x] `.env` file created with Supabase credentials
- [x] `SUPABASE_URL` configured: `https://jpzxlfpovkscgfhjalkx.supabase.co`
- [x] `SUPABASE_SERVICE_ROLE_KEY` configured
- [x] `SUPABASE_ANON_KEY` configured
- [x] `JWT_SECRET` configured (64+ characters)
- [ ] `CORS_ORIGIN` updated for production domains
- [ ] `NODE_ENV` set appropriately (development/production)

### 2. Database Setup
- [ ] **CRITICAL**: RPC functions installed in Supabase
  - [ ] `reserve_inventory` function created
  - [ ] `release_inventory` function created
  - [ ] `deduct_inventory` function created
- [ ] Database tables exist (from your existing msme-smart-logistics project)
- [ ] Database indexes created for performance
- [ ] Connection pooling configured

### 3. Dependencies
- [ ] `npm install` completed successfully
- [ ] No security vulnerabilities (`npm audit`)
- [ ] All peer dependencies resolved

### 4. Code Quality
- [ ] TypeScript compilation successful (`npm run typecheck`)
- [ ] Linter passes (`npm run lint`)
- [ ] Code formatted (`npm run format`)
- [ ] No console.log statements in production code

### 5. Testing
- [ ] All unit tests pass (`npm test`)
- [ ] Test coverage > 80%
- [ ] Integration tests pass (if implemented)
- [ ] Manual API testing completed

### 6. Security
- [ ] JWT secret is strong (64+ characters)
- [ ] Service role key kept secret (never in frontend)
- [ ] CORS origins properly configured
- [ ] Rate limiting configured
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention verified

### 7. Performance
- [ ] Response compression enabled
- [ ] Request timeout configured
- [ ] Database queries optimized
- [ ] Connection pooling enabled
- [ ] Logging level appropriate for environment

### 8. Monitoring
- [ ] Health check endpoint working (`/health`)
- [ ] Structured logging configured
- [ ] Error tracking set up (optional: Sentry)
- [ ] APM configured (optional: New Relic, Datadog)

### 9. Documentation
- [x] README.md complete
- [x] API endpoints documented
- [x] Environment variables documented
- [x] Setup instructions clear
- [ ] Deployment guide created

## 🚀 Deployment Steps

### Development Deployment

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Database Migration**
   - Open Supabase SQL Editor
   - Run `migrations/001_inventory_rpc_functions.sql`

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Verify Health Check**
   ```bash
   curl http://localhost:3001/health
   ```

### Production Deployment

1. **Update Environment Variables**
   ```bash
   NODE_ENV=production
   PORT=3001
   CORS_ORIGIN=https://yourdomain.com
   LOG_LEVEL=warn
   ```

2. **Build for Production**
   ```bash
   npm run build
   ```

3. **Run Production Server**
   ```bash
   npm start
   ```

4. **Set Up Process Manager** (PM2 recommended)
   ```bash
   npm install -g pm2
   pm2 start dist/server.js --name msme-backend
   pm2 save
   pm2 startup
   ```

5. **Configure Reverse Proxy** (Nginx recommended)
   ```nginx
   server {
       listen 80;
       server_name api.yourdomain.com;
       
       location / {
           proxy_pass http://localhost:3001;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

6. **Set Up SSL** (Let's Encrypt recommended)
   ```bash
   sudo certbot --nginx -d api.yourdomain.com
   ```

## 🔍 Post-Deployment Verification

### 1. Health Check
```bash
curl https://api.yourdomain.com/health
```

Expected: `{"success":true,"data":{"status":"healthy",...}}`

### 2. API Endpoints
Test each endpoint with proper authentication:
```bash
# Test order creation
curl -X POST https://api.yourdomain.com/api/v1/orders \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sellerId":"...","items":[...]}'
```

### 3. Error Handling
Test error scenarios:
- Invalid authentication
- Missing required fields
- Invalid data types
- Rate limiting

### 4. Performance
- Response times < 200ms for simple queries
- Response times < 1s for complex operations
- No memory leaks
- CPU usage reasonable

### 5. Logging
- Logs are being written
- Log format is correct (JSON)
- Sensitive data not logged
- Error stack traces captured

## 🐛 Common Issues

### Issue: "function reserve_inventory does not exist"
**Solution**: Run the database migration in Supabase SQL Editor

### Issue: "Port already in use"
**Solution**: Change PORT in .env or kill the process

### Issue: "Database connection failed"
**Solution**: Verify Supabase credentials and project status

### Issue: "CORS error"
**Solution**: Add frontend domain to CORS_ORIGIN in .env

### Issue: "Rate limit exceeded"
**Solution**: Adjust RATE_LIMIT_MAX_REQUESTS or implement per-user limits

## 📊 Monitoring Checklist

### Daily
- [ ] Check error logs
- [ ] Monitor response times
- [ ] Check health endpoint
- [ ] Review rate limit hits

### Weekly
- [ ] Review security logs
- [ ] Check database performance
- [ ] Review API usage patterns
- [ ] Update dependencies

### Monthly
- [ ] Security audit
- [ ] Performance optimization
- [ ] Backup verification
- [ ] Disaster recovery test

## 🎯 Success Criteria

Your deployment is successful when:
- ✅ Health check returns 200 OK
- ✅ All API endpoints respond correctly
- ✅ Authentication works properly
- ✅ Database operations complete successfully
- ✅ Logs are being written correctly
- ✅ No errors in production logs
- ✅ Response times are acceptable
- ✅ Frontend can connect successfully

## 📞 Support

If you encounter issues:
1. Check the logs (structured JSON format)
2. Review `README.md` for troubleshooting
3. Verify database migration was run
4. Check Supabase project status
5. Review environment variables

## 🎉 Ready for Production!

Once all items are checked, your backend is production-ready and can handle real traffic!
