/**
 * WhatsApp Business API Integration for SaloneLang
 * 
 * This example shows how to integrate SaloneLang's TTS and STT
 * capabilities with WhatsApp Business API to provide customer
 * service in Krio and Mende languages.
 * 
 * Use cases:
 * - Banking customer service
 * - Mobile money support
 * - Government information hotline
 * - Educational resources
 */

const express = require('express');
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

// Configuration
const SALONELANG_API = process.env.SALONELANG_API_URL || 'http://localhost:8000';
const WHATSAPP_API = process.env.WHATSAPP_API_URL;
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;

/**
 * Convert text to speech using SaloneLang API
 */
async function textToSpeech(text, language = 'krio', voice = 'female') {
  try {
    const response = await axios.post(`${SALONELANG_API}/api/v1/tts/synthesize`, {
      text,
      language,
      voice,
      speed: 1.0,
      format: 'mp3'
    });

    return {
      audioData: response.data.audio_data,
      duration: response.data.duration
    };
  } catch (error) {
    console.error('TTS Error:', error.message);
    throw error;
  }
}

/**
 * Convert speech to text using SaloneLang API
 */
async function speechToText(audioBuffer, language = 'krio') {
  try {
    const form = new FormData();
    form.append('audio', audioBuffer, {
      filename: 'audio.ogg',
      contentType: 'audio/ogg'
    });
    form.append('language', language);

    const response = await axios.post(
      `${SALONELANG_API}/api/v1/stt/transcribe`,
      form,
      {
        headers: {
          ...form.getHeaders()
        }
      }
    );

    return {
      text: response.data.text,
      confidence: response.data.confidence
    };
  } catch (error) {
    console.error('STT Error:', error.message);
    throw error;
  }
}

/**
 * Download WhatsApp media (audio)
 */
async function downloadWhatsAppMedia(mediaId) {
  try {
    // Get media URL
    const mediaResponse = await axios.get(
      `https://graph.facebook.com/v18.0/${mediaId}`,
      {
        headers: {
          'Authorization': `Bearer ${WHATSAPP_TOKEN}`
        }
      }
    );

    const mediaUrl = mediaResponse.data.url;

    // Download media
    const audioResponse = await axios.get(mediaUrl, {
      headers: {
        'Authorization': `Bearer ${WHATSAPP_TOKEN}`
      },
      responseType: 'arraybuffer'
    });

    return Buffer.from(audioResponse.data);
  } catch (error) {
    console.error('Media download error:', error.message);
    throw error;
  }
}

/**
 * Send WhatsApp text message
 */
