# SaloneLang Platform - Quick Start Guide

Welcome! This guide will help you get the SaloneLang platform up and running in minutes.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Quick Start (Docker)](#quick-start-docker)
3. [Manual Setup](#manual-setup)
4. [Testing the API](#testing-the-api)
5. [Next Steps](#next-steps)
6. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before you begin, ensure you have:

- **Docker & Docker Compose** (recommended) OR
- **Node.js 18+** and **Python 3.10+**
- **Git**
- **4GB+ RAM** available
- **10GB+ disk space** for models

---

## Quick Start (Docker)

### Step 1: Clone the Repository

```bash
git clone https://github.com/yourusername/salonelang-platform.git
cd salonelang-platform
```

### Step 2: Start All Services

```bash
docker-compose up -d
```

This will start:
- Frontend (React) on http://localhost:3000
- Backend (FastAPI) on http://localhost:8000
- PostgreSQL database
- MongoDB for language data
- Redis for caching

### Step 3: Access the Application

Open your browser and navigate to:
- **Web App**: http://localhost:3000
- **API Docs**: http://localhost:8000/docs
- **API Health**: http://localhost:8000/health

### Step 4: Test the API

```bash
# Test Text-to-Speech
curl -X POST "http://localhost:8000/api/v1/tts/synthesize" \
  -H "Content-Type: application/json" \
  -d '{"text": "Kushɛ! Aw di bɔdi?", "language": "krio", "voice": "male"}'

# Check API health
curl http://localhost:8000/health
```

✅ **You're all set!** Skip to [Testing the API](#testing-the-api)

---

## Manual Setup

### Backend Setup

#### 1. Navigate to Backend Directory

```bash
cd backend
```

#### 2. Create Virtual Environment

```bash
python -m venv venv

# Activate on Linux/Mac:
source venv/bin/activate

# Activate on Windows:
venv\Scripts\activate
```

#### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

#### 4. Set Up Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and configure:
```env
DATABASE_URL=postgresql://localhost:5432/salonelang
MONGODB_URL=mongodb://localhost:27017/salonelang
JWT_SECRET_KEY=your-secret-key-here
```

#### 5. Run Database Migrations

```bash
# Make sure PostgreSQL and MongoDB are running
alembic upgrade head
```

#### 6. Start Backend Server

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend should now be running at: http://localhost:8000

### Frontend Setup

#### 1. Navigate to Frontend Directory

```bash
cd frontend
```

#### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

#### 3. Set Up Environment Variables

```bash
cp .env.example .env
```

Edit `.env`:
```env
VITE_API_URL=http://localhost:8000
```

#### 4. Start Development Server

```bash
npm run dev
# or
yarn dev
```

Frontend should now be running at: http://localhost:3000

---

## Testing the API

### 1. Using the Interactive API Docs

Visit http://localhost:8000/docs to access Swagger UI:
- Click on any endpoint
- Click "Try it out"
- Fill in parameters
- Click "Execute"

### 2. Using cURL

**Text-to-Speech:**
```bash
curl -X POST "http://localhost:8000/api/v1/tts/synthesize" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Kushɛ! Welkam to SaloneLang",
    "language": "krio",
    "voice": "female",
    "speed": 1.0
  }' \
  | jq '.audio_data' -r | base64 -d > output.wav
```

**Speech-to-Text:**
```bash
curl -X POST "http://localhost:8000/api/v1/stt/transcribe" \
  -F "audio=@your_audio.wav" \
  -F "language=krio"
```

### 3. Using Python

```python
import requests
import base64

# Text-to-Speech
response = requests.post(
    'http://localhost:8000/api/v1/tts/synthesize',
    json={
        'text': 'Kushɛ! Aw di bɔdi?',
        'language': 'krio',
        'voice': 'male',
        'speed': 1.0
    }
)

# Save audio
audio_data = base64.b64decode(response.json()['audio_data'])
with open('output.wav', 'wb') as f:
    f.write(audio_data)

print('Audio saved to output.wav')
```

### 4. Using JavaScript

```javascript
// Text-to-Speech
const response = await fetch('http://localhost:8000/api/v1/tts/synthesize', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    text: 'Kushɛ! Welkam to SaloneLang',
    language: 'krio',
    voice: 'female',
    speed: 1.0
  })
});

const data = await response.json();
console.log('Duration:', data.duration, 'seconds');

// Create audio element
const audioBlob = new Blob(
  [Uint8Array.from(atob(data.audio_data), c => c.charCodeAt(0))],
  { type: 'audio/wav' }
);
const audioUrl = URL.createObjectURL(audioBlob);
const audio = new Audio(audioUrl);
audio.play();
```

---

## Next Steps

### 1. Add Training Data

To improve model quality:

```bash
# Create data directory structure
mkdir -p datasets/krio/{audio,transcripts}
mkdir -p datasets/mende/{audio,transcripts}

# Add your audio files and transcriptions
# See docs/DATA_COLLECTION.md for guidelines
```

### 2. Train Custom Models

```bash
cd training

# Train Krio TTS model
python train_tts.py --language krio --data-dir ../datasets/krio

# Train Krio STT model
python train_stt.py --language krio --data-dir ../datasets/krio
```

### 3. Deploy to Production

See [DEPLOYMENT.md](./DEPLOYMENT.md) for:
- AWS deployment
- Google Cloud deployment
- Azure deployment
- Custom server deployment

### 4. Integrate with Your Apps

Check out integration examples:
- [WhatsApp Bot](./integrations/whatsapp-bot.js)
- [WordPress Plugin](./integrations/wordpress-plugin/)
- [Mobile Apps](./integrations/mobile-app/)
- [Banking USSD](./integrations/banking-ussd/)

---

## Troubleshooting

### Backend won't start

**Error**: `ModuleNotFoundError: No module named 'fastapi'`

**Solution**:
```bash
pip install -r requirements.txt
```

**Error**: `Could not connect to database`

**Solution**: Make sure PostgreSQL is running:
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Start PostgreSQL
sudo systemctl start postgresql
```

### Frontend won't start

**Error**: `Cannot find module 'react'`

**Solution**:
```bash
rm -rf node_modules package-lock.json
npm install
```

**Error**: `Port 3000 already in use`

**Solution**:
```bash
# Kill process on port 3000
kill -9 $(lsof -t -i:3000)

# Or use different port
npm run dev -- --port 3001
```

### Docker issues

**Error**: `Cannot connect to the Docker daemon`

**Solution**:
```bash
# Start Docker
sudo systemctl start docker

# Add user to docker group (Linux)
sudo usermod -aG docker $USER
newgrp docker
```

**Error**: `Port already allocated`

**Solution**:
```bash
# Stop all containers
docker-compose down

# Remove all containers
docker-compose rm -f

# Restart
docker-compose up -d
```

### API errors

**Error**: `404 Not Found`

**Solution**: Check that backend is running and API URL is correct:
```bash
curl http://localhost:8000/health
```

**Error**: `500 Internal Server Error`

**Solution**: Check backend logs:
```bash
# Docker
docker-compose logs backend

# Manual setup
# Check terminal where uvicorn is running
```

### Models not loading

**Error**: `Model file not found`

**Solution**: Download pre-trained models:
```bash
cd backend/models

# Download Krio models
wget https://salonelang.sl/models/krio_tts.pth
wget https://salonelang.sl/models/krio_stt.pth

# Download Mende models
wget https://salonelang.sl/models/mende_tts.pth
wget https://salonelang.sl/models/mende_stt.pth
```

---

## Getting Help

- 📖 **Documentation**: [docs.salonelang.sl](https://docs.salonelang.sl)
- 💬 **Community Forum**: [forum.salonelang.sl](https://forum.salonelang.sl)
- 🐛 **Report Bugs**: [github.com/salonelang/platform/issues](https://github.com/salonelang/platform/issues)
- 📧 **Email**: support@salonelang.sl

---

## Resources

- [API Documentation](./docs/API.md)
- [Integration Guide](./docs/INTEGRATIONS.md)
- [Contributing Guide](./CONTRIBUTING.md)
- [Data Collection Guide](./docs/DATA_COLLECTION.md)
- [Model Training Guide](./docs/TRAINING.md)

---

**🎉 Happy Building!**

Made with ❤️ in Sierra Leone
