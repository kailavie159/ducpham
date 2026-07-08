import { useState, useRef, useEffect, useCallback } from "react";
import { Shield, Zap, Eye, Lock, PhoneCall, Star, CheckCircle, TrendingUp, AlertTriangle, Trophy, Music, Pause, Play, Volume2, VolumeX, Heart } from "lucide-react";
import { ImageWithFallback } from "@/app/components/figma/ImageWithFallback";
import avatarImg from "@/imports/image.png";

const SONG_URL = "/audio/pham-duc-vo-ca.mp3";
const SONG_NAME = "Phạm Đức Vô Ca 🎵";

const services = [
  { icon: Shield, title: "Kháng Cáo Video", desc: "Video bị khóa? Bình tĩnh! Chú làm cho nó sống lại như phim zombie 🧟", color: "#fe2c55" },
  { icon: Eye, title: "Kháng Cáo Live", desc: "Live bị dừng đột ngột? Không sao, chú cứu linh hồn buổi live của bạn 👁️", color: "#25f4ee" },
  { icon: AlertTriangle, title: "Xóa Cảnh Báo", desc: "Cảnh báo bám như con đỉa? Chú xử gọn trong tích tắc ⚡", color: "#fe2c55" },
  { icon: Lock, title: "Mở Khoá Kênh", desc: "Kênh bị khóa đến mức bạn nghĩ nó chết rồi? Chú hồi sinh miễn phí 🔓", color: "#25f4ee" },
  { icon: TrendingUp, title: "Mở Tính Năng Live", desc: "Bị cấm live dài hạn? Chú là chìa khóa vạn năng của TikTok 🗝️", color: "#fe2c55" },
  { icon: Zap, title: "Giải Quyết Vi Phạm", desc: "Vi phạm chồng chất? Chú dọn sạch như mẹ dọn nhà ngày Tết 🧹", color: "#25f4ee" },
];

const stats = [
  { value: "95%", label: "Tỉ lệ thành công", emoji: "🎯" },
  { value: "500+", label: "Kênh đã cứu", emoji: "🛡️" },
  { value: "24/7", label: "Hỗ trợ liên tục", emoji: "⏰" },
  { value: "0đ", label: "Phí tư vấn", emoji: "🤑" },
];

// ── Floating hearts ────────────────────────────────────────────────────────
interface FloatingHeart {
  id: number;
  x: number;
  color: string;
  size: number;
  duration: number;
  drift: number;
}

