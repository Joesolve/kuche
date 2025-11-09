# SaloneLang - Sierra Leonean Language Platform

<div align="center">

![SaloneLang Logo](https://via.placeholder.com/150)

**Digitizing Sierra Leonean Languages with AI**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Python 3.10+](https://img.shields.io/badge/python-3.10+-blue.svg)](https://www.python.org/downloads/)
[![React 18](https://img.shields.io/badge/react-18-blue.svg)](https://reactjs.org/)
[![FastAPI](https://img.shields.io/badge/fastapi-0.104-green.svg)](https://fastapi.tiangolo.com/)

[Demo](https://demo.salonelang.sl) • [Documentation](https://docs.salonelang.sl) • [API Reference](https://api.salonelang.sl/docs)

</div>

---

## 🌍 Overview

SaloneLang is a comprehensive platform for **Text-to-Speech (TTS)**, **Speech-to-Text (STT)**, and **Screen Recording** in Sierra Leonean languages, starting with **Krio** and **Mende**.

### Key Features

- **🔊 Text-to-Speech**: Convert written Krio/Mende text into natural-sounding audio
- **🎤 Speech-to-Text**: Transcribe spoken Krio/Mende into written text
- **🎥 Screen Recording**: Record tutorials and demos with local language narration
- **📄 Batch Processing**: Convert multiple documents to audio files
- **🔌 API Integration**: Embed language services in your applications

### Use Cases

- 📱 **Mobile Banking** - Voice-guided transactions in local languages
- 🏛️ **Government Services** - Accessible public information (gov.sl)
- 📚 **Education** - Multilingual learning materials
- 💬 **WhatsApp Bots** - Customer service in Krio/Mende
- 💰 **Mobile Money** - Orange Money & Afrimoney in local languages
- 🌐 **WordPress Sites** - Translation plugin for NGOs

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and **npm** or **yarn**
- **Python** 3.10+
- **Docker** (optional, recommended)
- **PostgreSQL** 14+ (for production)

### Installation

#### Option 1: Docker (Recommended)

```bash
# Clone the repository
git clone https://github.com/yourusername/salonelang-platform.git
cd salonelang-platform

# Start all services with Docker Compose
docker-compose up -d

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

#### Option 2: Manual Setup

**Backend Setup:**

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Run the server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Frontend Setup:**

```bash
cd frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your API URL

# Run the development server
npm run dev

# Access at http://localhost:3000
```

---

## 📖 Documentation

### API Endpoints

#### Text-to-Speech

```http
POST /api/v1/tts/synthesize
Content-Type: application/json

{
  "text": "Kushɛ! Aw di bɔdi?",
  "language": "krio",
  "voice": "male",
  "speed": 1.0
}
```

**Response:**
```json
{
  "audio_data": "base64_encoded_audio...",
  "format": "wav",
  "duration": 3.5,
  "sample_rate": 22050
}
```

#### Speech-to-Text

```http
POST /api/v1/stt/transcribe
Content-Type: multipart/form-data

audio: [audio file]
language: "krio"
```

**Response:**
```json
{
  "text": "Kushɛ! Aw di bɔdi?",
  "language": "krio",
  "confidence": 0.95,
  "segments": [...]
}
```

### Integration Examples

#### JavaScript/Node.js

```javascript
const axios = require('axios');
const fs = require('fs');

// Text-to-Speech
async function textToSpeech() {
  const response = await axios.post('http://localhost:8000/api/v1/tts/synthesize', {
    text: 'Kushɛ! Aw di bɔdi?',
    language: 'krio',
    voice: 'male',
    speed: 1.0
  });

  // Save audio file
  const audioData = Buffer.from(response.data.audio_data, 'base64');
  fs.writeFileSync('output.wav', audioData);
}

// Speech-to-Text
async function speechToText() {
  const FormData = require('form-data');
  const form = new FormData();
  form.append('audio', fs.createReadStream('audio.wav'));
  form.append('language', 'krio');

  const response = await axios.post(
    'http://localhost:8000/api/v1/stt/transcribe',
    form,
    { headers: form.getHeaders() }
  );

  console.log('Transcription:', response.data.text);
}
```

#### Python

```python
import requests
import base64

# Text-to-Speech
def text_to_speech():
    response = requests.post(
        'http://localhost:8000/api/v1/tts/synthesize',
        json={
            'text': 'Kushɛ! Aw di bɔdi?',
            'language': 'krio',
            'voice': 'male',
            'speed': 1.0
        }
    )
    
    # Save audio file
    audio_data = base64.b64decode(response.json()['audio_data'])
    with open('output.wav', 'wb') as f:
        f.write(audio_data)

# Speech-to-Text
def speech_to_text():
    with open('audio.wav', 'rb') as f:
        files = {'audio': f}
        data = {'language': 'krio'}
        response = requests.post(
            'http://localhost:8000/api/v1/stt/transcribe',
            files=files,
            data=data
        )
    
    print('Transcription:', response.json()['text'])
```

#### WhatsApp (Meta Cloud API)

```javascript
const { Client } = require('whatsapp-web.js');
const axios = require('axios');

const client = new Client();

client.on('message', async (message) => {
  // Handle voice messages
  if (message.hasMedia && message.type === 'audio') {
    const media = await message.downloadMedia();
    
    // Transcribe using SaloneLang API
    const transcription = await axios.post('http://localhost:8000/api/v1/stt/transcribe', {
      audio: media.data,
      language: 'krio'
    });
    
    await message.reply(`You said: ${transcription.data.text}`);
  }
  
  // Handle text messages - respond with voice
  if (message.type === 'chat') {
    const tts = await axios.post('http://localhost:8000/api/v1/tts/synthesize', {
      text: message.body,
      language: 'krio',
      voice: 'female'
    });
    
    // Send voice message
    const audioBuffer = Buffer.from(tts.data.audio_data, 'base64');
    await message.reply(new MessageMedia('audio/wav', audioBuffer.toString('base64')));
  }
});

client.initialize();
```

#### WordPress Plugin

See `/integrations/wordpress-plugin/` for complete plugin code.

```php
<?php
// Example WordPress integration
function salonelang_translate_post($content) {
    $api_url = 'http://localhost:8000/api/v1/tts/synthesize';
    
    $response = wp_remote_post($api_url, [
        'body' => json_encode([
            'text' => strip_tags($content),
            'language' => 'krio',
            'voice' => 'female'
        ]),
        'headers' => ['Content-Type' => 'application/json']
    ]);
    
    $audio_data = json_decode(wp_remote_retrieve_body($response), true);
    
    // Add audio player to post
    return $content . '<audio src="data:audio/wav;base64,' . $audio_data['audio_data'] . '" controls></audio>';
}
add_filter('the_content', 'salonelang_translate_post');
?>
```

---

## 🗂️ Project Structure

```
salonelang-platform/
├── frontend/                 # React web application
│   ├── src/
│   │   ├── components/      # UI components
│   │   │   ├── TextToSpeech.tsx
│   │   │   ├── SpeechToText.tsx
│   │   │   ├── ScreenRecorder.tsx
│   │   │   └── FileProcessor.tsx
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                  # FastAPI Python server
│   ├── main.py              # Main API endpoints
│   ├── models/              # ML models
│   │   ├── krio_tts.pth
│   │   ├── krio_stt.pth
│   │   ├── mende_tts.pth
│   │   └── mende_stt.pth
│   ├── utils/               # Helper functions
│   ├── requirements.txt
│   └── .env.example
│
├── docs/                     # Documentation
│   ├── API.md
│   ├── INTEGRATIONS.md
│   └── CONTRIBUTING.md
│
├── integrations/            # Integration examples
│   ├── wordpress-plugin/
│   ├── whatsapp-bot/
│   ├── mobile-app/
│   └── banking-ussd/
│
├── datasets/                # Training data
│   ├── krio/
│   │   ├── audio/
│   │   └── transcripts/
│   └── mende/
│       ├── audio/
│       └── transcripts/
│
├── docker-compose.yml
├── Dockerfile
├── README.md
└── LICENSE
```

---

## 🔧 Configuration

### Environment Variables

**Backend (.env):**

```env
# API Configuration
API_HOST=0.0.0.0
API_PORT=8000
DEBUG=True

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/salonelang
MONGODB_URL=mongodb://localhost:27017/salonelang

# Cloud Storage
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_S3_BUCKET=salonelang-audio

# Authentication
JWT_SECRET_KEY=your-secret-key-here
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# ML Models
TTS_MODEL_PATH=./models/
STT_MODEL_PATH=./models/
DEVICE=cuda  # or cpu

# API Keys for integrations
WHATSAPP_API_KEY=your_key
ORANGE_MONEY_API_KEY=your_key
```

**Frontend (.env):**

```env
VITE_API_URL=http://localhost:8000
VITE_APP_NAME=SaloneLang
VITE_ENABLE_ANALYTICS=false
```

---

## 🧪 Development

### Running Tests

```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend
npm test
```

### Code Quality

```bash
# Backend linting
cd backend
black .
flake8 .
mypy .

# Frontend linting
cd frontend
npm run lint
```

### Adding New Languages

1. Collect audio data (100+ hours) and transcriptions
2. Train TTS and STT models (see `/training/README.md`)
3. Add language to `backend/main.py`:

```python
SUPPORTED_LANGUAGES = ["krio", "mende", "temne"]  # Add your language
```

4. Update frontend language selector
5. Test thoroughly with native speakers

---

## 🤝 Contributing

We welcome contributions! See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

### Ways to Contribute

- 🎙️ **Record audio** - Help us build training datasets
- 🌐 **Translate** - Add UI translations
- 🐛 **Report bugs** - Create GitHub issues
- 💻 **Code** - Submit pull requests
- 📝 **Documentation** - Improve guides and examples
- 🎨 **Design** - UI/UX improvements

---

## 📊 Roadmap

### Phase 1: MVP (Months 1-3) ✅
- [x] Basic TTS and STT functionality
- [x] Web interface
- [x] REST API
- [x] Documentation

### Phase 2: Language Models (Months 4-6) 🚧
- [ ] Collect 100+ hours Krio audio
- [ ] Collect 100+ hours Mende audio
- [ ] Train custom TTS models
- [ ] Train custom STT models
- [ ] Model evaluation

### Phase 3: Advanced Features (Months 7-9)
- [ ] Screen recording with captions
- [ ] Batch file processing
- [ ] Real-time transcription
- [ ] Mobile apps (iOS/Android)

### Phase 4: Integrations (Months 10-12)
- [ ] WhatsApp Business API
- [ ] WordPress plugin
- [ ] Banking USSD integration
- [ ] Government portal widget
- [ ] Mobile money SDK

### Phase 5: Scale (Months 13-18)
- [ ] Add Temne, Limba languages
- [ ] Offline mode
- [ ] Edge deployment
- [ ] Enterprise features

---

## 📜 License

This project is licensed under the MIT License - see [LICENSE](./LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Language Resources**: Based on historical Krio and Mende grammars and vocabularies
- **ML Models**: Built on Whisper (OpenAI), Coqui TTS, and Wav2Vec 2.0
- **Community**: Thanks to all contributors and data providers
- **Funding**: [List funders/grants here]

---

## 📞 Contact

- **Website**: [https://salonelang.sl](https://salonelang.sl)
- **Email**: info@salonelang.sl
- **Twitter**: [@SaloneLang](https://twitter.com/SaloneLang)
- **GitHub**: [github.com/salonelang](https://github.com/salonelang)

---

<div align="center">

**Made with ❤️ in Sierra Leone**

[⬆ Back to Top](#salonelang---sierra-leonean-language-platform)

</div>