async function sendWhatsAppText(to, message) {
  try {
    await axios.post(
      `https://graph.facebook.com/v18.0/${PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: 'whatsapp',
        to: to,
        type: 'text',
        text: { body: message }
      },
      {
        headers: {
          'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );
  } catch (error) {
    console.error('Send message error:', error.message);
  }
}

/**
 * Send WhatsApp audio message
 */
async function sendWhatsAppAudio(to, audioBase64) {
  try {
    // Convert base64 to buffer
    const audioBuffer = Buffer.from(audioBase64, 'base64');
    
    // Save temporarily
    const tempPath = path.join(__dirname, 'temp_audio.mp3');
    fs.writeFileSync(tempPath, audioBuffer);

    // Upload media to WhatsApp
    const form = new FormData();
    form.append('messaging_product', 'whatsapp');
    form.append('file', fs.createReadStream(tempPath), {
      filename: 'audio.mp3',
      contentType: 'audio/mpeg'
    });

    const uploadResponse = await axios.post(
      `https://graph.facebook.com/v18.0/${PHONE_NUMBER_ID}/media`,
      form,
      {
        headers: {
          'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
          ...form.getHeaders()
        }
      }
    );

    const mediaId = uploadResponse.data.id;

    // Send audio message
    await axios.post(
      `https://graph.facebook.com/v18.0/${PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: 'whatsapp',
        to: to,
        type: 'audio',
        audio: { id: mediaId }
      },
      {
        headers: {
          'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );

    // Clean up temp file
    fs.unlinkSync(tempPath);
  } catch (error) {
    console.error('Send audio error:', error.message);
  }
}

/**
 * Process incoming WhatsApp messages
 */
async function handleIncomingMessage(message, from) {
  const messageType = message.type;

  if (messageType === 'text') {
    // User sent text - respond with audio in Krio
    const userText = message.text.body;
    console.log(`Received text from ${from}: ${userText}`);

    // Generate audio response
    const { audioData } = await textToSpeech(userText, 'krio', 'female');
    
    // Send audio back
    await sendWhatsAppAudio(from, audioData);
    
    // Also send text confirmation
    await sendWhatsAppText(from, `✅ Audio response sent in Krio`);

  } else if (messageType === 'audio') {
    // User sent audio - transcribe it
    const mediaId = message.audio.id;
    console.log(`Received audio from ${from}`);

    try {
      // Download audio
      const audioBuffer = await downloadWhatsAppMedia(mediaId);
      
      // Transcribe
      const { text, confidence } = await speechToText(audioBuffer, 'krio');
      
      // Send transcription back
      await sendWhatsAppText(
        from,
        `🎤 Transcription (${(confidence * 100).toFixed(1)}% confidence):\n\n${text}`
      );
    } catch (error) {
      await sendWhatsAppText(
        from,
        '❌ Sorry, could not transcribe your audio. Please try again.'
      );
    }

  } else if (messageType === 'button') {
    // Handle button responses
    const buttonPayload = message.button.payload;
    
    if (buttonPayload === 'change_to_mende') {
      await sendWhatsAppText(from, '✅ Language changed to Mende');
    } else if (buttonPayload === 'change_to_krio') {
      await sendWhatsAppText(from, '✅ Language changed to Krio');
    }
  }
}

/**
 * WhatsApp Webhook - Verification
 */
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  const VERIFY_TOKEN = process.env.WEBHOOK_VERIFY_TOKEN || 'salonelang_verify_token';

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('Webhook verified');
    res.status(200).send(challenge);
  } else {
    res.status(403).send('Verification failed');
  }
});

/**
 * WhatsApp Webhook - Message Handler
 */
app.post('/webhook', async (req, res) => {
  const body = req.body;

  if (body.object === 'whatsapp_business_account') {
    for (const entry of body.entry) {
      for (const change of entry.changes) {
        if (change.field === 'messages') {
          const value = change.value;

          // Check for messages
          if (value.messages && value.messages.length > 0) {
            const message = value.messages[0];
            const from = message.from;

            // Process message (don't await to respond quickly)
            handleIncomingMessage(message, from).catch(error => {
              console.error('Message processing error:', error);
            });
          }

          // Check for statuses
          if (value.statuses && value.statuses.length > 0) {
            const status = value.statuses[0];
            console.log(`Message status: ${status.status}`);
          }
        }
      }
    }

    // Respond to WhatsApp quickly
    res.status(200).send('EVENT_RECEIVED');
  } else {
    res.status(404).send('Not found');
  }
});

/**
 * Example: Banking Customer Service Bot
 */
const bankingResponses = {
  krio: {
    greeting: 'Kushɛ! Welkam to SaloneLang Bank. Aw a kin ɛp yu tide?',
    balance: 'Yu akawnt balans na Le ',
    transfer: 'Fɔ transfɛr mɔni, tel mi di amawnt ɛn di rikayn nɔmba.',
    goodbye: 'Tɛnki fɔ yuz SaloneLang Bank. Gud bay!'
  },
  mende: {
    greeting: 'Bua! I bi ngi SaloneLang Bank. Bi hu nya ma?',
    balance: 'Bi akawnt balans lo ',
    transfer: 'Fɔ transf mɔni, nde nya amawnt ɛn rikayn nɔmba.',
    goodbye: 'Baraka! Gud bay!'
  }
};

/**
 * Banking Bot Handler
 */
app.post('/banking-bot', async (req, res) => {
  const { from, message, language = 'krio' } = req.body;

  const command = message.toLowerCase();

  let response = '';
  if (command.includes('balance') || command.includes('balans')) {
    response = bankingResponses[language].balance + 'Le 500,000';
  } else if (command.includes('transfer') || command.includes('transfɛr')) {
    response = bankingResponses[language].transfer;
  } else if (command.includes('bye') || command.includes('bay')) {
    response = bankingResponses[language].goodbye;
  } else {
    response = bankingResponses[language].greeting;
  }

  // Convert to speech
  const { audioData } = await textToSpeech(response, language, 'female');
  
  // Send response
  await sendWhatsAppText(from, response);
  await sendWhatsAppAudio(from, audioData);

  res.json({ success: true, response });
});

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'WhatsApp Integration',
    timestamp: new Date().toISOString()
  });
});

// Start server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 WhatsApp Integration Server running on port ${PORT}`);
  console.log(`📱 Webhook URL: http://localhost:${PORT}/webhook`);
  console.log(`🏦 Banking Bot URL: http://localhost:${PORT}/banking-bot`);
});

module.exports = app;