function FloatingHearts() {
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const counterRef = useRef(0);

  const spawnHeart = useCallback(() => {
    const colors = ["#fe2c55", "#ff6b8a", "#ff9eb5", "#25f4ee", "#ff3366", "#ff85a1"];
    const id = counterRef.current++;
    setHearts((prev) => [
      ...prev.slice(-30),
      {
        id,
        x: 10 + Math.random() * 80,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 18 + Math.random() * 24,
        duration: 2.5 + Math.random() * 2,
        drift: (Math.random() - 0.5) * 60,
      },
    ]);
    setTimeout(() => {
      setHearts((prev) => prev.filter((h) => h.id !== id));
    }, 5000);
  }, []);

  // Auto-spawn hearts on interval
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.3) spawnHeart();
    }, 600);
    return () => clearInterval(interval);
  }, [spawnHeart]);

  // Also spawn on click/tap anywhere
  useEffect(() => {
    const handler = (e: MouseEvent | TouchEvent) => {
      const x = "touches" in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
      const y = "touches" in e ? e.touches[0].clientY : (e as MouseEvent).clientY;
      for (let i = 0; i < 4; i++) {
        setTimeout(() => {
          const colors = ["#fe2c55", "#ff6b8a", "#25f4ee", "#ff3366"];
          const id = counterRef.current++;
          setHearts((prev) => [
            ...prev.slice(-50),
            {
              id,
              x: (x / window.innerWidth) * 100,
              color: colors[Math.floor(Math.random() * colors.length)],
              size: 20 + Math.random() * 20,
              duration: 2 + Math.random() * 1.5,
              drift: (Math.random() - 0.5) * 80,
            },
          ]);
          setTimeout(() => setHearts((prev) => prev.filter((h) => h.id !== id)), 5000);
        }, i * 80);
      }
    };
    window.addEventListener("click", handler);
    return () => window.removeEventListener("click", handler);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden">
      {hearts.map((h) => (
        <div
          key={h.id}
          className="absolute bottom-0"
          style={{
            left: `${h.x}%`,
            animation: `floatHeart ${h.duration}s ease-out forwards`,
            "--drift": `${h.drift}px`,
          } as React.CSSProperties}
        >
          <Heart
            style={{
              width: h.size,
              height: h.size,
              fill: h.color,
              color: h.color,
              filter: `drop-shadow(0 0 6px ${h.color}aa)`,
            }}
          />
        </div>
      ))}
      <style>{`
        @keyframes floatHeart {
          0%   { transform: translateY(0)      translateX(0)            scale(0.5); opacity: 1; }
          30%  { transform: translateY(-30vh)  translateX(var(--drift))  scale(1.1); opacity: 1; }
          100% { transform: translateY(-90vh)  translateX(calc(var(--drift) * 1.5)) scale(0.6); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

// ── Music Player ───────────────────────────────────────────────────────────
function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const audio = new Audio(SONG_URL);
    audio.autoplay = true;
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0.5;
    audioRef.current = audio;
    let cancelled = false;

    audio.addEventListener("timeupdate", () => {
      if (audio.duration) setProgress((audio.currentTime / audio.duration) * 100);
    });

    const markPlaying = () => {
      if (cancelled) return;
      setPlaying(true);
      setStarted(true);
    };

    const playWithSound = () => {
      audio.muted = false;
      setMuted(false);
      audio.play().then(markPlaying).catch(() => {});
    };

    const startBackgroundMusic = () => {
      audio.muted = false;
      audio.play()
        .then(markPlaying)
        .catch(() => {
          audio.muted = true;
          setMuted(true);
          audio.play().then(markPlaying).catch(() => {});
        });
    };

    startBackgroundMusic();

    window.addEventListener("pointerdown", playWithSound, { once: true });
    window.addEventListener("keydown", playWithSound, { once: true });
    window.addEventListener("touchstart", playWithSound, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener("pointerdown", playWithSound);
      window.removeEventListener("keydown", playWithSound);
      window.removeEventListener("touchstart", playWithSound);
      audio.pause();
      audio.src = "";
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!started) { audio.play(); setPlaying(true); setStarted(true); return; }
    if (playing) { audio.pause(); setPlaying(false); }
    else { audio.play(); setPlaying(true); }
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !muted;
    setMuted(!muted);
  };

  return (
    <div
      className="fixed bottom-6 left-6 z-50 flex flex-col items-start gap-2"
      style={{ fontFamily: "'Nunito', sans-serif" }}
    >
      <div
        className="flex items-center gap-3 rounded-2xl px-4 py-3 border border-white/10 backdrop-blur-md cursor-pointer transition-all duration-300 hover:border-white/20"
        style={{
          background: "rgba(10,10,15,0.85)",
          boxShadow: playing ? "0 0 24px rgba(254,44,85,0.3)" : "none",
          minWidth: expanded ? 220 : "auto",
        }}
        onClick={() => setExpanded((e) => !e)}
      >
        {/* Vinyl disc */}
        <div
          className="relative flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center"
          style={{
            background: "linear-gradient(135deg, #fe2c55, #25f4ee)",
            animation: playing ? "spin 3s linear infinite" : "none",
          }}
        >
          <div className="w-3 h-3 rounded-full bg-[#0a0a0f]" />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>

        {expanded && (
          <div className="flex flex-col min-w-0">
            <span className="text-white text-xs font-bold truncate max-w-[120px]">{SONG_NAME}</span>
            {/* Progress bar */}
            <div className="w-full h-1 rounded-full mt-1.5 overflow-hidden" style={{ background: "rgba(255,255,255,0.1)" }}>
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${progress}%`, background: "linear-gradient(90deg, #fe2c55, #25f4ee)" }}
              />
            </div>
          </div>
        )}

        {expanded && (
          <div className="flex items-center gap-1.5 ml-auto">
            <button
              onClick={(e) => { e.stopPropagation(); toggle(); }}
              className="w-7 h-7 rounded-full flex items-center justify-center transition-colors hover:bg-white/10"
            >
              {playing
                ? <Pause className="w-3.5 h-3.5 text-white" />
                : <Play className="w-3.5 h-3.5 text-white" />}
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); toggleMute(); }}
              className="w-7 h-7 rounded-full flex items-center justify-center transition-colors hover:bg-white/10"
            >
              {muted
                ? <VolumeX className="w-3.5 h-3.5 text-[#8888aa]" />
                : <Volume2 className="w-3.5 h-3.5 text-white" />}
            </button>
          </div>
        )}

        {!expanded && (
          <Music className="w-4 h-4 text-white" />
        )}
      </div>

      {/* Prompt to start if autoplay blocked */}
      {!started && (
        <button
          onClick={toggle}
          className="text-xs px-3 py-1.5 rounded-full font-bold text-white animate-pulse"
          style={{ background: "#fe2c55" }}
        >
          ▶ Bật nhạc nền 🎵
        </button>
      )}
    </div>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────
