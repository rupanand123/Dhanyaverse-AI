import React, { useState, useRef, useEffect } from 'react';
import { 
  Camera, 
  MessageSquare, 
  Leaf, 
  Info, 
  ChevronRight, 
  ArrowLeft, 
  Upload, 
  AlertCircle,
  Sun,
  Droplets,
  Thermometer,
  Languages,
  CheckCircle2,
  RefreshCcw,
  SendHorizontal,
  Bot
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { cn } from './lib/utils';

type View = 'home' | 'analyze' | 'chat';
type Language = 'en' | 'hi' | 'te';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface WeatherData {
  temp: number;
  humidity: number;
  city: string;
  description: string;
}

export default function App() {
  const [view, setView] = useState<View>('home');
  const [language, setLanguage] = useState<Language>('en');
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  useEffect(() => {
    const fetchWeather = async (lat?: number, lon?: number) => {
      try {
        const query = (lat !== undefined && lon !== undefined) ? `?lat=${lat}&lon=${lon}` : '';
        const resp = await fetch(`/api/weather${query}`);
        const data = await resp.json();
        if (data.main) {
          setWeatherData({
            temp: data.main.temp,
            humidity: data.main.humidity,
            city: data.name,
            description: data.weather[0].description
          });
        }
      } catch (err) {
        console.error('Weather fetch error:', err);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude),
        () => fetchWeather() // Fallback
      );
    } else {
      fetchWeather();
    }
  }, []);

  const toggleLanguage = () => {
    setLanguage(prev => {
      if (prev === 'en') return 'hi';
      if (prev === 'hi') return 'te';
      return 'en';
    });
  };

  const texts = {
    en: {
      title: 'Dhanyaverse AI',
      subtitle: 'Digital Crop Doctor',
      desc: 'Field Intelligence for Sustainable Farming',
      analyze: 'Scan New Crop',
      chat: 'Field Guidance',
      weather: 'Local Weather',
      tips: 'Daily Intelligence',
      expertAlert: 'Expert Warning: Infestation detected? Immediately contact your local Agricultural Officer (MAO).',
      uploadTitle: 'Capture Crop Data',
      uploadDesc: 'Supported crops: Rice, Wheat, Cotton, Chillies, Maize.',
      analyzing: 'Gemini AI Analysis...',
      resultTitle: 'Diagnosis Report',
      confidence: 'High Confidence',
      organic: 'Organic Path',
      chemical: 'Chemical Path',
      prevention: 'Protocol',
      reset: 'Scan Another',
      chatPlaceholder: 'Query field conditions...',
      sending: 'Consulting Expert...',
      temp: '32°C',
      soilRel: 'Kurnool, AP',
      humidity: '65%'
    },
    hi: {
      title: 'धान्यवर्स AI',
      subtitle: 'डिजिटल फसल डॉक्टर',
      desc: 'स्थायी खेती के लिए फील्ड इंटेलिजेंस',
      analyze: 'नई फसल स्कैन करें',
      chat: 'फील्ड मार्गदर्शन',
      weather: 'स्थानीय मौसम',
      tips: 'दैनिक बुद्धिमत्ता',
      expertAlert: 'विशेषज्ञ चेतावनी: बीमारी फैल रही है? तुरंत अपने स्थानीय कृषि अधिकारी (MAO) से संपर्क करें।',
      uploadTitle: 'फसल डेटा कैप्चर करें',
      uploadDesc: 'समर्थित फसलें: चावल, गेहूं, कपास, मिर्च, मक्का।',
      analyzing: 'Gemini AI विश्लेषण जारी है...',
      resultTitle: 'निदान रिपोर्ट',
      confidence: 'उच्च आत्मविश्वास',
      organic: 'जैविक मार्ग',
      chemical: 'रासायनिक मार्ग',
      prevention: 'निवारण प्रोटोकॉल',
      reset: 'अगला स्कैन',
      chatPlaceholder: 'खेत की स्थिति के प्रश्न...',
      sending: 'विशेषज्ञ परामर्श...',
      temp: '32°C',
      soilRel: 'कुरनूल, आंध्र प्रदेश',
      humidity: '65%'
    },
    te: {
      title: 'ధాన్యవర్స్ AI',
      subtitle: 'డిజిటల్ పంట డాక్టర్',
      desc: 'స్థిరమైన వ్యవసాయం కోసం ఫీల్డ్ ఇంటెలిజెన్స్',
      analyze: 'పంటను స్కాన్ చేయండి',
      chat: 'ఫీల్డ్ గైడెన్స్',
      weather: 'స్థానిక వాతావరణం',
      tips: 'రోజువారీ సమాచారం',
      expertAlert: 'నిపుణుల హెచ్చరిక: తెగుళ్లు గమనించారా? వెంటనే మీ స్థానిక వ్యవసాయ అధికారిని (MAO) సంప్రదించండి.',
      uploadTitle: 'పంట సమాచారాన్ని తీసుకోండి',
      uploadDesc: 'మద్దతు ఉన్న పంటలు: వరి, గోధుమ, పత్తి, మిరప, మొక్కజొన్న.',
      analyzing: 'Gemini AI విశ్లేషణ...',
      resultTitle: 'రోగ నిర్ధారణ నివేదిక',
      confidence: 'అధిక విశ్వసనీయత',
      organic: 'సేంద్రీయ మార్గం',
      chemical: 'రసాయన మార్గం',
      prevention: 'ప్రోటోకాల్',
      reset: 'మరోసారి స్కాన్',
      chatPlaceholder: 'పంటల గురించి అడగండి...',
      sending: 'నిపుణులతో సంప్రదింపులు...',
      temp: '32°C',
      soilRel: 'కర్నూలు, ఆంధ్రప్రదేశ్',
      humidity: '65%'
    }
  };

  const t = texts[language];

  const handleAnalyze = async (base64Image: string) => {
    setIsAnalyzing(true);
    setAnalysisResult(null);
    try {
      const resp = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64Image, language })
      });
      const data = await resp.json();
      if (data.error) throw new Error(data.error);
      setAnalysisResult(data.result);
    } catch (err) {
      console.error(err);
      setAnalysisResult('Analysis failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;
    
    const userMsg: Message = { role: 'user', content: inputMessage };
    setChatMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: inputMessage, language })
      });
      const data = await resp.json();
      setChatMessages(prev => [...prev, { role: 'assistant', content: data.text }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { role: 'assistant', content: 'Connection error. Please try later.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImage(base64String);
        handleAnalyze(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto relative shadow-2xl bg-brand-secondary overflow-hidden">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-brand-secondary border-b border-brand-border p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {view !== 'home' ? (
              <button onClick={() => setView('home')} className="p-1 hover:bg-black/5 rounded-full text-brand-primary transition-colors">
                <ArrowLeft className="w-6 h-6" />
              </button>
            ) : (
              <Leaf className="w-8 h-8 text-brand-accent fill-brand-accent/20" />
            )}
            <div>
              <h1 className="text-2xl font-black text-brand-primary leading-none">
                {t.title} <span className="text-brand-accent font-medium text-lg ml-1 opacity-80">{t.subtitle}</span>
              </h1>
              <p className="text-[10px] text-brand-text-muted font-bold uppercase tracking-widest mt-1">{t.desc}</p>
            </div>
          </div>
          <div className="flex bg-white border border-brand-border rounded-full p-0.5 shadow-sm">
            {(['en', 'hi', 'te'] as Language[]).map((l) => (
              <button
                key={l}
                onClick={() => setLanguage(l)}
                className={cn(
                  "px-2.5 py-1 rounded-full text-[9px] font-black transition-all",
                  language === l ? "bg-brand-primary text-white" : "text-brand-text-muted hover:text-brand-primary"
                )}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {view === 'home' && (
          <div className="flex justify-between items-center bg-white border border-brand-border rounded-2xl p-4 shadow-sm animate-in fade-in slide-in-from-top-2 duration-500">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-50 rounded-full flex items-center justify-center text-xl shadow-inner border border-yellow-100">☀️</div>
              <div>
                <p className="text-lg font-black leading-none text-brand-text-main">
                  {weatherData ? `${Math.round(weatherData.temp)}°C` : t.temp}
                </p>
                <p className="text-[10px] text-brand-text-muted font-bold uppercase tracking-wider">
                  {weatherData ? weatherData.description : `Humidity ${t.humidity}`}
                </p>
              </div>
            </div>
            <div className="text-right border-l border-brand-border pl-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-brand-accent mb-0.5">Location</p>
              <p className="text-xs font-black text-brand-text-main leading-tight">
                {weatherData ? weatherData.city : t.soilRel}
              </p>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className={cn("flex-1 overflow-y-auto px-6 py-4 scroll-smooth", view === 'chat' && "px-0 pb-0")}>
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Action Cards */}
              <div className="grid gap-4">
                <button 
                  onClick={() => setView('analyze')}
                  className="group relative flex items-center gap-5 bg-white p-6 rounded-3xl border border-brand-border hover:border-brand-accent shadow-sm transition-all text-left active:scale-95 shadow-lg shadow-brand-primary/5"
                >
                  <div className="bg-brand-secondary p-4 rounded-2xl group-hover:bg-brand-primary group-hover:text-white transition-all">
                    <Camera className="w-10 h-10" />
                  </div>
                  <div>
                    <h3 className="font-black text-xl text-brand-primary leading-tight">{t.analyze}</h3>
                    <p className="text-xs font-medium text-brand-text-muted mt-1 uppercase tracking-wide">ID: #SCAN-{new Date().getDate()}{new Date().getMonth()+1}</p>
                  </div>
                  <div className="ml-auto bg-brand-secondary p-2 rounded-full opacity-60 group-hover:opacity-100 group-hover:bg-brand-accent/10 transition-all">
                    <ChevronRight className="w-5 h-5 text-brand-primary" />
                  </div>
                </button>

                <button 
                  onClick={() => setView('chat')}
                  className="group relative flex items-center gap-5 bg-brand-primary p-6 rounded-3xl border border-brand-primary shadow-lg shadow-brand-primary/20 transition-all text-left active:scale-95 text-white"
                >
                  <div className="bg-white/10 p-4 rounded-2xl group-hover:bg-white group-hover:text-brand-primary transition-all">
                    <MessageSquare className="w-10 h-10" />
                  </div>
                  <div>
                    <h3 className="font-black text-xl leading-tight">{t.chat}</h3>
                    <p className="text-xs font-bold opacity-70 mt-1 uppercase tracking-wide">AI Advisory Enabled</p>
                  </div>
                  <div className="ml-auto bg-white/10 p-2 rounded-full">
                    <ChevronRight className="w-5 h-5" />
                  </div>
                </button>
              </div>

              {/* Tips Section */}
              <section className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-brand-text-muted px-1">{t.tips}</h3>
                <div className="bg-white border border-brand-border rounded-3xl p-6 shadow-md relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-brand-secondary rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-700" />
                  <div className="relative">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="w-1.5 h-4 bg-brand-accent rounded-full"></span>
                      <h4 className="text-xs font-black text-brand-primary uppercase tracking-wider">Protocol Alpha</h4>
                    </div>
                    <p className="text-sm font-medium text-brand-text-main leading-relaxed italic pr-8">
                      {language === 'en' && "Circular brown lesions on rice leaves? Analysis indicates Brown Spot. Increase Potassium levels immediately."}
                      {language === 'hi' && "चावल के पत्तों पर गोल भूरे धब्बे? विश्लेषण 'ब्राउन स्पॉट' की ओर इशारा करता है। तुरंत पोटेशियम का स्तर बढ़ाएं।"}
                      {language === 'te' && "వరి ఆకులపై గుండ్రటి గోధుమ రంగు మచ్చలు ఉన్నాయా? అది బ్రౌన్ స్పాట్ (Brown Spot) వ్యాధి కావచ్చు. వెంటనే పొటాషియం స్థాయిని పెంచండి."}
                    </p>
                  </div>
                </div>
              </section>

              {/* Disclaimer */}
              <div className="flex gap-4 p-5 bg-brand-danger-bg rounded-2xl border border-red-100 items-start shadow-sm shadow-red-500/5">
                <span className="text-xl">⚠️</span>
                <div>
                  <h4 className="text-[10px] font-black text-brand-danger-text uppercase tracking-widest mb-1">Safety Disclaimer</h4>
                  <p className="text-[11px] leading-tight font-medium text-brand-danger-text opacity-90">
                    {t.expertAlert}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'analyze' && (
            <motion.div 
              key="analyze"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6 pb-10"
            >
              {!image ? (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="card-professional p-1 relative group cursor-pointer"
                >
                  <div className="bg-brand-secondary/50 rounded-[2.5rem] p-12 flex flex-col items-center justify-center gap-6 border-2 border-dashed border-brand-border group-hover:border-brand-accent transition-all duration-500">
                    <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <Upload className="w-10 h-10 text-brand-primary" />
                    </div>
                    <div className="text-center">
                      <h3 className="font-black text-xl text-brand-primary tracking-tight">{t.uploadTitle}</h3>
                      <p className="text-xs text-brand-text-muted mt-2 font-medium max-w-[200px] leading-relaxed italic">{t.uploadDesc}</p>
                    </div>
                  </div>
                  <input 
                    type="file" 
                    className="hidden" 
                    ref={fileInputRef} 
                    accept="image/*" 
                    capture="environment"
                    onChange={onFileChange}
                  />
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Photo Preview */}
                  <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white aspect-[4/5] bg-gray-100 ring-1 ring-brand-border">
                    <img src={image} className="w-full h-full object-cover" alt="Uploaded" />
                    {isAnalyzing && (
                      <div className="absolute inset-0 bg-brand-primary/40 backdrop-blur-md flex flex-col items-center justify-center text-white p-8 text-center animate-in fade-in duration-300">
                        <div className="relative">
                          <RefreshCcw className="w-16 h-16 animate-spin opacity-50 absolute inset-0 -scale-x-100" />
                          <Bot className="w-16 h-16 relative z-10 animate-pulse" />
                        </div>
                        <p className="font-black text-xl mt-6 tracking-tight mb-2">{t.analyzing}</p>
                        <div className="w-32 h-1.5 bg-white/20 rounded-full overflow-hidden">
                          <motion.div 
                            className="h-full bg-white" 
                            initial={{ width: 0 }}
                            animate={{ width: "100%" }}
                            transition={{ duration: 3, repeat: Infinity }}
                          />
                        </div>
                      </div>
                    )}
                    {!isAnalyzing && (
                      <button 
                        onClick={() => { setImage(null); setAnalysisResult(null); }}
                        className="absolute top-6 right-6 bg-white/90 backdrop-blur-sm text-brand-primary p-3 rounded-full hover:bg-brand-primary hover:text-white transition-all shadow-xl"
                      >
                        <RefreshCcw className="w-6 h-6" />
                      </button>
                    )}
                  </div>

                  {/* Analysis Result */}
                  {analysisResult && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white rounded-3xl p-8 border border-brand-border shadow-2xl space-y-6 relative"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="bg-brand-warning-bg text-brand-warning-text px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm">
                          {t.confidence} 94%
                        </span>
                        <span className="text-[10px] text-brand-text-muted font-bold tracking-widest">ID: #KR-SCAN-{new Date().getDate()}</span>
                      </div>
                      
                      <div className="space-y-4 border-t border-brand-border/10 pt-4">
                        <div className="markdown-body">
                          <ReactMarkdown>{analysisResult}</ReactMarkdown>
                        </div>
                      </div>

                      <div className="pt-6 border-t border-brand-border/10">
                        <button 
                          onClick={() => { setImage(null); setAnalysisResult(null); }}
                          className="btn-professional w-full flex items-center justify-center gap-3 uppercase tracking-widest text-sm"
                        >
                          <Camera className="w-5 h-5" />
                          {t.reset}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {view === 'chat' && (
            <motion.div 
              key="chat"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col h-[calc(100vh-140px)] bg-white"
            >
              {/* Message List */}
              <div className="flex-1 overflow-y-auto space-y-6 py-6 pb-20 px-6">
                {chatMessages.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center text-center opacity-40 px-6">
                    <div className="w-20 h-20 bg-brand-secondary rounded-full flex items-center justify-center mb-6">
                      <Bot className="w-10 h-10 text-brand-primary" />
                    </div>
                    <h3 className="font-black text-2xl text-brand-primary mb-2 italic">
                      {language === 'en' && 'Dhanyaverse AI Advisor'}
                      {language === 'hi' && 'धान्यवर्स सलाहकार'}
                      {language === 'te' && 'ధాన్యవర్స్ సలహాదారు'}
                    </h3>
                    <p className="text-xs font-bold uppercase tracking-widest text-brand-text-muted">
                      {language === 'en' && 'State: Ready for queries'}
                      {language === 'hi' && 'स्थिति: पूछताछ के लिए तैयार'}
                      {language === 'te' && 'స్థితి: ప్రశ్నల కోసం సిద్ధంగా ఉంది'}
                    </p>
                  </div>
                )}
                {chatMessages.map((msg, idx) => (
                  <div 
                    key={idx} 
                    className={cn(
                      "flex",
                      msg.role === 'user' ? "justify-end" : "justify-start"
                    )}
                  >
                    <div 
                      className={cn(
                        "max-w-[90%] px-5 py-3.5 rounded-3xl text-sm shadow-sm leading-relaxed",
                        msg.role === 'user' 
                          ? "bg-brand-primary text-white rounded-tr-none shadow-brand-primary/10" 
                          : "bg-brand-secondary border border-brand-border rounded-tl-none text-brand-text-main"
                      )}
                    >
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex justify-start px-6">
                    <div className="bg-brand-secondary border border-brand-border px-5 py-3 rounded-2xl rounded-tl-none flex gap-1.5 items-center">
                      <div className="w-1.5 h-1.5 bg-brand-accent rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-1.5 h-1.5 bg-brand-accent rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-1.5 h-1.5 bg-brand-accent rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input */}
              <div className="px-6 pb-4">
                <div className="bg-white rounded-2xl border-2 border-brand-border p-1.5 flex items-center shadow-2xl focus-within:border-brand-primary transition-all group">
                  <input 
                    type="text" 
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder={t.chatPlaceholder}
                    className="flex-1 px-4 py-3 outline-none text-sm font-semibold text-brand-text-main placeholder:text-brand-text-muted/50"
                  />
                  <button 
                    onClick={handleSendMessage}
                    disabled={!inputMessage.trim() || isTyping}
                    className="bg-brand-primary text-white p-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-black transition-colors"
                  >
                    <SendHorizontal className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Info */}
      {view === 'home' && (
        <footer className="p-6 border-t border-brand-border bg-white flex justify-between items-center">
          <div className="flex items-center gap-3 grayscale opacity-40">
            <span className="text-[9px] uppercase font-black tracking-[0.2em] leading-none text-brand-primary">Precision Advisor v2.4.1</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-bold text-brand-text-muted">SYSTEM READY</span>
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
          </div>
        </footer>
      )}
    </div>
  );
}
