import { useState, useRef, useEffect, useCallback } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BackToTop } from "@/components/BackToTop";
import {
  Send, Loader2, Sparkles, Trash2, Leaf, CloudSun, TrendingUp,
  MapPin, Package, Lightbulb, MessageCircle, Bot, User, ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { streamChatOpenRouter, type ChatMessage } from "@/services/chatApi";
import { Link } from "react-router-dom";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const CHAT_STORAGE_KEY = 'lungKasem_chatHistory';

// Avatar component for ลุงเกษม
const LUNG_KASEM_AVATAR = "https://i.ibb.co/fYj49ZWx/Gemini-Generated-Image-ko9rhvko9rhvko9r.png";

const LungKasemAvatar = ({ size = "md" }: { size?: "sm" | "md" | "lg" }) => {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-16 h-16"
  };

  return (
    <div className={`${sizeClasses[size]} rounded-full overflow-hidden flex-shrink-0 shadow-lg border-2 border-white/20`}>
      <img
        src={LUNG_KASEM_AVATAR}
        alt="ลุงเกษม"
        className="w-full h-full object-cover"
      />
    </div>
  );
};

// Quick action cards
const quickActions = [
  { icon: "🌱", text: "ปลูกอะไรดีช่วงแล้ง?", category: "การปลูก" },
  { icon: "🦟", text: "วิธีกำจัดเพลี้ยในนาข้าว", category: "ศัตรูพืช" },
  { icon: "💰", text: "ราคาข้าววันนี้เท่าไหร่?", category: "ราคาตลาด" },
  { icon: "🌧️", text: "สภาพอากาศเหมาะปลูกอะไร?", category: "สภาพอากาศ" },
  { icon: "🧪", text: "แนะนำยากำจัดวัชพืชในไร่อ้อย", category: "ผลิตภัณฑ์" },
  { icon: "🌾", text: "วิธีเพิ่มผลผลิตข้าว", category: "เทคนิค" },
];

// Knowledge areas
const knowledgeAreas = [
  { icon: CloudSun, label: "สภาพอากาศ", description: "พยากรณ์ 7 วัน, คำแนะนำตามฤดูกาล", link: "/weather", color: "text-sky-600 bg-sky-50" },
  { icon: TrendingUp, label: "ราคาผลผลิต", description: "ราคาพืช 8 ชนิด อัปเดตรายเดือน", link: "/prices", color: "text-blue-600 bg-blue-50" },
  { icon: MapPin, label: "พื้นที่เพาะปลูก", description: "ข้อมูล 77 จังหวัด 13 ชนิดพืช", link: "/planting-areas", color: "text-emerald-600 bg-emerald-50" },
  { icon: Package, label: "ผลิตภัณฑ์", description: "สารเคมีเกษตร 233+ รายการ", link: "/products", color: "text-orange-600 bg-orange-50" },
];