export default function App() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const goToSlide = (idx: number) => {
    setCurrentSlide(idx);
    const container = containerRef.current;
    if (container) container.scrollTo({ top: idx * window.innerHeight, behavior: "smooth" });
  };

  const handleScroll = () => {
    const container = containerRef.current;
    if (container) setCurrentSlide(Math.round(container.scrollTop / window.innerHeight));
  };

  return (
    <>
      <FloatingHearts />
      <MusicPlayer />

      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="h-screen overflow-y-scroll"
        style={{ scrollSnapType: "y mandatory", fontFamily: "'Nunito', sans-serif", scrollbarWidth: "none" }}
      >
        {/* ── SLIDE 1: HERO ── */}
        <section
          className="relative h-screen flex flex-col items-center justify-center overflow-hidden"
          style={{ scrollSnapAlign: "start", background: "#0a0a0f" }}
        >
          <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 50% at 20% 50%, rgba(254,44,85,0.15) 0%, transparent 60%), radial-gradient(ellipse 50% 50% at 80% 50%, rgba(37,244,238,0.12) 0%, transparent 60%)" }} />
          <FloatingShapes />

          <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-4xl mx-auto gap-6">
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-2 text-sm text-[#25f4ee] font-semibold tracking-wide uppercase">
              <span>🎵</span> Dịch Vụ TikTok Số 1 Việt Nam
            </div>

            <h1 className="text-5xl md:text-7xl font-black leading-tight text-white" style={{ fontFamily: "'Archivo Black', sans-serif", letterSpacing: "-1px" }}>
              HỖ TRỢ{" "}
              <span className="relative inline-block" style={{ color: "#fe2c55" }}>
                BẢO VỆ
                <span className="absolute -bottom-1 left-0 w-full h-1 rounded-full" style={{ background: "#fe2c55" }} />
              </span>
              <br />
              KÊNH TIKTOK
            </h1>

            <div className="flex flex-col items-center gap-1">
              <p className="text-[#8888aa] text-lg">Tỉ lệ thành công lên đến</p>
              <div className="text-8xl md:text-9xl font-black leading-none" style={{ fontFamily: "'Archivo Black', sans-serif", background: "linear-gradient(135deg, #fe2c55, #25f4ee)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", filter: "drop-shadow(0 0 40px rgba(254,44,85,0.4))" }}>
                95%
              </div>
              <p className="text-white/60 text-sm">(Con số này không phải bịa đâu nha 😅)</p>
            </div>

            <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-5 py-3 backdrop-blur-sm">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-[#fe2c55] flex-shrink-0">
                <ImageWithFallback src={avatarImg} alt="Phạm Đức" className="w-full h-full object-cover" />
              </div>
              <div className="text-left">
                <p className="text-white font-bold text-base leading-tight">Phạm Đức</p>
                <p className="text-[#25f4ee] text-xs font-semibold">Bác sĩ kênh TikTok 👨‍⚕️</p>
              </div>
              <div className="ml-2 flex gap-0.5">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />)}
              </div>
            </div>

            <button onClick={() => goToSlide(1)} className="group relative overflow-hidden rounded-full px-8 py-4 font-black text-lg text-white transition-transform hover:scale-105 active:scale-95" style={{ fontFamily: "'Archivo Black', sans-serif", background: "linear-gradient(135deg, #fe2c55, #ff6b6b)", boxShadow: "0 0 40px rgba(254,44,85,0.5)" }}>
              <span className="relative z-10">Xem Dịch Vụ 🚀</span>
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: "linear-gradient(135deg, #ff6b6b, #fe2c55)" }} />
            </button>
          </div>

          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/30 text-xs animate-bounce">
            <span>Kéo xuống xem thêm ↓</span>
          </div>
        </section>

        {/* ── SLIDE 2: SERVICES ── */}
        <section
          className="relative h-screen flex flex-col overflow-hidden"
          style={{ scrollSnapAlign: "start", background: "#0a0a0f" }}
        >
          <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 50% 60% at 80% 20%, rgba(37,244,238,0.1) 0%, transparent 60%), radial-gradient(ellipse 40% 50% at 10% 80%, rgba(254,44,85,0.1) 0%, transparent 60%)" }} />

          <div className="relative z-10 flex flex-col h-full overflow-y-auto px-6 py-10 max-w-5xl mx-auto w-full" style={{ scrollbarWidth: "none" }}>
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 bg-[#25f4ee]/10 border border-[#25f4ee]/20 rounded-full px-4 py-1.5 text-[#25f4ee] text-sm font-bold mb-4">
                <Trophy className="w-4 h-4" /> Menu Dịch Vụ
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-white leading-tight" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
                CHÚNG TÔI LÀM ĐƯỢC <span style={{ color: "#25f4ee" }}>GÌ?</span>
              </h2>
              <p className="text-[#8888aa] mt-2 text-base">
                Câu trả lời: Gần như tất cả 😎 (trừ làm cho bạn nổi tiếng — cái đó tự lo nha)
              </p>
            </div>

            <div className="grid grid-cols-4 gap-3 mb-8">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col items-center text-center rounded-2xl p-3 border border-white/8" style={{ background: "rgba(255,255,255,0.03)" }}>
                  <span className="text-2xl mb-1">{s.emoji}</span>
                  <span className="text-2xl md:text-3xl font-black text-white" style={{ fontFamily: "'Archivo Black', sans-serif" }}>{s.value}</span>
                  <span className="text-[#8888aa] text-xs mt-0.5 leading-tight">{s.label}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-8">
              {services.map((svc) => <ServiceCard key={svc.title} {...svc} />)}
            </div>

            <div className="rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 border border-white/10" style={{ background: "linear-gradient(135deg, rgba(254,44,85,0.15), rgba(37,244,238,0.08))" }}>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-[#fe2c55] flex-shrink-0">
                  <ImageWithFallback src={avatarImg} alt="Phạm Đức" className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="text-white font-black text-lg" style={{ fontFamily: "'Archivo Black', sans-serif" }}>Phạm Đức đang chờ bạn! 👋</p>
                  <p className="text-[#8888aa] text-sm">Liên hệ ngay — chú phản hồi nhanh hơn cả mì gói 🍜</p>
                </div>
              </div>
              <a href="https://www.tiktok.com" target="_blank" rel="noopener noreferrer" className="flex-shrink-0 flex items-center gap-2 rounded-full px-6 py-3 font-black transition-transform hover:scale-105" style={{ fontFamily: "'Archivo Black', sans-serif", background: "linear-gradient(135deg, #25f4ee, #1dd9d4)", color: "#0a0a0f", boxShadow: "0 0 30px rgba(37,244,238,0.4)" }}>
                <PhoneCall className="w-4 h-4" />
                Liên Hệ Ngay
              </a>
            </div>
          </div>

          <button onClick={() => goToSlide(0)} className="absolute bottom-6 right-6 z-20 text-white/30 hover:text-white/70 transition-colors text-xs flex flex-col items-center gap-1">
            <span>↑</span><span>Lên đầu</span>
          </button>
        </section>
      </div>

      {/* Slide indicators */}
      <div className="fixed right-6 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-3">
        {[0, 1].map((i) => (
          <button key={i} onClick={() => goToSlide(i)} className="w-2.5 transition-all duration-300" style={{ height: currentSlide === i ? "32px" : "10px", borderRadius: "99px", background: currentSlide === i ? "#fe2c55" : "rgba(255,255,255,0.25)", boxShadow: currentSlide === i ? "0 0 12px rgba(254,44,85,0.8)" : "none" }} />
        ))}
      </div>
    </>
  );
}

