# WTD Martial Arts Pricing Calculator - Wix Integration

# WTD Registration System

A modern, tablet-optimized registration system for White Tiger & Dragon Martial Arts.

## 🥋 Features

- **Digital Registration Forms** - Complete student registration with all required fields
- **Bus Pickup Integration** - Supports 9 partner schools for After School Care students
- **Master Waiver System** - One-click to accept all waivers
- **Real-time Database** - Instant data saving to Airtable
- **Bilingual Support** - English and Spanish language options
- **Tablet Optimized** - Touch-friendly interface for walk-in customers
- **Digital Signatures** - Electronic signature capture with date stamps

## 🚀 Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Database**: Airtable (real-time, no CORS issues)
- **Deployment**: Ready for Vercel, Netlify, or GitHub Pages

## 🔒 Security

- API credentials are stored in environment variables
- Never commit `.env` files to version control
- Production deployments use secure environment variable management

## 🛠️ Local Development

1. Clone the repository
2. Install dependencies: `npm install`
3. Create `.env` file with your Airtable credentials (not included in repo)
4. Run development server: `npm run dev`
5. Build for production: `npm run build`

Built with ❤️ for White Tiger & Dragon Martial Arts

## Features

- **Interactive Pricing Calculator**: Calculate tuition for various martial arts programs
- **Multi-Program Support**: Group classes (Kenpo, MMA, Combos), Private lessons, Camps
- **Registration Forms**: Complete student registration with medical info and waivers
- **Square Integration**: Direct redirect to Square subscription checkout
- **Google Sheets Database**: Automatic form data collection
- **Multilingual**: English and Spanish support
- **Responsive Design**: Works on all devices
- **Wix Embeddable**: Specifically designed for Wix iframe embedding

## Quick Start

### 1. Setup Google Sheets Integration
1. Create a new Google Sheet
2. Deploy the Google Apps Script from `google-apps-script.js`
3. Update configuration with your Script URL and Sheet ID

### 2. Setup Square Subscriptions
1. Create subscription plans in Square Dashboard
2. Follow `SQUARE_SETUP_GUIDE.md` for detailed instructions
3. Update plan IDs in the app configuration

### 3. Configure the App
Update `AppWithIntegrations.tsx` with your:
- Google Apps Script URL
- Google Sheet ID
- Square Plan IDs
- Square Merchant ID

### 4. Build and Deploy
```bash
npm install
npm run build
```

### 5. Embed in Wix
1. Add HTML iframe element in Wix Editor
2. Use the built code from `wix-embed.html`
3. Add message handler code to your Wix page

## Programs Supported

### Group Classes
- **After-School Care**: $120-350/month
- **Kenpo & Traditional Weapons**: $85-250/month  
- **MMA/BJJ/Kickboxing**: $85-250/month
- **Kenpo + MMA Combo**: $127.50-375/month

### Private Classes
- **Private Kenpo**: $160-320/month
- **Private MMA**: $160-320/month

### Camps
- **Daily Camp**: $70-80/day
- **Weekly Camp**: $175-200/week
- **Summer Camp**: $1500-1700/summer

## File Structure

```
├── components/              # React components
├── constants/              # Pricing and translations
├── AppWithIntegrations.tsx # Enhanced app with integrations
├── wix-embed.html         # Wix embedding template
├── google-apps-script.js  # Google Apps Script code
├── SQUARE_SETUP_GUIDE.md  # Square configuration guide
└── DEPLOYMENT_GUIDE.md    # Complete setup instructions
```

For complete setup instructions, see `DEPLOYMENT_GUIDE.md`

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
