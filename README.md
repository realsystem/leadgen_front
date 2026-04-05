# Lead Monitor Portal - GitHub Pages Deployment

Modern web portal for Lead Monitor with pricing, signup, dashboard, and leads browser.

## 🎯 What's Included

- **Landing Page** (`index.html`) - Pricing, features, signup
- **Dashboard** (`dashboard.html`) - Account overview, usage stats, recent leads
- **Leads Browser** (`leads.html`) - Full lead management with filters, search, export
- **Modern UI** - Clean, responsive design with CSS animations

---

## 🚀 Quick Deploy to GitHub Pages

### 1. Create GitHub Repository

```bash
# Create new repo on GitHub (e.g., leadgen-portal)
# Then push portal files:

cd portal/
git init
git add .
git commit -m "Initial portal"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/leadgen-portal.git
git push -u origin main
```

### 2. Enable GitHub Pages

1. Go to repo **Settings** → **Pages**
2. Source: **Deploy from a branch**
3. Branch: **main** / **root**
4. Click **Save**

Your site will be live at:
```
https://YOUR_USERNAME.github.io/leadgen-portal/
```

### 3. Configure API URL

Edit `config.js`:

```javascript
// Replace with your VPS IP or domain
const API_URL = 'http://123.45.67.89:8000';

// Or with custom domain:
// const API_URL = 'https://api.yourdomain.com';
```

Commit and push:
```bash
git add config.js
git commit -m "Configure API URL"
git push
```

---

## ⚙️ VPS Configuration

### Enable CORS

CORS is already added! The API accepts requests from:
- ✅ `localhost` (for local development)
- ✅ `*.github.io` (GitHub Pages)

To add your custom domain, edit `app/api/routes.py`:

```python
allow_origins=[
    "https://YOUR_USERNAME.github.io",
    "https://leads.yourdomain.com",  # Add your domain
],
```

Then rebuild container:
```bash
docker-compose down
docker-compose build
docker-compose up -d
```

### Open Firewall (if needed)

If your VPS firewall blocks external requests:

```bash
# Allow API port
sudo ufw allow 8000/tcp
sudo ufw reload
```

---

## 🌐 Custom Domain (Optional)

### GitHub Pages Side

1. Go to repo **Settings** → **Pages**
2. Custom domain: `leads.yourdomain.com`
3. Click **Save**

### DNS Configuration

Add CNAME record in your domain provider:

```
Type: CNAME
Name: leads
Value: YOUR_USERNAME.github.io
TTL: 3600
```

### Update config.js

```javascript
const API_URL = 'https://api.yourdomain.com';
```

---

## 🧪 Local Development

Test locally before deploying:

```bash
# Serve locally
python3 -m http.server 8080

# Or use npx
npx serve .
```

Open http://localhost:8080

**Important**: Update `config.js` to point to your VPS:
```javascript
const API_URL = 'http://YOUR_VPS_IP:8000';
```

---

## 📋 Files Overview

```
portal/
├── index.html          # Landing page with pricing
├── dashboard.html      # Customer dashboard
├── leads.html          # Leads browser
├── style.css          # All styles (modern, responsive)
├── config.js          # API configuration
├── app.js             # Core logic (signup, login, modals)
├── dashboard.js       # Dashboard-specific code
├── leads.js           # Leads browser logic
└── README.md          # This file
```

---

## 🎨 Features

### Landing Page
- Hero section
- Pricing table (3 tiers)
- Features showcase
- How it works
- Signup modal

### Dashboard
- Account stats (plan, usage, status)
- Progress bars
- Quick actions (view leads, API key, export, settings)
- Recent leads preview

### Leads Browser
- Full table view
- Multi-filter (search, source, score, intent)
- Sorting (click column headers)
- Pagination
- Lead detail modal
- CSV export

---

## 🔐 Security Notes

### API Keys
- Stored in localStorage
- Never exposed in URLs (cleaned after login)
- Include in `X-API-Key` header for API calls

### CORS
- Restricts which domains can call your API
- Configured on VPS side
- Protects against unauthorized access

### HTTPS
- GitHub Pages provides free HTTPS
- Always use HTTPS in production
- Custom domains get automatic SSL

---

## 🐛 Troubleshooting

### "Failed to fetch" errors

**Cause**: CORS or network issue

**Fix**:
1. Check `config.js` has correct API URL
2. Verify API is running: `curl http://YOUR_VPS:8000/health`
3. Check VPS firewall allows port 8000
4. Ensure CORS is enabled (already done)

### Portal loads but shows "No leads"

**Cause**: API key invalid or no subscription

**Fix**:
1. Test signup flow: Subscribe → Get API key → Login
2. Verify API key works: `curl -H "X-API-Key: YOUR_KEY" http://YOUR_VPS:8000/leads`

### Signup redirects to Stripe but doesn't return

**Cause**: Stripe payment link not configured

**Fix**:
1. Check Stripe keys in VPS `.env`
2. Test webhook: `curl http://YOUR_VPS:8000/webhook/stripe`

### Can't login to dashboard

**Cause**: Invalid API key

**Fix**:
1. Use API key from signup confirmation
2. Or subscribe again to get new key
3. Check browser console for errors

---

## 📊 Usage Flow

```
1. User visits portal (GitHub Pages)
   ↓
2. Clicks "Start Trial" on pricing
   ↓
3. Enters email, name in modal
   ↓
4. Portal calls VPS API: POST /subscribe
   ↓
5. API returns: {api_key, payment_link}
   ↓
6. User redirected to Stripe checkout
   ↓
7. Completes payment (7-day trial starts)
   ↓
8. Returns to dashboard with API key
   ↓
9. Dashboard loads account data via API
   ↓
10. User browses leads, exports CSV, manages account
```

---

## 🎯 Next Steps After Deployment

### 1. Test Signup Flow
- Click "Start Trial"
- Enter test email
- Complete Stripe payment (use test card: 4242 4242 4242 4242)
- Verify dashboard loads

### 2. Customize Branding
- Edit hero text in `index.html`
- Update colors in `style.css` (CSS variables at top)
- Add logo image

### 3. Add Analytics
- Google Analytics
- Plausible
- Fathom

### 4. Set Up Custom Domain
- Better branding
- Professional appearance
- Easier to remember

---

## 🔄 Updating Portal

```bash
# Make changes to HTML/CSS/JS
git add .
git commit -m "Update portal"
git push

# GitHub Pages automatically rebuilds (1-2 minutes)
```

---

## 💡 Tips

### Performance
- All static files, loads instantly
- No server required
- CDN-backed by GitHub

### SEO
- Add meta tags to `<head>`
- Create sitemap.xml
- Add robots.txt

### Mobile
- Responsive design included
- Test on mobile devices
- Add PWA manifest for "Add to Home Screen"

---

## ✅ Deployment Checklist

Before going live:

- [ ] Update `config.js` with VPS API URL
- [ ] Test signup flow end-to-end
- [ ] Verify Stripe webhooks working
- [ ] Enable HTTPS (automatic on GitHub Pages)
- [ ] Test on mobile devices
- [ ] Set up custom domain (optional)
- [ ] Add analytics (optional)
- [ ] Update branding/copy
- [ ] Test all features (dashboard, leads, export)

---

## 🆘 Need Help?

**Portal Issues**: Check browser console (F12) for errors
**API Issues**: Check VPS logs: `docker-compose logs -f`
**Payment Issues**: Check Stripe dashboard for events

---

**Your portal is ready to deploy!** 🚀

Push to GitHub, enable Pages, and you're live in minutes.