const AIChat = () => {
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = localStorage.getItem(CHAT_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [userLocation, setUserLocation] = useState<string | undefined>();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (messages.length > 0) {
      try {
        localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
      } catch (e) {
        console.warn('Failed to save chat history:', e);
      }
    }
  }, [messages]);

  // Scroll to bottom only when new messages are added (not on initial load)
  const prevMessagesLength = useRef(messages.length);
  useEffect(() => {
    if (messages.length > prevMessagesLength.current) {
      scrollToBottom();
    }
    prevMessagesLength.current = messages.length;
  }, [messages]);

  const clearChatHistory = useCallback(() => {
    setMessages([]);
    localStorage.removeItem(CHAT_STORAGE_KEY);
    toast({
      title: "ล้างประวัติแชทแล้ว",
      description: "เริ่มสนทนาใหม่กับลุงเกษมได้เลยครับ",
    });
  }, [toast]);

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&accept-language=th`
            );
            const data = await response.json();
            const location = data.address?.state || data.address?.city || data.address?.county || 'ไม่ทราบตำแหน่ง';
            setUserLocation(location);
          } catch (e) {
            console.warn('Failed to get location name:', e);
          }
        },
        (error) => {
          console.warn('Geolocation error:', error.message);
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
      );
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { role: "user", content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    let assistantContent = "";
    const updateAssistant = (chunk: string) => {
      assistantContent += chunk;
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant") {
          return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantContent } : m));
        }
        return [...prev, { role: "assistant", content: assistantContent }];
      });
    };

    const chatMessages: ChatMessage[] = [...messages, userMsg].map(m => ({
      role: m.role,
      content: m.content
    }));

    await streamChatOpenRouter(
      chatMessages,
      updateAssistant,
      () => setIsLoading(false),
      (error) => {
        console.error(error);
        toast({
          title: "เกิดข้อผิดพลาด",
          description: error.message || "ไม่สามารถส่งข้อความได้",
          variant: "destructive",
        });
        setMessages(prev => prev.filter(m => m !== userMsg));
        setIsLoading(false);
      },
      userLocation
    );
  };

  const handleQuickQuestion = (question: string) => {
    setInput(question);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 via-white to-slate-50">
      <Header />

      <main className="pt-16">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-teal-600 via-teal-700 to-emerald-800 text-white py-12 sm:py-16">
          {/* Decorative elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-teal-500/30 rounded-full blur-3xl" />
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-emerald-500/30 rounded-full blur-3xl" />
          </div>

          <div className="container relative z-10">
            <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
              {/* Left side - Avatar and intro */}
              <div className="text-center lg:text-left flex-1">
                <div className="inline-flex items-center gap-2 mb-4 px-3 py-1.5 bg-white/10 backdrop-blur-sm rounded-full border border-white/20">
                  <Bot className="w-4 h-4" />
                  <span className="text-sm font-medium">AI ผู้เชี่ยวชาญด้านเกษตร</span>
                </div>

                <div className="flex items-center justify-center lg:justify-start gap-4 mb-4">
                  <LungKasemAvatar size="lg" />
                  <div>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
                      ลุงเกษม
                    </h1>
                    <div className="flex items-center gap-1.5 mt-1">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span className="text-teal-200 text-sm sm:text-base">นักวิชาการเกษตร 40+ ปี</span>
                    </div>
                  </div>
                </div>

                <p className="text-teal-100 text-sm sm:text-base max-w-md mx-auto lg:mx-0 mb-6">
                  ถามคำถามเกี่ยวกับการเกษตร การปลูกพืช ราคาตลาด ศัตรูพืช และอื่นๆ ได้ตลอด 24 ชั่วโมง
                </p>

                {/* Stats */}
                <div className="flex items-center justify-center lg:justify-start gap-6 text-sm">
                  <div className="text-center">
                    <div className="text-2xl font-bold">233+</div>
                    <div className="text-teal-200 text-xs">ผลิตภัณฑ์</div>
                  </div>
                  <div className="w-px h-8 bg-white/20" />
                  <div className="text-center">
                    <div className="text-2xl font-bold">77</div>
                    <div className="text-teal-200 text-xs">จังหวัด</div>
                  </div>
                  <div className="w-px h-8 bg-white/20" />
                  <div className="text-center">
                    <div className="text-2xl font-bold">8+</div>
                    <div className="text-teal-200 text-xs">ชนิดพืช</div>
                  </div>
                </div>
              </div>

              {/* Right side - Knowledge areas */}
              <div className="w-full lg:w-auto">
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                  <div className="flex items-center gap-2 mb-3 text-sm text-teal-100">
                    <Lightbulb className="w-4 h-4" />
                    <span>ข้อมูลที่ลุงเกษมรู้</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {knowledgeAreas.map((area) => (
                      <Link
                        key={area.label}
                        to={area.link}
                        className="flex items-center gap-2 p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors group"
                      >
                        <div className={`p-1.5 rounded-lg ${area.color}`}>
                          <area.icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-white">{area.label}</div>
                          <div className="text-xs text-teal-200 truncate">{area.description}</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Chat Section */}
        <section className="container py-8">
          <div className="max-w-4xl mx-auto">
            <Card className="overflow-hidden border-slate-200 shadow-xl">
              {/* Chat header */}
              <div className="flex items-center justify-between px-4 py-3 border-b bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <LungKasemAvatar size="sm" />
                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
                  </div>
                  <div>
                    <div className="font-medium text-slate-800 text-sm">ลุงเกษม</div>
                    <div className="text-xs text-emerald-600">ออนไลน์</div>
                  </div>
                </div>
                {messages.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearChatHistory}
                    className="text-xs text-slate-500 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1" />
                    ล้างแชท
                  </Button>
                )}
              </div>

              {/* Chat messages */}
              <div className="h-[450px] sm:h-[500px] overflow-y-auto p-4 sm:p-6 space-y-4 bg-gradient-to-b from-white to-slate-50/50">
                {messages.length === 0 ? (
                  <>
                    {/* Welcome message */}
                    <div className="flex gap-3">
                      <LungKasemAvatar size="sm" />
                      <div className="bg-gradient-to-br from-teal-50 to-emerald-50 rounded-2xl rounded-tl-md p-4 max-w-[85%] shadow-sm border border-teal-100">
                        <p className="text-slate-700 leading-relaxed text-sm sm:text-base">
                          สวัสดีครับ! ผมลุงเกษม นักวิชาการเกษตรที่มีประสบการณ์มากว่า 40 ปีครับ
                          พร้อมให้คำปรึกษาเรื่องการเกษตรทุกอย่าง ไม่ว่าจะเป็น:
                        </p>
                        <ul className="mt-2 space-y-1 text-sm text-slate-600">
                          <li className="flex items-center gap-2">
                            <span className="text-teal-500">•</span> การปลูกและดูแลพืช
                          </li>
                          <li className="flex items-center gap-2">
                            <span className="text-teal-500">•</span> ราคาผลผลิตการเกษตร
                          </li>
                          <li className="flex items-center gap-2">
                            <span className="text-teal-500">•</span> การกำจัดศัตรูพืช
                          </li>
                          <li className="flex items-center gap-2">
                            <span className="text-teal-500">•</span> แนะนำผลิตภัณฑ์การเกษตร
                          </li>
                        </ul>
                        <p className="mt-3 text-slate-700 text-sm sm:text-base">
                          ถามมาได้เลยครับ! 🌾
                        </p>
                      </div>
                    </div>

                    {/* Quick actions - Horizontal scroll on mobile */}
                    <div className="pt-4">
                      <div className="flex items-center gap-2 mb-3 text-sm text-slate-500">
                        <MessageCircle className="w-4 h-4" />
                        <span>คำถามยอดนิยม</span>
                        <ChevronRight className="w-4 h-4 sm:hidden text-slate-400 ml-auto" />
                      </div>
                      {/* Mobile: Horizontal scroll */}
                      <div className="sm:hidden">
                        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2 -mx-4 px-4">
                          {quickActions.map((q, i) => (
                            <button
                              key={i}
                              onClick={() => handleQuickQuestion(q.text)}
                              className="bg-white border border-slate-200 rounded-xl p-3 hover:border-teal-300 hover:bg-teal-50/50 hover:shadow-md transition-all text-left group flex-shrink-0 w-[160px]"
                            >
                              <div className="flex items-start gap-2">
                                <span className="text-lg flex-shrink-0">{q.icon}</span>
                                <div className="flex-1 min-w-0">
                                  <p className="text-[10px] text-teal-600 font-medium mb-0.5">{q.category}</p>
                                  <p className="text-xs text-slate-700 group-hover:text-teal-700 transition-colors line-clamp-2">
                                    {q.text}
                                  </p>
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                      {/* Desktop: 3-column grid */}
                      <div className="hidden sm:grid sm:grid-cols-3 gap-2">
                        {quickActions.map((q, i) => (
                          <button
                            key={i}
                            onClick={() => handleQuickQuestion(q.text)}
                            className="bg-white border border-slate-200 rounded-xl p-3 hover:border-teal-300 hover:bg-teal-50/50 hover:shadow-md transition-all text-left group"
                          >
                            <div className="flex items-start gap-2">
                              <span className="text-xl">{q.icon}</span>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs text-teal-600 font-medium mb-0.5">{q.category}</p>
                                <p className="text-sm text-slate-700 group-hover:text-teal-700 transition-colors line-clamp-2">
                                  {q.text}
                                </p>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  messages.map((msg, idx) => (
                    <div key={idx} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}>
                      {msg.role === "assistant" && <LungKasemAvatar size="sm" />}
                      <div className={`rounded-2xl p-3 sm:p-4 max-w-[85%] shadow-sm ${
                        msg.role === "user"
                          ? "bg-teal-600 text-white rounded-tr-md"
                          : "bg-gradient-to-br from-teal-50 to-emerald-50 text-slate-700 rounded-tl-md border border-teal-100"
                      }`}>
                        <p className="whitespace-pre-wrap leading-relaxed text-sm sm:text-base">{msg.content}</p>
                      </div>
                      {msg.role === "user" && (
                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
                          <User className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600" />
                        </div>
                      )}
                    </div>
                  ))
                )}

                {/* Typing indicator */}
                {isLoading && messages[messages.length - 1]?.role === "user" && (
                  <div className="flex gap-3">
                    <LungKasemAvatar size="sm" />
                    <div className="bg-gradient-to-br from-teal-50 to-emerald-50 rounded-2xl rounded-tl-md p-4 shadow-sm border border-teal-100">
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                          <div className="w-2 h-2 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                          <div className="w-2 h-2 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                          <div className="w-2 h-2 bg-teal-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                        <span className="text-slate-500 text-sm">ลุงเกษมกำลังพิมพ์...</span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input form */}
              <form onSubmit={handleSubmit} className="border-t border-slate-200 p-4 bg-white">
                <div className="flex gap-2">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="พิมพ์คำถามเกี่ยวกับการเกษตรได้เลยครับ..."
                    className="flex-1 rounded-xl border-slate-200 focus:border-teal-400 focus:ring-teal-400"
                    disabled={isLoading}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    disabled={isLoading || !input.trim()}
                    className="rounded-xl w-12 h-10 bg-teal-600 hover:bg-teal-700"
                  >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </Button>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <p className="text-xs text-slate-400">
                    ขับเคลื่อนโดย Gemini 2.0 Flash
                  </p>
                  {userLocation && (
                    <div className="flex items-center gap-1 text-xs text-slate-400">
                      <MapPin className="w-3 h-3" />
                      <span>{userLocation}</span>
                    </div>
                  )}
                </div>
              </form>
            </Card>

            {/* Tips section */}
            <div className="mt-8 grid sm:grid-cols-3 gap-4">
              <Card className="p-4 bg-gradient-to-br from-amber-50 to-orange-50 border-amber-100">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-amber-100 rounded-lg">
                    <Lightbulb className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-slate-800 mb-1">เคล็ดลับ</h3>
                    <p className="text-sm text-slate-600">ถามเรื่องราคาพืชได้เลย ลุงเกษมมีข้อมูลราคาล่าสุดครับ</p>
                  </div>
                </div>
              </Card>

              <Card className="p-4 bg-gradient-to-br from-sky-50 to-blue-50 border-sky-100">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-sky-100 rounded-lg">
                    <CloudSun className="w-5 h-5 text-sky-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-slate-800 mb-1">สภาพอากาศ</h3>
                    <p className="text-sm text-slate-600">ลุงเกษมรู้สภาพอากาศและแนะนำการปลูกตามฤดูกาล</p>
                  </div>
                </div>
              </Card>

              <Card className="p-4 bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-100">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-emerald-100 rounded-lg">
                    <Leaf className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-slate-800 mb-1">ผลิตภัณฑ์</h3>
                    <p className="text-sm text-slate-600">มีข้อมูลผลิตภัณฑ์กำจัดศัตรูพืช ICP Ladda กว่า 233 รายการ</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <BackToTop />
    </div>
  );
};

export default AIChat;
