import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API Route: Get Weather
  app.get('/api/weather', async (req, res) => {
    try {
      const { lat, lon, city } = req.query;
      const apiKey = process.env.OPENWEATHER_API_KEY;

      if (apiKey) {
        const url = lat && lon 
          ? `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
          : `https://api.openweathermap.org/data/2.5/weather?q=${city || 'Mumbai'}&appid=${apiKey}&units=metric`;
        
        const response = await fetch(url, {
          headers: { 'User-Agent': 'Mozilla/5.0 KrishiAI/1.0' }
        });
        if (!response.ok) throw new Error(`Weather API returned ${response.status}`);
        const data = await response.json();
        return res.json(data);
      } else {
        // Fallback to wttr.in if no API key
        const location = lat && lon ? `${lat},${lon}` : (city || 'Mumbai');
        const response = await fetch(`https://wttr.in/${location}?format=j1`, {
          headers: { 'User-Agent': 'curl/7.64.1' } // wttr.in likes curl-like User-Agents
        });
        if (!response.ok) throw new Error(`Fallback weather service returned ${response.status}`);
        const data = await response.json();
        
        const current = data.current_condition[0];
        const area = data.nearest_area[0];

        // Map wttr.in to a common format
        return res.json({
          name: area.areaName[0].value,
          main: {
            temp: parseFloat(current.temp_C),
            humidity: parseInt(current.humidity)
          },
          weather: [{ description: current.weatherDesc[0].value }]
        });
      }
    } catch (error) {
      console.error('Weather Error:', error);
      res.status(500).json({ error: 'Failed to fetch weather' });
    }
  });

  // API Route: Analyze Crop Image
  app.post('/api/analyze', async (req, res) => {
    try {
      const { image, language = 'en' } = req.body;
      if (!image) return res.status(400).json({ error: 'Image is required' });

      let prompt = `You are an expert agricultural scientist. Analyze this crop/plant image. 
      Identify any diseases, pests, or deficiencies. 
      For each issue found, provide:
      1. Diagnosis (Main name)
      2. Severity Level: Use icons (🔴 High, 🟡 Medium, 🟢 Low)
      3. Crop Impact: Brief explanation of how this affects yield or plant health.
      4. Root Cause: Environmental or biological reasons.
      5. Organic Solutions: Non-chemical treatments.
      6. Chemical Solutions: Precise chemical recommendations.
      7. Preventive Measures: How to avoid future recurrence.
      8. Confidence Level: percentage.
      
      Structure the response using clear headings and bold text for field users.`;
      
      if (language === 'hi') {
        prompt = `आप एक परिष्कृत कृषि विशेषज्ञ हैं। इस छवि का विश्लेषण करें।
        प्रत्येक समस्या के लिए ये जानकारी दें:
        1. निदान (बीमारी/कीट का नाम)
        2. गंभीरता स्तर: इन चिह्नों का उपयोग करें (🔴 उच्च, 🟡 मध्यम, 🟢 कम)
        3. फसल पर प्रभाव: यह उपज या पौधे के स्वास्थ्य को कैसे प्रभावित करता है।
        4. मुख्य कारण: बीमारी क्यों हुई।
        5. जैविक समाधान: प्राकृतिक उपचार।
        6. रासायनिक समाधान: दवाओं और खुराक की जानकारी।
        7. बचाव के तरीके: भविष्य के लिए सावधानियां।
        8. आत्मविश्वास स्तर: प्रतिशत।
        स्पष्ट और संक्षिप्त हिंदी में उत्तर दें।`;
      } else if (language === 'te') {
        prompt = `మీరు ప్రధాన వ్యవసాయ శాస్త్రవేత్త. ఈ పంట చిత్రాన్ని విశ్లేషించండి.
        ప్రతి సమస్యకు ఈ క్రింది వివరాలను అందించండి:
        1. వ్యాధి నిర్ధారణ (పేరు)
        2. తీవ్రత స్థాయి: ఈ చిహ్నాలను ఉపయోగించండి (🔴 అధికం, 🟡 మధ్యమం, 🟢 తక్కువ)
        3. పంటపై ప్రభావం: ఇది దిగుబడి లేదా మొక్క ఆరోగ్యాన్ని ఎలా దెబ్బతీస్తుంది.
        4. మూల కారణం: గాలి, నీరు లేదా ఇతర కారణాలు.
        5. సేంద్రీయ పరిష్కారాలు: సహజ మార్గాలు.
        6. రసాయన పరిష్కారాలు: మందుల వివరాలు.
        7. నివారణ చర్యలు: భవిష్యత్తులో రాకుండా తీసుకోవాల్సిన జాగ్రత్తలు.
        8. విశ్వసనీయత స్థాయి: శాతం.
        సరళమైన తెలుగులో స్పష్టంగా వివరించండి.`;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          {
            parts: [
              { text: prompt },
              { inlineData: { mimeType: 'image/jpeg', data: image.split(',')[1] } }
            ]
          }
        ],
        config: {
          temperature: 0.2,
          topP: 0.95,
        }
      });

      res.json({ result: response.text });
    } catch (error: any) {
      console.error('Gemini Analysis Error:', error);
      res.status(500).json({ error: 'Failed to analyze crop image' });
    }
  });

  // API Route: Advisory Chat
  app.post('/api/chat', async (req, res) => {
    try {
      const { message, history, language = 'en' } = req.body;
      
      let systemInstruction = "You are the Dhanyaverse AI Digital Advisor. Provide practical, scientific, yet simple farming advice. Focus on crop health, soil, and sustainable practices. Always include a disclaimer at the end about consulting local experts for critical decisions.";

      if (language === 'hi') {
        systemInstruction = "आप 'धान्यवर्स AI' के डिजिटल सलाहकार हैं। किसानों को सरल हिंदी में सलाह दें। वैज्ञानिक जानकारी को सरल शब्दों में समझाएं। हमेशा फसल सुरक्षा की बात करें और विशेषज्ञ से सलाह लेने की चेतावनी भी दें।";
      } else if (language === 'te') {
        systemInstruction = "మీరు 'ధాన్యవర్స్ AI' డిజిటల్ సలహాదారు. రైతులకు సరళమైన తెలుగులో సలహాలు ఇవ్వండి. శాస్త్రీయ సమాచారాన్ని సులభంగా వివరించండి. ఎల్లప్పుడూ పంట రక్షణ గురించి మాట్లాడండి మరియు ముఖ్యమైన నిర్ణయాల కోసం నిపుణులను సంప్రదించమని సూచించండి.";
      }

      const chat = ai.chats.create({
        model: 'gemini-3-flash-preview',
        config: {
          systemInstruction,
        }
      });

      // Simple implementation of sending full history + current message
      // Note: In production, we'd use generative model's chat history properly
      const result = await chat.sendMessage({ message });
      res.json({ text: result.text });
    } catch (error: any) {
      console.error('Chat Error:', error);
      res.status(500).json({ error: 'Chat advisory failed' });
    }
  });

  // Vite Middleware for Dev, Static Files for Prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