function ServiceCard({ icon: Icon, title, desc, color }: { icon: React.ElementType; title: string; desc: string; color: string }) {
  return (
    <div className="group relative rounded-2xl p-5 border border-white/8 transition-all duration-300 hover:border-white/20 hover:-translate-y-1 cursor-default" style={{ background: "rgba(255,255,255,0.03)" }}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${color}20`, border: `1px solid ${color}40` }}>
        <Icon className="w-5 h-5" style={{ color }} />
      </div>
      <h3 className="text-white font-black text-base mb-1.5" style={{ fontFamily: "'Archivo Black', sans-serif" }}>{title}</h3>
      <p className="text-[#8888aa] text-sm leading-relaxed">{desc}</p>
      <div className="flex items-center gap-1.5 mt-3">
        <CheckCircle className="w-3.5 h-3.5" style={{ color }} />
        <span className="text-xs font-semibold" style={{ color }}>Bảo đảm kết quả</span>
      </div>
      <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" style={{ boxShadow: `inset 0 0 30px ${color}10` }} />
    </div>
  );
}

function FloatingShapes() {
  const shapes = [
    { top: "10%", left: "8%", size: 18, delay: 0, color: "#fe2c55" },
    { top: "20%", right: "10%", size: 14, delay: 1, color: "#25f4ee" },
    { top: "70%", left: "5%", size: 22, delay: 2, color: "#25f4ee" },
    { top: "80%", right: "8%", size: 16, delay: 0.5, color: "#fe2c55" },
    { top: "45%", left: "2%", size: 10, delay: 1.5, color: "#ffffff" },
    { top: "35%", right: "4%", size: 12, delay: 2.5, color: "#ffffff" },
  ];
  return (
    <>
      {shapes.map((s, i) => (
        <div key={i} className="absolute pointer-events-none opacity-20" style={{ top: s.top, left: "left" in s ? s.left : undefined, right: "right" in s ? (s as any).right : undefined, width: s.size, height: s.size, borderRadius: "50%", background: s.color, animation: `float${i % 3} ${3 + i * 0.5}s ease-in-out infinite`, animationDelay: `${s.delay}s`, filter: `blur(2px)` }} />
      ))}
      <style>{`
        @keyframes float0 { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-18px)} }
        @keyframes float1 { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
        @keyframes float2 { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-24px)} }
      `}</style>
    </>
  );
}
