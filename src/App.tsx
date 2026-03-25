import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  ShieldCheck, 
  Users, 
  Calendar, 
  MessageSquare, 
  Bell, 
  Search, 
  User, 
  LogOut, 
  ChevronLeft, 
  ChevronRight,
  BarChart3,
  PieChart,
  Lightbulb,
  Target,
  TrendingUp,
  Clock,
  AlertCircle,
  CheckCircle2,
  Menu,
  X,
  Scale,
  Briefcase,
  FileText,
  HelpCircle,
  ArrowUpRight,
  Sparkles,
  Send,
  Library,
  BookOpen,
  Download,
  Brain,
  FileSearch,
  Activity,
  ShieldAlert,
  FileCheck,
  Mic,
  Volume2,
  Languages,
  Phone,
  PhoneOff,
  FileUp,
  History,
  Paperclip,
  AlertTriangle,
  CheckCircle,
  Info,
  Calculator,
  Gavel,
  Coins,
  FileWarning,
  Receipt,
  FileMinus,
  ArrowDownRight,
  ArrowUpLeft,
  Radar,
  CreditCard,
  Sun,
  Filter,
  ArrowUpDown,
  Moon,
  Globe,
  Settings,
  Home,
  LogIn,
  Upload,
  UserCircle,
  Database,
  Play,
  RefreshCw,
  Trophy,
  ShieldCheck as ShieldCheckIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import Papa from 'papaparse';
import Markdown from 'react-markdown';
import { chatWithTadbeer, getQuickAdvice, review_duty_audit, review_fiap_audit, compare_duty_rates, reanalyze_fiap_audit, get_strategic_recommendations, get_customs_challenge } from './services/gemini';
import { DOCUMENTS, type Document } from './constants/documents';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function getGreeting(lang: Language) {
  const hour = new Date().getHours();
  if (hour < 12) return lang === 'ar' ? 'صباح الخير' : 'Good Morning';
  if (hour < 18) return lang === 'ar' ? 'مساء الخير' : 'Good Afternoon';
  return lang === 'ar' ? 'مساء الخير' : 'Good Evening';
}

function QuickSearch({ isOpen, onClose, onNavigate, lang, t }: any) {
  const [query, setQuery] = useState('');
  const results = query.trim() === '' ? [] : DOCUMENTS.filter(doc => 
    doc.title.toLowerCase().includes(query.toLowerCase()) || 
    doc.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-20 px-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
          >
            <div className="p-4 border-b border-slate-100 flex items-center gap-3">
              <Search className="text-slate-400" size={20} />
              <input 
                autoFocus
                type="text" 
                placeholder={t('searchPlaceholder')}
                className="flex-1 bg-transparent border-none focus:ring-0 text-lg text-slate-700"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 transition-all">
                <X size={20} />
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-4 custom-scrollbar">
              {results.length > 0 ? (
                <div className="space-y-2">
                  {results.map((doc) => (
                    <button 
                      key={doc.id}
                      onClick={() => { onNavigate('library'); onClose(); }}
                      className="w-full text-right flex items-center gap-4 p-4 rounded-2xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100 group"
                    >
                      <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                        <BookOpen size={20} />
                      </div>
                      <div className="flex-1 text-right">
                        <h4 className="font-bold text-slate-800 text-sm">{doc.title}</h4>
                        <p className="text-xs text-slate-500 line-clamp-1">{doc.description}</p>
                      </div>
                      <ArrowUpRight size={16} className="text-slate-300 group-hover:text-primary transition-colors" />
                    </button>
                  ))}
                </div>
              ) : query.trim() !== '' ? (
                <div className="py-12 text-center space-y-4">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                    <Search size={32} className="text-slate-300" />
                  </div>
                  <p className="text-slate-500 font-medium">{lang === 'ar' ? 'لم يتم العثور على نتائج لـ' : 'No results found for'} "{query}"</p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3 px-2">{lang === 'ar' ? 'روابط سريعة' : 'Quick Links'}</h5>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { label: t('leaves'), screen: 'leaves', icon: Calendar },
                        { label: t('hr'), screen: 'hr', icon: Users },
                        { label: t('customsProcedures'), screen: 'customsProcedures', icon: Gavel },
                        { label: t('customs'), screen: 'customs', icon: Scale },
                        { label: t('fiap'), screen: 'fiap', icon: Brain },
                      ].map((link, i) => (
                        <button 
                          key={i}
                          onClick={() => { onNavigate(link.screen); onClose(); }}
                          className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-all border border-slate-100 text-slate-700 font-medium text-sm"
                        >
                          <link.icon size={16} className="text-primary" />
                          {link.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-4 text-[10px] text-slate-400 font-bold uppercase">
                <span className="flex items-center gap-1"><kbd className="bg-white border border-slate-200 px-1.5 py-0.5 rounded shadow-sm">ESC</kbd> {lang === 'ar' ? 'للإغلاق' : 'to close'}</span>
              </div>
              <div className="flex items-center gap-1 text-[10px] text-primary font-bold">
                <Sparkles size={12} />
                {lang === 'ar' ? 'مدعوم بالذكاء الاصطناعي' : 'AI Powered Search'}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// --- Types ---
type Tab = 'home' | 'services' | 'stats' | 'notifications' | 'settings';
type Screen = 'dashboard' | 'services' | 'stats' | 'notifications' | 'settings' | 'smartTadbeer' | 'fiap' | 'customs' | 'customsProcedures' | 'hr' | 'leaves' | 'library' | 'myFiles' | 'strategic' | 'reports' | 'dutyAudit' | 'costAuditor' | 'chat' | 'pricing' | 'customsExpertChallenge';
type Language = 'ar' | 'en';
type AuthState = 'splash' | 'welcome' | 'login' | 'authenticated';

interface Translation {
  [key: string]: {
    ar: string;
    en: string;
  };
}

const TRANSLATIONS: Translation = {
  home: { ar: 'الرئيسية', en: 'Home' },
  services: { ar: 'الخدمات', en: 'Services' },
  stats: { ar: 'الإحصائيات', en: 'Statistics' },
  notifications: { ar: 'الإشعارات', en: 'Notifications' },
  dashboard: { ar: 'لوحة التحكم', en: 'Dashboard' },
  smartExpert: { ar: 'تدبير الذكي', en: 'Smart Tadbeer' },
  customs: { ar: 'المساعد الجمركي', en: 'Customs Assistant' },
  customsProcedures: { ar: 'أنظمة وإجراءات الجمارك', en: 'Customs Procedures & Regs' },
  hr: { ar: 'الموارد البشرية', en: 'HR Consultant' },
  leaves: { ar: 'الإجازات والمزايا', en: 'Leaves & Benefits' },
  library: { ar: 'المكتبة القانونية', en: 'Knowledge Base' },
  fiap: { ar: 'محرك التدقيق FIAP', en: 'FIAP Audit Engine' },
  dutyAudit: { ar: 'مدقق الفروقات الجمركية', en: 'Duty Audit Tool' },
  costAuditor: { ar: 'مدقق هيكل التكاليف', en: 'Cost Structure Auditor' },
  chat: { ar: 'المحادثة الذكية', en: 'Smart Chat' },
  myFiles: { ar: 'ملفاتي', en: 'My Files' },
  strategic: { ar: 'الذكاء الاستراتيجي', en: 'Strategic Intelligence' },
  reports: { ar: 'التقارير الفورية', en: 'Instant Reports' },
  pricing: { ar: 'باقات الاشتراك', en: 'Subscription Plans' },
  customsExpertChallenge: { ar: '🚀 تحدي الخبير الجمركي', en: '🚀 Customs Expert Challenge' },
  settings: { ar: 'الإعدادات', en: 'Settings' },
  professional: { ar: 'الباقة الاحترافية', en: 'Professional Plan' },
  business: { ar: 'باقة الأعمال', en: 'Business Plan' },
  corporate: { ar: 'باقة الشركات', en: 'Corporate Plan' },
  free: { ar: 'الوصول المجاني', en: 'Free Access' },
  monthly: { ar: 'شهرياً', en: 'Monthly' },
  annually: { ar: 'سنوياً', en: 'Annually' },
  subscribe: { ar: 'اشترك الآن', en: 'Subscribe Now' },
  currentPlan: { ar: 'باقتك الحالية', en: 'Current Plan' },
  upgrade: { ar: 'ترقية الحساب', en: 'Upgrade Account' },
  welcome: { ar: 'أهلاً بك في تدبير الذكي', en: 'Welcome to Smart Tadbeer' },
  summary: { ar: 'نقدم لكم ملخصاً موجزاً لنشاطكم اليومي والخدمات المتاحة.', en: 'Providing you with a brief summary of your daily activity and available services.' },
  askExpert: { ar: 'طلب استشارة', en: 'Ask Tadbeer' },
  activityLog: { ar: 'سجل النشاط', en: 'Activity Log' },
  logout: { ar: 'تسجيل الخروج', en: 'Logout' },
  searchPlaceholder: { ar: 'ابحث عن إجراء، قانون، أو معلومة...', en: 'Search for procedure, law, or info...' },
  chatPlaceholder: { ar: 'يرجى كتابة استفساركم هنا...', en: 'Please write your inquiry here...' },
  typing: { ar: 'تدبير الذكي يكتب...', en: 'Smart Tadbeer is typing...' },
  connected: { ar: 'متصل ومستعد للمساعدة', en: 'Connected and ready to help' },
  disclaimer: { ar: 'تدبير الذكي قد يرتكب أخطاء، يرجى مراجعة اللوائح الرسمية دائماً.', en: 'Smart Tadbeer may make mistakes, please always review official regulations.' },
  startAudit: { ar: 'بدء التدقيق', en: 'Start Audit' },
  uploadDocs: { ar: 'رفع المستندات', en: 'Upload Documents' },
  analyzeCase: { ar: 'تحليل القضية', en: 'Analyze Case' },
  uploadAndAnalyze: { ar: 'رفع وتحليل المستندات', en: 'Upload & Analyze Documents' },
  auditResults: { ar: 'نتائج التحليل', en: 'Analysis Results' },
  detailedReport: { ar: 'عرض التقرير التفصيلي', en: 'View Detailed Report' },
  compliance: { ar: 'الامتثال', en: 'Compliance' },
  suspicion: { ar: 'اشتباه', en: 'Suspicion' },
  violation: { ar: 'مخالفة', en: 'Violation' },
  userName: { ar: 'تدبير الذكي', en: 'Smart Tadbeer' },
  userRole: { ar: 'مستشار جمركي ذكي', en: 'Smart Customs Consultant' }
};

interface Message {
  role: 'user' | 'ai';
  text: string;
  files?: { name: string, type: string, data: string }[];
}

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  time: string;
  read: boolean;
}

// --- Mock Data ---
const MOCK_NOTIFICATIONS: Notification[] = [
  { id: '1', title: 'تنبيه إداري', message: 'تم تحديث لائحة الإجراءات الجمركية للمنافذ البرية.', type: 'info', time: 'منذ ساعتين', read: false },
  { id: '2', title: 'رصيد الإجازات', message: 'لديك رصيد إجازة سنوية غير مستخدم (18 يوماً).', type: 'warning', time: 'منذ 5 ساعات', read: false },
  { id: '3', title: 'تحديث نظام', message: 'تم تفعيل خاصية التدقيق الآلي للشحنات التجارية.', type: 'success', time: 'أمس', read: true },
];

// --- Components ---

const SidebarItem = ({ 
  icon: Icon, 
  label, 
  active, 
  onClick, 
  collapsed 
}: { 
  icon: any, 
  label: string, 
  active: boolean, 
  onClick: () => void,
  collapsed: boolean
}) => (
  <button
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
      active ? "sidebar-item-active" : "sidebar-item-inactive"
    )}
  >
    <Icon size={22} className={cn(active ? "text-white" : "group-hover:scale-110 transition-transform")} />
    {!collapsed && <span className="font-medium text-sm">{label}</span>}
  </button>
);

const StatCard = ({ title, value, icon: Icon, trend, color, lang }: any) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 relative overflow-hidden group"
  >
    <div className="flex items-center justify-between mb-4">
      <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg transition-transform group-hover:scale-110", color)}>
        <Icon size={24} />
      </div>
      {trend && (
        <div className={cn(
          "flex items-center gap-1 text-[10px] font-black px-2 py-1 rounded-full",
          trend > 0 ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
        )}>
          {trend > 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          {Math.abs(trend)}%
        </div>
      )}
    </div>
    <div className="space-y-1">
      <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</h3>
      <p className="text-3xl font-black text-slate-900 tracking-tighter">{value}</p>
    </div>
    
    <div className="absolute -bottom-6 -right-6 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
      <Icon size={120} />
    </div>
  </motion.div>
);

const readText = (text: string, lang: Language) => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  }
};

function Pricing({ lang, t, onSubscribe, currentPlan }: any) {
  const plans = [
    {
      id: 'free',
      name: t('free'),
      price: '0',
      period: lang === 'ar' ? 'تجربة' : 'Trial',
      features: lang === 'ar' ? [
        '3 استشارات ذكية شهرياً',
        'تدقيق مستند واحد يومياً',
        'الوصول للمكتبة العامة',
        'دعم فني عبر البريد'
      ] : [
        '3 Smart Consultations/mo',
        '1 Document Audit/day',
        'Public Library Access',
        'Email Support'
      ],
      color: 'bg-slate-100 text-slate-600',
      btnColor: 'bg-slate-800 text-white hover:bg-slate-900'
    },
    {
      id: 'professional',
      name: t('professional'),
      price: '299',
      period: lang === 'ar' ? 'شهرياً' : 'Monthly',
      features: lang === 'ar' ? [
        'استشارات ذكية غير محدودة',
        'تدقيق 50 مستند شهرياً',
        'تحليل القضايا الجمركية',
        'دعم فني متميز 24/7'
      ] : [
        'Unlimited Smart Consultations',
        '50 Document Audits/mo',
        'Customs Case Analysis',
        '24/7 Premium Support'
      ],
      color: 'bg-primary/10 text-primary',
      btnColor: 'bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20',
      popular: true
    },
    {
      id: 'business',
      name: t('business'),
      price: '999',
      period: lang === 'ar' ? 'شهرياً' : 'Monthly',
      features: lang === 'ar' ? [
        'كل مميزات الباقة الاحترافية',
        'تدقيق مستندات غير محدود',
        'محرك FIAP المتقدم',
        'تقارير تحليلية شهرية'
      ] : [
        'All Professional Features',
        'Unlimited Document Audits',
        'Advanced FIAP Engine',
        'Monthly Analytical Reports'
      ],
      color: 'bg-secondary/10 text-secondary',
      btnColor: 'bg-secondary text-white hover:bg-secondary/90 shadow-lg shadow-secondary/20'
    }
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-12 py-8">
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-bold text-slate-800">{t('pricing')}</h2>
        <p className="text-slate-500 max-w-2xl mx-auto">
          {lang === 'ar' ? 'اختر الباقة المناسبة لاحتياجاتك وابدأ في توفير الوقت والمال مع تدبير الذكي.' : 'Choose the plan that fits your needs and start saving time and money with the Smart Tadbeer.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan) => (
          <div 
            key={plan.id}
            className={cn(
              "bg-white rounded-3xl p-8 border transition-all relative flex flex-col",
              plan.popular ? "border-primary shadow-xl scale-105 z-10" : "border-slate-100 shadow-sm hover:shadow-md",
              currentPlan === plan.id && "ring-2 ring-primary ring-offset-4"
            )}
          >
            {plan.popular && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-bold px-4 py-1 rounded-full uppercase tracking-wider">
                {lang === 'ar' ? 'الأكثر طلباً' : 'Most Popular'}
              </div>
            )}
            
            <div className="space-y-6 flex-1">
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-slate-800">{plan.name}</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-slate-900">{plan.price}</span>
                  <span className="text-sm text-slate-500 font-medium">AED / {plan.period}</span>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{lang === 'ar' ? 'المميزات' : 'Features'}</p>
                <ul className="space-y-3">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm text-slate-600">
                      <CheckCircle2 size={18} className="text-success shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <button 
              onClick={() => onSubscribe(plan.id)}
              disabled={currentPlan === plan.id}
              className={cn(
                "w-full py-4 rounded-2xl font-bold mt-8 transition-all",
                plan.btnColor,
                currentPlan === plan.id && "bg-slate-100 text-slate-400 cursor-default"
              )}
            >
              {currentPlan === plan.id ? t('currentPlan') : t('subscribe')}
            </button>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 rounded-3xl p-8 text-white flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="space-y-2">
          <h3 className="text-2xl font-bold">{t('corporate')}</h3>
          <p className="text-slate-400 text-sm max-w-xl">
            {lang === 'ar' ? 'حلول مخصصة للمؤسسات الكبرى والشركات الحكومية مع ميزات أمان متقدمة ودعم مخصص.' : 'Customized solutions for large enterprises and government companies with advanced security features and dedicated support.'}
          </p>
        </div>
        <button className="px-8 py-4 bg-white text-slate-900 rounded-2xl font-bold hover:bg-slate-100 transition-all whitespace-nowrap">
          {lang === 'ar' ? 'تواصل معنا' : 'Contact Us'}
        </button>
      </div>
    </motion.div>
  );
}

// --- Auth Components ---

function SplashScreen({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onComplete, 3000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-[#050505] flex flex-col items-center justify-center z-[100] overflow-hidden">
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600 rounded-full blur-[120px]" />
      </div>

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-col items-center"
      >
        <div className="w-28 h-28 bg-gradient-to-br from-indigo-600 to-blue-700 rounded-[2rem] flex items-center justify-center mb-8 shadow-[0_20px_50px_rgba(79,70,229,0.3)] rotate-3">
          <Brain className="w-14 h-14 text-white -rotate-3" />
        </div>
        <h1 className="text-5xl font-black text-white mb-3 tracking-tighter uppercase">
          Smart <span className="text-indigo-500">Tadbeer</span>
        </h1>
        <p className="text-slate-400 text-xl font-light tracking-[0.2em] uppercase">
          نحو ذكاء مؤسسي متكامل
        </p>
        
        <div className="mt-16 flex flex-col items-center w-64">
          <div className="w-full h-[2px] bg-slate-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="w-full h-full bg-gradient-to-r from-transparent via-indigo-500 to-transparent"
            />
          </div>
          <span className="mt-4 text-[10px] text-slate-500 font-bold tracking-widest uppercase opacity-50">
            Initializing Strategic Core...
          </span>
        </div>
      </motion.div>
    </div>
  );
}

function WelcomeScreen({ onLogin, onGuest, lang }: { onLogin: () => void, onGuest: () => void, lang: Language }) {
  const features = [
    { icon: Brain, title: lang === 'ar' ? 'ذكاء استراتيجي متقدم' : 'Advanced Strategic AI', desc: '🤖' },
    { icon: BarChart3, title: lang === 'ar' ? 'تدقيق جمركي ذكي' : 'Smart Customs Audit', desc: '📊' },
    { icon: Users, title: lang === 'ar' ? 'إدارة الموارد البشرية' : 'HR Management', desc: '👥' },
    { icon: FileText, title: lang === 'ar' ? 'تقارير فورية' : 'Instant Reports', desc: '📄' },
  ];

  return (
    <div className="fixed inset-0 bg-white flex items-center justify-center z-[90] p-4 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:32px_32px] opacity-20" />
      
      <div className="max-w-6xl w-full grid md:grid-cols-2 bg-white rounded-[2.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.1)] border border-slate-100 overflow-hidden relative z-10">
        <div className="bg-[#0a0a0a] p-16 text-white flex flex-col justify-center relative overflow-hidden">
          <div className="absolute top-[-20%] right-[-20%] w-[60%] h-[60%] bg-indigo-600/20 rounded-full blur-[100px]" />
          
          <motion.div
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="relative z-10 mb-12"
          >
            <div className="w-20 h-20 bg-gradient-to-br from-indigo-600 to-blue-700 rounded-2xl flex items-center justify-center mb-8 shadow-xl">
              <Brain className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-4xl font-black mb-6 leading-tight tracking-tight">
              Smart <br />
              <span className="text-indigo-500">Tadbeer</span>
            </h2>
            <p className="text-slate-400 text-lg font-light leading-relaxed max-w-sm">
              {lang === 'ar' ? 'نظام متكامل لإدارة المؤسسات بالذكاء الاصطناعي، يجمع بين الدقة التقنية والرؤية الاستراتيجية.' : 'Integrated AI-powered institutional management system, combining technical precision with strategic vision.'}
            </p>
          </motion.div>
          
          <div className="space-y-8 relative z-10">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.4 + i * 0.1 }}
                className="flex items-center gap-5 group"
              >
                <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center group-hover:bg-indigo-600/20 group-hover:border-indigo-500/30 transition-all">
                  <f.icon className="w-6 h-6 text-slate-300 group-hover:text-indigo-400 transition-colors" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-200 tracking-wide">{f.title}</h3>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
        
        <div className="p-16 flex flex-col justify-center items-center text-center bg-white">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="w-full max-w-sm"
          >
            <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">
              {lang === 'ar' ? 'مرحباً بك في تدبير الذكي' : 'Welcome to Smart Tadbeer'}
            </h2>
            <p className="text-slate-500 mb-12 text-sm leading-relaxed">
              {lang === 'ar' ? 'ابدأ رحلتك نحو التميز المؤسسي المدعوم بالذكاء الاصطناعي.' : 'Start your journey towards AI-powered institutional excellence.'}
            </p>
            
            <div className="space-y-4">
              <button
                onClick={onLogin}
                className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-3 shadow-[0_15px_30px_rgba(79,70,229,0.2)] hover:shadow-[0_20px_40px_rgba(79,70,229,0.3)] hover:-translate-y-1"
              >
                <LogIn className="w-5 h-5" />
                {lang === 'ar' ? 'تسجيل الدخول' : 'Login'}
              </button>
              <button
                onClick={onGuest}
                className="w-full py-5 bg-slate-50 text-slate-600 rounded-2xl font-bold hover:bg-slate-100 transition-all border border-slate-100 hover:border-slate-200"
              >
                {lang === 'ar' ? 'الدخول كزائر' : 'Enter as Guest'}
              </button>
            </div>
            
            <p className="mt-10 text-slate-400 text-xs font-medium uppercase tracking-widest">
              {lang === 'ar' ? 'الوصول المحدود متاح للزوار' : 'Limited access available for guests'}
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function LoginScreen({ onBack, onSuccess, lang }: { onBack: () => void, onSuccess: () => void, lang: Language }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock login
    if (username && password) {
      onSuccess();
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-50 flex items-center justify-center z-[95] p-4">
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-10"
      >
        <button onClick={onBack} className="mb-6 text-slate-500 hover:text-indigo-600 flex items-center gap-2">
          <ChevronLeft className={cn("w-5 h-5", lang === 'ar' && "rotate-180")} />
          {lang === 'ar' ? 'رجوع' : 'Back'}
        </button>
        
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <ShieldCheckIcon className="w-8 h-8 text-indigo-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">{lang === 'ar' ? 'تسجيل الدخول' : 'Login'}</h2>
          <p className="text-slate-500 mt-2">{lang === 'ar' ? 'أدخل بيانات الاعتماد الخاصة بك' : 'Enter your credentials'}</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">{lang === 'ar' ? 'اسم المستخدم' : 'Username'}</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              placeholder={lang === 'ar' ? 'أدخل اسم المستخدم' : 'Enter username'}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">{lang === 'ar' ? 'كلمة المرور' : 'Password'}</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              placeholder={lang === 'ar' ? 'أدخل كلمة المرور' : 'Enter password'}
            />
          </div>
          
          <button
            type="submit"
            className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
          >
            {lang === 'ar' ? 'دخول' : 'Login'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

function SmartTadbeer({ lang }: { lang: Language }) {
  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-blue-700 rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-200">
            <Brain className="text-white" size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              {lang === 'ar' ? 'تدبير الذكي' : 'Smart Tadbeer'}
            </h1>
            <p className="text-slate-500 font-medium">
              {lang === 'ar' ? 'توصيات استراتيجية مدعومة بالذكاء الاصطناعي' : 'AI-powered strategic recommendations'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold border border-emerald-100 flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            {lang === 'ar' ? 'النظام نشط' : 'System Active'}
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all group">
          <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-all">
            <Target size={28} />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-3">{lang === 'ar' ? 'توصيات استراتيجية' : 'Strategic Insights'}</h3>
          <p className="text-sm text-slate-500 leading-relaxed">{lang === 'ar' ? 'اقتراحات مبنية على تحليل البيانات التاريخية والاتجاهات المستقبلية.' : 'Suggestions based on historical data analysis and future trends.'}</p>
        </div>
        <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all group">
          <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-emerald-600 group-hover:text-white transition-all">
            <TrendingUp size={28} />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-3">{lang === 'ar' ? 'تحليل الأداء المؤسسي' : 'Institutional Analysis'}</h3>
          <p className="text-sm text-slate-500 leading-relaxed">{lang === 'ar' ? 'مراقبة دقيقة لمؤشرات الأداء الرئيسية وتقديم تقارير استشرافية.' : 'Precise monitoring of KPIs and providing forward-looking reports.'}</p>
        </div>
        <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all group">
          <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-amber-600 group-hover:text-white transition-all">
            <Lightbulb size={28} />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-3">{lang === 'ar' ? 'دعم اتخاذ القرار' : 'Decision Support'}</h3>
          <p className="text-sm text-slate-500 leading-relaxed">{lang === 'ar' ? 'محاكاة السيناريوهات المختلفة لتقليل المخاطر وزيادة الكفاءة.' : 'Simulating different scenarios to reduce risks and increase efficiency.'}</p>
        </div>
      </div>
    </div>
  );
}

import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  BarChart,
  Bar
} from 'recharts';

function ServicesScreen({ lang, t, onNavigate }: any) {
  const services = [
    { id: 'smartTadbeer', icon: Brain, title: t('smartExpert'), color: 'bg-indigo-500', desc: lang === 'ar' ? 'مساعد ذكي شامل' : 'Comprehensive AI assistant' },
    { id: 'fiap', icon: FileSearch, title: t('fiap'), color: 'bg-blue-500', desc: lang === 'ar' ? 'محرك التدقيق الاستخباري' : 'Intelligence Audit Engine' },
    { id: 'customs', icon: Scale, title: t('customs'), color: 'bg-amber-500', desc: lang === 'ar' ? 'المساعد الجمركي' : 'Customs Assistant' },
    { id: 'customsProcedures', icon: Gavel, title: lang === 'ar' ? 'أنظمة وإجراءات الجمارك' : 'Customs Procedures & Regs', color: 'bg-orange-600', desc: lang === 'ar' ? 'مساعد متخصص في الإجراءات والأنظمة الجمركية' : 'Dedicated AI assistant for customs procedures and regulations' },
    { id: 'hr', icon: Users, title: t('hr'), color: 'bg-emerald-500', desc: lang === 'ar' ? 'استشارات الموارد البشرية' : 'HR Consultant' },
    { id: 'leaves', icon: Calendar, title: t('leaves'), color: 'bg-rose-500', desc: lang === 'ar' ? 'نظام الإجازات' : 'Leave System' },
    { id: 'library', icon: Library, title: t('library'), color: 'bg-violet-500', desc: lang === 'ar' ? 'المكتبة المعرفية' : 'Knowledge Library' },
    { id: 'strategic', icon: Target, title: t('strategic'), color: 'bg-cyan-500', desc: lang === 'ar' ? 'الذكاء الاستراتيجي' : 'Strategic Intelligence' },
    { id: 'reports', icon: BarChart3, title: t('reports'), color: 'bg-orange-500', desc: lang === 'ar' ? 'التقارير الفورية' : 'Instant Reports' },
    { id: 'dutyAudit', icon: Calculator, title: t('dutyAudit'), color: 'bg-indigo-600', desc: lang === 'ar' ? 'مدقق الرسوم الجمركية' : 'Duty Auditor' },
    { id: 'costAuditor', icon: Coins, title: t('costAuditor'), color: 'bg-slate-700', desc: lang === 'ar' ? 'مدقق هيكل التكلفة' : 'Cost Auditor' },
    { id: 'customsExpertChallenge', icon: Trophy, title: t('customsExpertChallenge'), color: 'bg-yellow-500', desc: lang === 'ar' ? 'تحدي المعرفة الجمركية' : 'Customs Knowledge Challenge' },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">{t('services')}</h2>
        <div className="flex items-center bg-slate-100 rounded-xl p-1">
          <button className="px-4 py-1.5 bg-white text-primary rounded-lg text-xs font-bold shadow-sm">{lang === 'ar' ? 'الكل' : 'All'}</button>
          <button className="px-4 py-1.5 text-slate-500 text-xs font-bold">{lang === 'ar' ? 'المفضلة' : 'Favorites'}</button>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service) => (
          <button 
            key={service.id}
            onClick={() => onNavigate(service.id)}
            className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md hover:border-primary/20 transition-all text-right group"
          >
            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg group-hover:scale-110 transition-transform", service.color)}>
              <service.icon size={24} />
            </div>
            <h3 className="font-bold text-slate-800 mb-1">{service.title}</h3>
            <p className="text-xs text-slate-400 line-clamp-2">{service.desc}</p>
          </button>
        ))}
      </div>
    </motion.div>
  );
}

function StatisticsScreen({ lang, t }: any) {
  const data = [
    { name: 'Jan', value: 400 },
    { name: 'Feb', value: 300 },
    { name: 'Mar', value: 600 },
    { name: 'Apr', value: 800 },
    { name: 'May', value: 500 },
    { name: 'Jun', value: 900 },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-8">
      <h2 className="text-2xl font-bold text-slate-800">{t('stats')}</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard icon={Activity} title={lang === 'ar' ? 'إجمالي العمليات' : 'Total Operations'} value="1,284" trend={12} color="bg-primary" lang={lang} />
        <StatCard icon={CheckCircle} title={lang === 'ar' ? 'نسبة الامتثال' : 'Compliance Rate'} value="94.2%" trend={2.4} color="bg-success" lang={lang} />
        <StatCard icon={AlertTriangle} title={lang === 'ar' ? 'التنبيهات النشطة' : 'Active Alerts'} value="12" trend={-4} color="bg-danger" lang={lang} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-6">{lang === 'ar' ? 'أداء العمليات' : 'Operations Performance'}</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Area type="monotone" dataKey="value" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-6">{lang === 'ar' ? 'توزيع المخاطر' : 'Risk Distribution'}</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function NotificationsScreen({ lang, t, notifications, onMarkAsRead, onClearAll }: any) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">{t('notifications')}</h2>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => notifications.forEach((n: any) => !n.read && onMarkAsRead(n.id))}
            className="text-xs font-bold text-primary hover:underline"
          >
            {lang === 'ar' ? 'تحديد الكل كمقروء' : 'Mark all as read'}
          </button>
          <button 
            onClick={onClearAll}
            className="text-xs font-bold text-danger hover:underline"
          >
            {lang === 'ar' ? 'مسح الكل' : 'Clear All'}
          </button>
        </div>
      </div>
      <div className="space-y-4">
        {notifications.length > 0 ? (
          notifications.map((n: any) => (
            <div 
              key={n.id} 
              onClick={() => onMarkAsRead(n.id)}
              className={cn(
                "bg-white p-6 rounded-3xl shadow-sm border transition-all cursor-pointer group",
                n.read ? "border-slate-100 opacity-75" : "border-primary/20 bg-primary/[0.02]"
              )}
            >
              <div className="flex items-start gap-4">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                  n.type === 'info' ? "bg-blue-100 text-blue-600" :
                  n.type === 'warning' ? "bg-amber-100 text-amber-600" :
                  n.type === 'error' ? "bg-red-100 text-red-600" :
                  "bg-emerald-100 text-emerald-600"
                )}>
                  {n.type === 'info' ? <Info size={20} /> :
                   n.type === 'warning' ? <AlertTriangle size={20} /> :
                   n.type === 'error' ? <AlertCircle size={20} /> :
                   <CheckCircle size={20} />}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-800">{n.title}</h4>
                    <span className="text-[10px] text-slate-400 font-medium">{n.time}</span>
                  </div>
                  <p className="text-sm text-slate-500 leading-relaxed">{n.message}</p>
                </div>
                {!n.read && <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>}
              </div>
            </div>
          ))
        ) : (
          <div className="py-20 text-center space-y-4">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
              <Bell size={40} className="text-slate-200" />
            </div>
            <p className="text-slate-400 font-medium">{lang === 'ar' ? 'لا توجد إشعارات جديدة' : 'No new notifications'}</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function SettingsScreen({ lang, setLang, onLogout }: { lang: Language, setLang: (l: Language) => void, onLogout: () => void }) {
  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900 mb-8">{lang === 'ar' ? 'الإعدادات' : 'Settings'}</h1>
      
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="font-bold mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5 text-indigo-600" />
            {lang === 'ar' ? 'اللغة' : 'Language'}
          </h3>
          <div className="flex gap-4">
            <button
              onClick={() => setLang('ar')}
              className={cn(
                "flex-1 py-3 rounded-xl font-medium transition-all",
                lang === 'ar' ? "bg-indigo-600 text-white" : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              )}
            >
              العربية
            </button>
            <button
              onClick={() => setLang('en')}
              className={cn(
                "flex-1 py-3 rounded-xl font-medium transition-all",
                lang === 'en' ? "bg-indigo-600 text-white" : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              )}
            >
              English
            </button>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="font-bold mb-4 flex items-center gap-2">
            <Moon className="w-5 h-5 text-indigo-600" />
            {lang === 'ar' ? 'المظهر' : 'Appearance'}
          </h3>
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
            <span className="text-slate-600">{lang === 'ar' ? 'الوضع الليلي' : 'Dark Mode'}</span>
            <div className="w-12 h-6 bg-slate-200 rounded-full relative cursor-pointer">
              <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="font-bold mb-4 flex items-center gap-2">
            <UserCircle className="w-5 h-5 text-indigo-600" />
            {lang === 'ar' ? 'الحساب' : 'Account'}
          </h3>
          <button className="w-full text-right py-3 px-4 hover:bg-slate-50 rounded-xl text-slate-600 transition-all">
            {lang === 'ar' ? 'تعديل الملف الشخصي' : 'Edit Profile'}
          </button>
          <button
            onClick={onLogout}
            className="w-full text-right py-3 px-4 hover:bg-red-50 rounded-xl text-red-600 transition-all flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            {lang === 'ar' ? 'تسجيل الخروج' : 'Logout'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [authState, setAuthState] = useState<AuthState>('authenticated');
  const [lang, setLang] = useState<Language>('ar');
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [activeScreen, setActiveScreen] = useState<Screen>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [chatMessages, setChatMessages] = useState<Message[]>([
    { role: 'ai', text: lang === 'ar' ? 'السلام عليكم، معكم تدبير الذكي. يسعدني تقديم الدعم المعرفي والمهني لكم في كافة الاستفسارات المتعلقة بالإجراءات الجمركية وأنظمة الموارد البشرية. ما هو استفساركم؟' : 'Peace be upon you, I am the Smart Tadbeer. I am pleased to provide you with cognitive and professional support in all inquiries related to customs procedures and HR systems. What is your inquiry?' }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [quickAdvice, setQuickAdvice] = useState<string | null>(null);
  const [fiapResults, setFiapResults] = useState<any>(null);
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string, type: string, data: string, date: string, source: string }[]>(
    [
      { name: 'قانون الموارد البشرية 2018.pdf', type: 'application/pdf', data: '', date: '25 Mar 2026', source: 'Library' },
      { name: 'دليل الأمومة والطفولة.pdf', type: 'application/pdf', data: '', date: '25 Mar 2026', source: 'Library' },
      { name: 'مبادئ السلوك الوظيفي.pdf', type: 'application/pdf', data: '', date: '25 Mar 2026', source: 'Library' },
      { name: 'قرار المخصصات المالية 2020.pdf', type: 'application/pdf', data: '', date: '25 Mar 2026', source: 'Library' }
    ]
  );
  const [subscriptionPlan, setSubscriptionPlan] = useState<'free' | 'professional' | 'business' | 'corporate'>('free');
  const [chatMode, setChatMode] = useState<'chat' | 'call' | 'voice'>('chat');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  const t = (key: string) => TRANSLATIONS[key]?.[lang] || key;

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('ltr', lang === 'en');
  }, [lang]);

  useEffect(() => {
    const fetchAdvice = async () => {
      const prompt = lang === 'ar' ? "نصيحة للموظف الجمركي في بداية اليوم" : "Advice for a customs officer at the start of the day";
      const advice = await getQuickAdvice(prompt);
      setQuickAdvice(advice);
    };
    fetchAdvice();
  }, [lang]);

  useEffect(() => {
    (window as any).setActiveScreen = setActiveScreen;
  }, []);

  useEffect(() => {
    setChatMessages([
      { role: 'ai', text: lang === 'ar' ? 'السلام عليكم، معكم تدبير الذكي. يسعدني تقديم الدعم المعرفي والمهني لكم في كافة الاستفسارات المتعلقة بالإجراءات الجمركية وأنظمة الموارد البشرية. ما هو استفساركم؟' : 'Peace be upon you, I am the Smart Tadbeer. I am pleased to provide you with cognitive and professional support in all inquiries related to customs procedures and HR systems. What is your inquiry?' }
    ]);
  }, [lang]);

  useEffect(() => {
    if (activeScreen !== 'chat') {
      setChatMode('chat');
      window.speechSynthesis.cancel();
    }
  }, [activeScreen]);

  const handleSendMessage = async (text: string, files?: { name: string, type: string, data: string }[]) => {
    if (!text.trim() && (!files || files.length === 0)) return;
    
    const userMsg: Message = { role: 'user', text, files };
    setChatMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    if (files && files.length > 0) {
      const newFiles = files.map(f => ({
        ...f,
        date: new Date().toLocaleDateString(),
        source: lang === 'ar' ? 'المحادثة الذكية' : 'Smart Chat'
      }));
      setUploadedFiles(prev => [...prev, ...newFiles]);
    }

    const history = chatMessages.map(m => ({
      role: m.role === 'user' ? 'user' as const : 'model' as const,
      parts: [
        { text: m.text },
        ...(m.files || []).map(f => ({
          inlineData: {
            mimeType: f.type,
            data: f.data.split(',')[1] // Remove the data:image/png;base64, part
          }
        }))
      ]
    }));

    const response = await chatWithTadbeer(text, history, fiapResults, files, activeScreen);
    setChatMessages(prev => [...prev, { role: 'ai', text: response }]);
    setIsTyping(false);

    if (chatMode === 'call' || chatMode === 'voice') {
      const utterance = new SpeechSynthesisUtterance(response);
      utterance.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleSidebar = () => setSidebarCollapsed(!sidebarCollapsed);

  const handleLogout = () => {
    setActiveTab('home');
    setActiveScreen('dashboard');
  };

  // Skip splash/login screens as requested
  // if (authState === 'splash') ...
  // if (authState === 'welcome') ...
  // if (authState === 'login') ...

  return (
    <div className={cn("flex h-screen overflow-hidden bg-slate-50 font-sans", lang === 'ar' ? "text-right" : "text-left")} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Sidebar - Desktop */}
      <aside 
        className={cn(
          "hidden md:flex flex-col bg-white border-slate-200 transition-all duration-300 z-30",
          lang === 'ar' ? "border-l" : "border-r",
          sidebarCollapsed ? "w-20" : "w-64"
        )}
      >
        <div className="p-6 flex items-center justify-between">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <ShieldCheck className="text-white" size={20} />
              </div>
              <span className="font-bold text-primary text-lg tracking-tight">{lang === 'ar' ? 'تدبير الذكي' : 'Smart Tadbeer'}</span>
            </div>
          )}
          {sidebarCollapsed && (
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center mx-auto">
              <ShieldCheck className="text-white" size={20} />
            </div>
          )}
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto custom-scrollbar">
          <SidebarItem 
            icon={Home} 
            label={t('home')} 
            active={activeTab === 'home'} 
            onClick={() => { setActiveTab('home'); setActiveScreen('dashboard'); }}
            collapsed={sidebarCollapsed}
          />
          <SidebarItem 
            icon={Briefcase} 
            label={t('services')} 
            active={activeTab === 'services'} 
            onClick={() => { setActiveTab('services'); setActiveScreen('services'); }}
            collapsed={sidebarCollapsed}
          />
          <SidebarItem 
            icon={BarChart3} 
            label={t('stats')} 
            active={activeTab === 'stats'} 
            onClick={() => { setActiveTab('stats'); setActiveScreen('stats'); }}
            collapsed={sidebarCollapsed}
          />
          <SidebarItem 
            icon={Bell} 
            label={t('notifications')} 
            active={activeTab === 'notifications'} 
            onClick={() => { setActiveTab('notifications'); setActiveScreen('notifications'); }}
            collapsed={sidebarCollapsed}
          />
          <SidebarItem 
            icon={Settings} 
            label={t('settings')} 
            active={activeTab === 'settings'} 
            onClick={() => { setActiveTab('settings'); setActiveScreen('settings'); }}
            collapsed={sidebarCollapsed}
          />
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
            className="w-full flex items-center gap-3 px-4 py-3 text-slate-500 hover:bg-slate-50 rounded-xl transition-all"
          >
            <Languages size={20} />
            {!sidebarCollapsed && <span className="font-medium text-sm">{lang === 'ar' ? 'English' : 'العربية'}</span>}
          </button>
          <button 
            onClick={toggleSidebar}
            className="w-full flex items-center justify-center p-2 text-slate-400 hover:text-primary hover:bg-slate-50 rounded-lg transition-all"
          >
            {sidebarCollapsed ? (lang === 'ar' ? <ChevronLeft size={20} /> : <ChevronRight size={20} />) : (lang === 'ar' ? <ChevronRight size={20} /> : <ChevronLeft size={20} />)}
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-danger hover:bg-red-50 rounded-xl mt-2 transition-all">
            <LogOut size={20} />
            {!sidebarCollapsed && <span className="font-medium text-sm">{t('logout')}</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.aside 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-64 bg-white z-50 md:hidden flex flex-col"
          >
            <div className="p-6 flex items-center justify-between border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-blue-700 rounded-lg flex items-center justify-center">
                  <Brain className="text-white" size={20} />
                </div>
                <span className="font-black text-slate-900 text-lg tracking-tighter uppercase">Smart <span className="text-indigo-600">Tadbeer</span></span>
              </div>
              <button onClick={() => setIsMobileMenuOpen(false)} className="text-slate-500">
                <X size={24} />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
              <SidebarItem icon={Home} label={t('home')} active={activeTab === 'home'} onClick={() => { setActiveTab('home'); setActiveScreen('dashboard'); setIsMobileMenuOpen(false); }} collapsed={false} />
              <SidebarItem icon={Briefcase} label={t('services')} active={activeTab === 'services'} onClick={() => { setActiveTab('services'); setActiveScreen('services'); setIsMobileMenuOpen(false); }} collapsed={false} />
              <SidebarItem icon={BarChart3} label={t('stats')} active={activeTab === 'stats'} onClick={() => { setActiveTab('stats'); setActiveScreen('stats'); setIsMobileMenuOpen(false); }} collapsed={false} />
              <SidebarItem icon={Bell} label={t('notifications')} active={activeTab === 'notifications'} onClick={() => { setActiveTab('notifications'); setActiveScreen('notifications'); setIsMobileMenuOpen(false); }} collapsed={false} />
              <SidebarItem icon={Settings} label={t('settings')} active={activeTab === 'settings'} onClick={() => { setActiveTab('settings'); setActiveScreen('settings'); setIsMobileMenuOpen(false); }} collapsed={false} />
              
              <div className="pt-4 border-t border-slate-100 space-y-2">
                <button 
                  onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
                  className="w-full flex items-center gap-3 px-4 py-3 text-slate-500 hover:bg-slate-50 rounded-xl transition-all"
                >
                  <Languages size={20} />
                  <span className="font-medium text-sm">{lang === 'ar' ? 'English' : 'العربية'}</span>
                </button>
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-all"
                >
                  <LogOut size={20} />
                  <span className="font-medium text-sm">{lang === 'ar' ? 'تسجيل الخروج' : 'Logout'}</span>
                </button>
              </div>
            </nav>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <QuickSearch 
          isOpen={isSearchOpen} 
          onClose={() => setIsSearchOpen(false)} 
          onNavigate={setActiveScreen}
          lang={lang}
          t={t}
        />
        {/* TopBar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-20">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg"
            >
              <Menu size={24} />
            </button>
            <div 
              onClick={() => setIsSearchOpen(true)}
              className="hidden sm:flex items-center bg-slate-100 rounded-full px-4 py-2 w-64 lg:w-96 cursor-pointer hover:bg-slate-200 transition-all group"
            >
              <Search size={18} className="text-slate-400 group-hover:text-primary transition-colors" />
              <div className="flex-1 text-slate-400 text-sm mx-2">{t('searchPlaceholder')}</div>
              <div className="hidden lg:flex items-center gap-1">
                <kbd className="bg-white border border-slate-200 px-1.5 py-0.5 rounded text-[10px] text-slate-400 shadow-sm">⌘</kbd>
                <kbd className="bg-white border border-slate-200 px-1.5 py-0.5 rounded text-[10px] text-slate-400 shadow-sm">K</kbd>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden lg:flex flex-col items-end mr-4">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-none mb-1">
                {currentTime.toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
              <p className="text-sm font-black text-primary leading-none">
                {currentTime.toLocaleTimeString(lang === 'ar' ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            <button 
              onClick={() => setActiveScreen('myFiles')}
              className={cn("p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-all", activeScreen === 'myFiles' && "bg-slate-100 text-primary")}
            >
              <Paperclip size={20} />
            </button>
            <button className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-all">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full border-2 border-white"></span>
            </button>
            <div className="h-8 w-[1px] bg-slate-200 mx-1"></div>
            <div className="flex items-center gap-3 pl-2">
              <div className={cn("hidden sm:block", lang === 'ar' ? "text-right" : "text-left")}>
                <p className="text-xs font-black text-slate-900 uppercase tracking-tighter">{t('userName')}</p>
                <p className="text-[10px] text-slate-500 font-medium">{t('userRole')}</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-600 to-blue-700 flex items-center justify-center overflow-hidden border-2 border-white shadow-md">
                <Brain size={24} className="text-white" />
              </div>
            </div>
          </div>
        </header>

        {/* Screen Content */}
        <div className="flex-1 overflow-y-auto p-6 scroll-smooth pb-24 md:pb-6">
          <AnimatePresence mode="wait">
            {activeScreen === 'dashboard' && <Dashboard key="dashboard" advice={quickAdvice} onChat={() => setActiveScreen('chat')} onNavigate={setActiveScreen} lang={lang} t={t} subscriptionPlan={subscriptionPlan} uploadedFiles={uploadedFiles} />}
            {activeScreen === 'services' && <ServicesScreen key="services" lang={lang} t={t} onNavigate={setActiveScreen} />}
            {activeScreen === 'stats' && <StatisticsScreen key="stats" lang={lang} t={t} />}
            {activeScreen === 'notifications' && (
              <NotificationsScreen 
                key="notifications" 
                lang={lang} 
                t={t} 
                notifications={notifications} 
                onMarkAsRead={(id: string) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))}
                onClearAll={() => setNotifications([])}
              />
            )}
            {activeScreen === 'smartTadbeer' && <SmartTadbeer key="smartTadbeer" lang={lang} />}
            {activeScreen === 'fiap' && <FIAPEngine key="fiap" lang={lang} t={t} results={fiapResults} setResults={setFiapResults} onAsk={handleSendMessage} onChat={() => setActiveScreen('chat')} />}
            {activeScreen === 'customs' && <CustomsAssistant key="customs" onAsk={handleSendMessage} onChat={(mode: any) => { setChatMode(mode || 'chat'); setActiveScreen('chat'); }} lang={lang} t={t} />}
            {activeScreen === 'customsProcedures' && <CustomsProceduresAI key="customsProcedures" onAsk={handleSendMessage} onChat={(mode: any) => { setChatMode(mode || 'chat'); setActiveScreen('chat'); }} lang={lang} t={t} />}
            {activeScreen === 'hr' && <HRConsultant key="hr" onAsk={handleSendMessage} onChat={(mode: any) => { setChatMode(mode || 'chat'); setActiveScreen('chat'); }} lang={lang} t={t} />}
            {activeScreen === 'leaves' && <LeaveSystem key="leaves" lang={lang} t={t} />}
            {activeScreen === 'library' && <KnowledgeBase key="library" onAsk={handleSendMessage} onChat={(mode: any) => { setChatMode(mode || 'chat'); setActiveScreen('chat'); }} lang={lang} t={t} />}
            {activeScreen === 'strategic' && <StrategicIntelligence key="strategic" lang={lang} t={t} onAsk={handleSendMessage} onChat={(mode: any) => { setChatMode(mode || 'chat'); setActiveScreen('chat'); }} />}
            {activeScreen === 'customsExpertChallenge' && <CustomsExpertChallenge key="challenge" lang={lang} t={t} />}
            {activeScreen === 'reports' && <InstantReports key="reports" lang={lang} t={t} />}
            {activeScreen === 'myFiles' && <MyFiles key="myFiles" files={uploadedFiles} lang={lang} t={t} onAsk={handleSendMessage} onChat={() => setActiveScreen('chat')} />}
            {activeScreen === 'dutyAudit' && <DutyAuditTool key="dutyAudit" lang={lang} t={t} onAsk={handleSendMessage} onChat={(mode: any) => { setChatMode(mode || 'chat'); setActiveScreen('chat'); }} />}
            {activeScreen === 'costAuditor' && <CostStructureAuditor key="costAuditor" lang={lang} t={t} onAsk={handleSendMessage} onChat={(mode: any) => { setChatMode(mode || 'chat'); setActiveScreen('chat'); }} />}
            {activeScreen === 'pricing' && <Pricing key="pricing" lang={lang} t={t} currentPlan={subscriptionPlan} onSubscribe={(plan: any) => { setSubscriptionPlan(plan); setActiveScreen('dashboard'); }} />}
            {activeScreen === 'chat' && <ChatInterface key="chat" messages={chatMessages} isTyping={isTyping} onSend={handleSendMessage} lang={lang} setLang={setLang} t={t} mode={chatMode} setMode={setChatMode} />}
            {activeScreen === 'settings' && <SettingsScreen key="settings" lang={lang} setLang={setLang} onLogout={handleLogout} />}
          </AnimatePresence>
        </div>

        {/* Bottom Navigation - Mobile */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex items-center justify-around p-3 z-40 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
          <button 
            onClick={() => { setActiveTab('home'); setActiveScreen('dashboard'); }}
            className={cn("flex flex-col items-center gap-1 transition-all", activeTab === 'home' ? "text-primary" : "text-slate-400")}
          >
            <Home size={20} />
            <span className="text-[10px] font-bold">{t('home')}</span>
          </button>
          <button 
            onClick={() => { setActiveTab('services'); setActiveScreen('services'); }}
            className={cn("flex flex-col items-center gap-1 transition-all", activeTab === 'services' ? "text-primary" : "text-slate-400")}
          >
            <Briefcase size={20} />
            <span className="text-[10px] font-bold">{t('services')}</span>
          </button>
          <button 
            onClick={() => { setActiveTab('stats'); setActiveScreen('stats'); }}
            className={cn("flex flex-col items-center gap-1 transition-all", activeTab === 'stats' ? "text-primary" : "text-slate-400")}
          >
            <BarChart3 size={20} />
            <span className="text-[10px] font-bold">{t('stats')}</span>
          </button>
          <button 
            onClick={() => { setActiveTab('notifications'); setActiveScreen('notifications'); }}
            className={cn("flex flex-col items-center gap-1 transition-all", activeTab === 'notifications' ? "text-primary" : "text-slate-400")}
          >
            <Bell size={20} />
            <span className="text-[10px] font-bold">{t('notifications')}</span>
          </button>
          <button 
            onClick={() => { setActiveTab('settings'); setActiveScreen('settings'); }}
            className={cn("flex flex-col items-center gap-1 transition-all", activeTab === 'settings' ? "text-primary" : "text-slate-400")}
          >
            <Settings size={20} />
            <span className="text-[10px] font-bold">{t('settings')}</span>
          </button>
        </div>
      </main>
    </div>
  );
}

// --- Dashboard Screen ---
function Dashboard({ advice, onChat, onNavigate, lang, t, subscriptionPlan, uploadedFiles }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-7xl mx-auto space-y-8"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            {getGreeting(lang)}، {lang === 'ar' ? 'سلطان' : 'Sultan'}
          </h1>
          <p className="text-slate-500 font-medium">{t('summary')}</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-slate-50 transition-all flex items-center gap-2">
            <FileText size={18} />
            {t('activityLog')}
          </button>
          <button 
            onClick={onChat}
            className="bg-primary text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-primary/90 transition-all flex items-center gap-2 shadow-lg shadow-primary/20"
          >
            <Sparkles size={18} />
            {t('askExpert')}
          </button>
        </div>
      </div>

      {/* Subscription Status Card */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
            <ShieldCheck size={32} />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">{t('currentPlan')}</p>
            <h3 className="text-xl font-bold text-slate-800">{t(subscriptionPlan)}</h3>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] text-slate-400 font-bold uppercase">{lang === 'ar' ? 'تاريخ التجديد القادم' : 'Next Renewal Date'}</p>
            <p className="text-sm font-bold text-slate-700">15 April 2026</p>
          </div>
          <button 
            onClick={() => onNavigate('pricing')}
            className="px-6 py-3 bg-primary text-white rounded-xl text-sm font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
          >
            {t('upgrade')}
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title={lang === 'ar' ? 'إجمالي العمليات' : 'Total Operations'} value="1,284" icon={Activity} trend={12} color="bg-indigo-600" lang={lang} />
        <StatCard title={lang === 'ar' ? 'أداء الموظفين' : 'Employee Performance'} value="94%" icon={Users} trend={5} color="bg-blue-600" lang={lang} />
        <StatCard title={lang === 'ar' ? 'نتائج التدقيق' : 'Audit Results'} value="98.2%" icon={FileCheck} trend={2} color="bg-emerald-600" lang={lang} />
        <StatCard title={lang === 'ar' ? 'التنبيهات الذكية' : 'Smart Alerts'} value="3" icon={AlertTriangle} color="bg-rose-600" lang={lang} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Access */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
              <h3 className="font-bold text-slate-800">{lang === 'ar' ? 'الوصول السريع للخدمات' : 'Quick Access Services'}</h3>
              <button className="text-primary text-xs font-bold hover:underline">{lang === 'ar' ? 'عرض الكل' : 'View All'}</button>
            </div>
            <div className="p-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                { label: t('leaves'), icon: Calendar, color: 'text-blue-600 bg-blue-50', screen: 'leaves' },
                { label: t('fiap'), icon: Brain, color: 'text-purple-600 bg-purple-50', screen: 'fiap' },
                { label: t('library'), icon: Library, color: 'text-amber-600 bg-amber-50', screen: 'library' },
                { label: t('myFiles'), icon: Paperclip, color: 'text-indigo-600 bg-indigo-50', screen: 'myFiles' },
                { label: t('hr'), icon: Briefcase, color: 'text-emerald-600 bg-emerald-50', screen: 'hr' },
                { label: t('dutyAudit'), icon: Calculator, color: 'text-indigo-600 bg-indigo-50', screen: 'dutyAudit' },
                { label: t('costAuditor'), icon: Coins, color: 'text-cyan-600 bg-cyan-50', screen: 'costAuditor' },
                { label: t('chat'), icon: MessageSquare, color: 'text-slate-600 bg-slate-50', screen: 'chat' },
                { label: t('customsProcedures'), icon: Gavel, color: 'text-orange-600 bg-orange-50', screen: 'customsProcedures' },
                { label: t('customs'), icon: Scale, color: 'text-rose-600 bg-rose-50', screen: 'customs' },
              ].map((item, i) => (
                <button 
                  key={i} 
                  onClick={() => onNavigate(item.screen)}
                  className="flex flex-col items-center gap-3 p-4 rounded-2xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100 group"
                >
                  <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform", item.color)}>
                    <item.icon size={24} />
                  </div>
                  <span className="text-xs font-bold text-slate-700">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-primary/5 border border-primary/10 rounded-2xl p-6 flex items-center justify-between gap-6">
            <div className="space-y-2">
              <h3 className="font-bold text-primary">{lang === 'ar' ? 'نصيحة تدبير الذكي' : 'Smart Tadbeer Advice'}</h3>
              <p className="text-sm text-slate-600 leading-relaxed italic">
                {advice || (lang === 'ar' ? "جاري تحميل النصيحة الذكية..." : "Loading smart advice...")}
              </p>
              <button 
                onClick={onChat}
                className="mt-2 text-primary font-bold text-sm flex items-center gap-1 hover:gap-2 transition-all"
              >
                {lang === 'ar' ? 'ابدأ المحادثة الآن' : 'Start Chat Now'} <ArrowUpRight size={16} />
              </button>
            </div>
            <div className="hidden sm:flex w-24 h-24 bg-white rounded-full items-center justify-center shadow-inner shrink-0">
              <Sparkles size={40} className="text-primary animate-pulse" />
            </div>
          </div>
        </div>

        {/* Notifications / Alerts */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
              <h3 className="font-bold text-slate-800">{lang === 'ar' ? 'التنبيهات الذكية' : 'Smart Alerts'}</h3>
              <Bell size={18} className="text-slate-400" />
            </div>
            <div className="p-4 space-y-4">
              {MOCK_NOTIFICATIONS.map((notif) => (
                <div key={notif.id} className="flex gap-3 p-3 rounded-xl hover:bg-slate-50 transition-all cursor-pointer border border-transparent hover:border-slate-100">
                  <div className={cn(
                    "w-2 h-2 rounded-full mt-1.5 shrink-0",
                    notif.type === 'info' ? "bg-primary" : 
                    notif.type === 'warning' ? "bg-warning" : 
                    notif.type === 'error' ? "bg-danger" : "bg-success"
                  )}></div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-800">{lang === 'ar' ? notif.title : 'Admin Alert'}</p>
                    <p className="text-[11px] text-slate-500 leading-relaxed">{lang === 'ar' ? notif.message : 'Customs procedures updated.'}</p>
                    <p className="text-[9px] text-slate-400">{lang === 'ar' ? notif.time : '2 hours ago'}</p>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full p-4 text-center text-xs font-bold text-slate-500 border-t border-slate-50 hover:bg-slate-50 transition-all">
              {lang === 'ar' ? 'عرض جميع التنبيهات' : 'View All Alerts'}
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-4">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Paperclip size={18} className="text-primary" />
              {lang === 'ar' ? 'الملفات المرفوعة' : 'Uploaded Files'}
            </h3>
            <div className="space-y-3">
              {uploadedFiles.length === 0 ? (
                <p className="text-[10px] text-slate-400 text-center py-4">{lang === 'ar' ? 'لا توجد ملفات مرفوعة حالياً.' : 'No uploaded files.'}</p>
              ) : (
                uploadedFiles.slice(0, 3).map((file, i) => (
                  <div key={i} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg transition-all cursor-pointer" onClick={() => onNavigate('myFiles')}>
                    <div className="flex items-center gap-2 overflow-hidden">
                      <FileText size={14} className="text-slate-400 shrink-0" />
                      <span className="text-[10px] text-slate-600 truncate">{file.name}</span>
                    </div>
                    <span className="text-[8px] text-slate-400 shrink-0">{file.date}</span>
                  </div>
                ))
              )}
              <button 
                onClick={() => onNavigate('myFiles')}
                className="w-full py-2 text-[10px] font-bold text-primary hover:bg-primary/5 rounded-lg transition-all border border-dashed border-primary/20"
              >
                {lang === 'ar' ? 'عرض كافة الملفات' : 'View All Files'}
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-4">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Clock size={18} className="text-primary" />
              {lang === 'ar' ? 'سجل الدوام اليومي' : 'Daily Attendance'}
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">{lang === 'ar' ? 'وقت الحضور:' : 'Check-in:'}</span>
                <span className="font-bold text-slate-800">07:30 AM</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">{lang === 'ar' ? 'وقت الانصراف المتوقع:' : 'Expected Check-out:'}</span>
                <span className="font-bold text-slate-800">03:30 PM</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-success h-full w-3/4 rounded-full"></div>
              </div>
              <p className="text-[10px] text-slate-400 text-center">{lang === 'ar' ? 'لقد أكملت 75% من ساعات العمل المقررة اليوم.' : 'You completed 75% of today\'s hours.'}</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// --- FIAP Engine Screen ---
function FIAPEngine({ lang, t, results, setResults, onAsk, onChat }: any) {
  const [isAuditing, setIsAuditing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedResults, setEditedResults] = useState<any>(null);
  const [filterType, setFilterType] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'type' | 'severity'>('severity');
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string, typeId: string | null, data?: string, type?: string }[]>([]);
  const [auditHistory, setAuditHistory] = useState<any[]>([]);
  const [auditMode, setAuditMode] = useState<'docs' | 'text'>('docs');
  const [textInput, setTextInput] = useState('');
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const selectedTypeId = React.useRef<string | null>(null);

  const uploadedDocs = uploadedFiles.map(f => f.typeId).filter(Boolean) as string[];
  const fileNames = uploadedFiles.map(f => f.name);

  const docTypes = [
    { id: 'declaration', label: lang === 'ar' ? 'البيان الجمركي' : 'Customs Declaration', icon: FileText },
    { id: 'invoice', label: lang === 'ar' ? 'الفاتورة' : 'Invoice', icon: FileText },
    { id: 'bol', label: lang === 'ar' ? 'بوليصة الشحن' : 'Bill of Lading', icon: FileText },
    { id: 'manifest', label: lang === 'ar' ? 'المنافيست الجمركي' : 'Customs Manifest', icon: FileText },
    { id: 'exit', label: lang === 'ar' ? 'شهادة الخروج' : 'Exit Certificate', icon: FileText },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFiles(files, selectedTypeId.current);
      selectedTypeId.current = null;
    }
  };

  const handleFiles = (filesList: FileList, typeId?: string | null) => {
    for (let i = 0; i < filesList.length; i++) {
      const file = filesList[i];
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        setUploadedFiles(prev => {
          let assignedTypeId: string | null = null;
          if (typeId && i === 0 && !prev.some(f => f.typeId === typeId)) {
            assignedTypeId = typeId;
          } else {
            const availableType = docTypes.find(t => !prev.some(f => f.typeId === t.id));
            if (availableType) assignedTypeId = availableType.id;
          }
          return [...prev, { name: file.name, typeId: assignedTypeId, data: base64, type: file.type }];
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const filesList = e.dataTransfer.files;
    if (filesList && filesList.length > 0) {
      handleFiles(filesList);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleAudit = async () => {
    if (auditMode === 'docs' && uploadedDocs.length === 0) return;
    if (auditMode === 'text' && !textInput.trim() && uploadedDocs.length === 0) return;
    
    setIsAuditing(true);
    try {
      const filesToAudit = uploadedFiles.filter(f => f.data).map(f => ({
        name: f.name,
        type: f.type || 'application/pdf',
        data: f.data!
      }));

      const auditResult = await review_fiap_audit(textInput, filesToAudit, lang);
      
      const newResult = {
        ...auditResult,
        date: new Date().toLocaleString(lang === 'ar' ? 'ar-SA' : 'en-US'),
        docs: auditMode === 'docs' ? [...fileNames] : ['Text Audit']
      };

      setResults(newResult);
      setAuditHistory(prev => [newResult, ...prev]);
    } catch (error) {
      console.error("Audit failed:", error);
      // Fallback to mock if AI fails or just show error
      const mockResult = {
        compliance: 'suspicion',
        score: 65,
        findings: [
          { type: 'financial', severity: 'high', message: lang === 'ar' ? 'حدث خطأ في الاتصال بالذكاء الاصطناعي. هذه نتائج تجريبية.' : 'AI connection error. These are mock results.' },
          { type: 'financial', severity: 'medium', message: lang === 'ar' ? 'اشتباه في خفض القيمة (Under-invoicing) بنسبة 20%' : 'Under-invoicing suspicion (20%)' },
          { type: 'path', severity: 'low', message: lang === 'ar' ? 'المسار الجمركي المقترح: المسار الأحمر' : 'Suggested Path: Red Path' }
        ],
        summary: {
          financial: lang === 'ar' ? 'مخاطر عالية' : 'High Risk',
          procedural: lang === 'ar' ? 'تتطلب مراجعة' : 'Requires Review',
          path: lang === 'ar' ? 'المسار الأحمر' : 'Red Path'
        },
        extractedData: {
          value: '45,000 AED',
          currency: 'AED',
          importer: 'Global Trade LLC',
          exporter: 'Tech Solutions Inc',
          broker: 'Fast Customs Services',
          origin: 'China',
          port: 'Jebel Ali'
        },
        date: new Date().toLocaleString(lang === 'ar' ? 'ar-SA' : 'en-US'),
        docs: auditMode === 'docs' ? [...fileNames] : ['Text Audit']
      };
      setResults(mockResult);
    } finally {
      setIsAuditing(false);
    }
  };

  const clearUploads = () => {
    setUploadedFiles([]);
    setResults(null);
    setIsEditing(false);
    setEditedResults(null);
    setFilterType('all');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleStartEdit = () => {
    setEditedResults(JSON.parse(JSON.stringify(results)));
    setIsEditing(true);
  };

  const handleReanalyze = async () => {
    if (!editedResults) return;
    setIsAuditing(true);
    setIsEditing(false);
    try {
      const data = await reanalyze_fiap_audit(editedResults, lang);
      onAsk(data.analysis);
      onChat();
      
      // Update results with edited values AND new findings/analysis from AI
      setResults({
        ...editedResults,
        findings: data.findings,
        summary: data.summary,
        analysis: data.analysis
      });
    } catch (error) {
      console.error("Re-analysis failed:", error);
    } finally {
      setIsAuditing(false);
    }
  };

  const getSeverityScore = (severity: string) => {
    switch (severity) {
      case 'high': return 3;
      case 'medium': return 2;
      case 'low': return 1;
      default: return 0;
    }
  };

  const filteredFindings = results?.findings
    ? results.findings
        .filter((f: any) => filterType === 'all' || f.type === filterType)
        .sort((a: any, b: any) => {
          if (sortBy === 'severity') {
            return getSeverityScore(b.severity) - getSeverityScore(a.severity);
          }
          return a.type.localeCompare(b.type);
        })
    : [];

  const getFindingIcon = (type: string) => {
    switch (type) {
      case 'financial': return <Coins size={14} />;
      case 'restriction': return <ShieldAlert size={14} />;
      case 'path': return <Radar size={14} />;
      default: return <Info size={14} />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return "text-danger bg-danger/10 border-danger/20";
      case 'medium': return "text-warning bg-warning/10 border-warning/20";
      case 'low': return "text-success bg-success/10 border-success/20";
      default: return "text-slate-400 bg-slate-100 border-slate-200";
    }
  };

  const exportResults = (format: 'json' | 'csv' = 'json', exportData?: any) => {
    const dataToExport = exportData || results;
    if (!dataToExport) return;
    
    let data = '';
    let mimeType = '';
    let extension = '';

    if (format === 'json') {
      data = JSON.stringify(dataToExport, null, 2);
      mimeType = 'application/json';
      extension = 'json';
    } else {
      // Comprehensive CSV conversion
      const sections = [
        ['FIAP Audit Report'],
        ['Date', dataToExport.date],
        ['Compliance Status', dataToExport.compliance],
        ['Risk Score', `${dataToExport.score}%`],
        [''],
        ['Extracted Data'],
        ['Field', 'Value'],
        ...Object.entries(dataToExport.extractedData || {}).map(([k, v]) => [k, v]),
        [''],
        ['Findings'],
        ['Type', 'Severity', 'Message'],
        ...dataToExport.findings.map((f: any) => [f.type, f.severity, f.message]),
        [''],
        ['Summary'],
        ...Object.entries(dataToExport.summary || {}).map(([k, v]) => [k, v])
      ];
      
      data = sections.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
      mimeType = 'text/csv';
      extension = 'csv';
    }

    const blob = new Blob([data], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fiap-audit-${new Date().getTime()}.${extension}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportHistory = () => {
    if (auditHistory.length === 0) return;
    const data = JSON.stringify(auditHistory, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fiap-audit-history-${new Date().getTime()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-8 pb-12">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-8 items-center">
        <div className="w-24 h-24 bg-primary/10 text-primary rounded-2xl flex items-center justify-center shrink-0">
          <Brain size={48} />
        </div>
        <div className="space-y-2 text-center md:text-right flex-1">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-slate-800">{lang === 'ar' ? 'محرك التدقيق الاستخباري الشامل (FIAP)' : 'Comprehensive Intelligence Audit Engine (FIAP)'}</h2>
            {results && (
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => {
                    const findingsText = results.findings.map((f: any) => `- [${f.type}] ${f.message}`).join('\n');
                    const prompt = lang === 'ar' 
                      ? `بناءً على نتائج التدقيق الجمركي التالية، هل يمكنك تقديم شرح مفصل وتحليل للمخاطر؟\n\nالنتائج:\n${findingsText}`
                      : `Based on the following customs audit results, can you provide a detailed explanation and risk analysis?\n\nFindings:\n${findingsText}`;
                    onAsk(prompt);
                    onChat();
                  }}
                  className="p-2 bg-primary/10 text-primary hover:bg-primary hover:text-white rounded-xl transition-all flex items-center gap-2 text-xs font-bold shadow-sm"
                >
                  <Sparkles size={16} />
                  {lang === 'ar' ? 'شرح النتائج' : 'Explain Results'}
                </button>
                <button 
                  onClick={() => exportResults('json')}
                  className="p-2 bg-slate-100 text-slate-600 hover:bg-primary hover:text-white rounded-xl transition-all flex items-center gap-2 text-xs font-bold"
                >
                  <Download size={16} />
                  JSON
                </button>
                <button 
                  onClick={() => exportResults('csv')}
                  className="p-2 bg-slate-100 text-slate-600 hover:bg-primary hover:text-white rounded-xl transition-all flex items-center gap-2 text-xs font-bold"
                >
                  <Download size={16} />
                  CSV
                </button>
              </div>
            )}
          </div>
          <p className="text-slate-500 leading-relaxed">
            {lang === 'ar' ? 'نظام ذكاء اصطناعي متقدم لتحليل المستندات الجمركية وكشف التلاعب والتهرب الضريبي.' : 'Advanced AI system for analyzing customs documents and detecting manipulation and tax evasion.'}
          </p>
        </div>
      </div>

      <div className="flex gap-4 p-1 bg-slate-100 rounded-2xl w-fit mx-auto">
        <button 
          onClick={() => setAuditMode('docs')}
          className={cn(
            "px-6 py-2 rounded-xl text-xs font-bold transition-all",
            auditMode === 'docs' ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-700"
          )}
        >
          {lang === 'ar' ? 'تدقيق المستندات' : 'Document Audit'}
        </button>
        <button 
          onClick={() => setAuditMode('text')}
          className={cn(
            "px-6 py-2 rounded-xl text-xs font-bold transition-all",
            auditMode === 'text' ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-700"
          )}
        >
          {lang === 'ar' ? 'تدقيق نصي' : 'Text Audit'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upload Section */}
        <div 
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <FileUp size={20} className="text-primary" />
              {auditMode === 'docs' ? t('uploadDocs') : (lang === 'ar' ? 'التدقيق النصي المتقدم' : 'Advanced Text Audit')}
            </h3>
            {uploadedDocs.length > 0 && (
              <button 
                onClick={clearUploads}
                className="text-[10px] font-bold text-danger hover:underline"
              >
                {lang === 'ar' ? 'مسح الكل' : 'Clear All'}
              </button>
            )}
          </div>

          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            multiple 
            className="hidden" 
            accept=".pdf,.jpg,.png,.doc,.docx"
          />

          {auditMode === 'docs' ? (
            <div className="grid grid-cols-2 gap-4">
              {docTypes.map((doc) => {
                const isUploaded = uploadedDocs.includes(doc.id);
                return (
                  <div 
                    key={doc.id} 
                    onClick={() => {
                      selectedTypeId.current = doc.id;
                      fileInputRef.current?.click();
                    }}
                    className={cn(
                      "border-2 border-dashed rounded-2xl p-4 flex flex-col items-center gap-2 transition-all cursor-pointer group relative overflow-hidden",
                      isUploaded 
                        ? "border-success bg-success/5 shadow-sm shadow-success/10" 
                        : "border-slate-200 hover:border-primary/50 hover:bg-slate-50"
                    )}
                  >
                    {isUploaded && (
                      <motion.div 
                        initial={{ scale: 0 }} 
                        animate={{ scale: 1 }} 
                        className="absolute top-2 right-2 text-success"
                      >
                        <CheckCircle size={16} />
                      </motion.div>
                    )}
                    <doc.icon size={24} className={cn(
                      "transition-colors",
                      isUploaded ? "text-success" : "text-slate-300 group-hover:text-primary"
                    )} />
                    <span className={cn(
                      "text-[10px] font-bold text-center",
                      isUploaded ? "text-success" : "text-slate-500"
                    )}>{doc.label}</span>
                    {isUploaded && (
                      <motion.span 
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-[8px] text-success/70 font-medium"
                      >
                        {lang === 'ar' ? 'تم الرفع بنجاح' : 'Uploaded successfully'}
                      </motion.span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative">
                <textarea 
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all min-h-[200px]"
                  placeholder={lang === 'ar' ? 'أدخل النص الجمركي للتدقيق هنا...' : 'Enter customs text for audit here...'}
                />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-4 right-4 p-2 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-primary hover:border-primary/30 transition-all shadow-sm"
                  title={lang === 'ar' ? 'رفع مستند مرتبط' : 'Upload related document'}
                >
                  <FileUp size={18} />
                </button>
              </div>
            </div>
          )}

          {auditMode === 'docs' && (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="bg-slate-50 border border-slate-100 rounded-2xl p-6 flex flex-col items-center justify-center gap-3 cursor-pointer hover:bg-slate-100 transition-all border-dashed"
            >
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm">
                <FileUp size={20} className="text-primary" />
              </div>
              <div className="text-center">
                <p className="text-xs font-bold text-slate-700">{lang === 'ar' ? 'رفع ملفات متعددة دفعة واحدة' : 'Upload multiple files at once'}</p>
                <p className="text-[10px] text-slate-400 mt-1">{lang === 'ar' ? 'اسحب الملفات هنا أو انقر للاختيار' : 'Drag files here or click to select'}</p>
              </div>
            </div>
          )}

          {fileNames.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{lang === 'ar' ? 'الملفات المختارة' : 'Selected Files'}</p>
                <button 
                  onClick={clearUploads}
                  className="text-[10px] font-bold text-danger hover:underline"
                >
                  {lang === 'ar' ? 'مسح الكل' : 'Clear All'}
                </button>
              </div>
              <div className="space-y-1">
                {uploadedFiles.map((file, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-slate-50 p-2 rounded-lg border border-slate-100">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <FileText size={14} className="text-primary shrink-0" />
                      <div className="flex flex-col">
                        <span className="text-[10px] text-slate-600 truncate max-w-[150px]">{file.name}</span>
                        {file.typeId && (
                          <span className="text-[8px] text-primary/60 font-medium">
                            {docTypes.find(t => t.id === file.typeId)?.label}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle size={12} className="text-success shrink-0" />
                      <button onClick={() => removeFile(idx)} className="text-slate-300 hover:text-danger transition-colors">
                        <X size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button 
            onClick={handleAudit}
            disabled={isAuditing || (auditMode === 'docs' && uploadedDocs.length === 0) || (auditMode === 'text' && !textInput.trim() && uploadedDocs.length === 0)}
            className={cn(
              "w-full py-4 rounded-2xl font-bold shadow-lg transition-all flex items-center justify-center gap-2",
              (uploadedDocs.length > 0 || textInput.trim())
                ? "bg-primary text-white shadow-primary/20 hover:bg-primary/90" 
                : "bg-slate-100 text-slate-400 cursor-not-allowed"
            )}
          >
            {isAuditing ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                <Activity size={20} />
                {t('startAudit')}
              </>
            )}
          </button>
        </div>

        {/* Results Section */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <ShieldAlert size={20} className="text-primary" />
            {t('auditResults')}
          </h3>
          
          {results && !isEditing && (
            <div className="flex justify-end -mt-12 mb-4">
              <button 
                onClick={handleStartEdit}
                className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-600 hover:bg-primary hover:text-white rounded-xl transition-all text-[10px] font-bold"
              >
                <Settings size={14} />
                {lang === 'ar' ? 'تعديل النتائج' : 'Edit Results'}
              </button>
            </div>
          )}
          
          {!results && !isAuditing && (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400 space-y-2">
              <FileSearch size={48} className="opacity-20" />
              <p className="text-sm">{lang === 'ar' ? 'بانتظار رفع المستندات وبدء التدقيق' : 'Waiting for documents to start audit'}</p>
            </div>
          )}

          {isAuditing && (
            <div className="h-64 flex flex-col items-center justify-center space-y-4">
              <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
              <p className="text-sm text-primary font-bold animate-pulse">{lang === 'ar' ? 'جاري تحليل البيانات وتدقيق المسارات...' : 'Analyzing data and auditing paths...'}</p>
            </div>
          )}

          {results && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              {isEditing ? (
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">{lang === 'ar' ? 'حالة الامتثال' : 'Compliance Status'}</label>
                      <select 
                        value={editedResults.compliance}
                        onChange={(e) => setEditedResults({...editedResults, compliance: e.target.value})}
                        className="w-full bg-white border border-slate-200 rounded-xl text-xs font-bold p-2 outline-none focus:ring-2 focus:ring-primary/20"
                      >
                        <option value="compliance">{lang === 'ar' ? 'مطابق' : 'Compliance'}</option>
                        <option value="suspicion">{lang === 'ar' ? 'اشتباه' : 'Suspicion'}</option>
                        <option value="violation">{lang === 'ar' ? 'مخالفة' : 'Violation'}</option>
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">{lang === 'ar' ? 'درجة المخاطرة' : 'Risk Score'}</label>
                      <input 
                        type="number"
                        min="0"
                        max="100"
                        value={editedResults.score}
                        onChange={(e) => setEditedResults({...editedResults, score: parseInt(e.target.value) || 0})}
                        className="w-full bg-white border border-slate-200 rounded-xl text-xs font-bold p-2 outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className={cn(
                  "p-4 rounded-2xl flex items-center justify-between",
                  results.compliance === 'compliance' ? "bg-success/10 text-success" :
                  results.compliance === 'suspicion' ? "bg-warning/10 text-warning" : "bg-danger/10 text-danger"
                )}>
                  <div className="flex items-center gap-3">
                    {results.compliance === 'compliance' ? <CheckCircle size={24} /> : 
                     results.compliance === 'suspicion' ? <AlertTriangle size={24} /> : <ShieldAlert size={24} />}
                    <span className="font-bold">{t(results.compliance)}</span>
                  </div>
                  <span className="text-2xl font-bold">{results.score}%</span>
                </div>
              )}

              {/* Shipment Path and Compliance Interface */}
              <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl border border-slate-800 space-y-6 overflow-hidden relative group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-3xl -mr-16 -mt-16 group-hover:bg-primary/20 transition-all"></div>
                
                <div className="flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center border border-primary/30">
                      <Radar size={20} className="text-primary animate-pulse" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold tracking-tight">{lang === 'ar' ? 'مسار الشحنة والامتثال' : 'Shipment Path & Compliance'}</h4>
                      <p className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">Protocol: FIAP-X24</p>
                    </div>
                  </div>
                  <div className={cn(
                    "px-4 py-1.5 rounded-full text-[10px] font-bold border uppercase tracking-widest",
                    results.compliance === 'compliance' ? "bg-success/20 text-success border-success/30" : "bg-danger/20 text-danger border-danger/30"
                  )}>
                    {results.compliance === 'compliance' ? (lang === 'ar' ? 'آمن' : 'SAFE') : (lang === 'ar' ? 'عالي المخاطر' : 'HIGH RISK')}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 relative z-10">
                  <div className="space-y-1">
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">{lang === 'ar' ? 'المنشأ' : 'Origin'}</p>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(var(--primary-rgb),0.5)]"></div>
                      <span className="text-xs font-bold font-mono">{results.extractedData?.origin}</span>
                    </div>
                  </div>
                  <div className="space-y-1 text-center">
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">{lang === 'ar' ? 'المنفذ' : 'Port'}</p>
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-warning shadow-[0_0_8px_rgba(var(--warning-rgb),0.5)]"></div>
                      <span className="text-xs font-bold font-mono">{results.extractedData?.port}</span>
                    </div>
                  </div>
                  <div className="space-y-1 text-right">
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">{lang === 'ar' ? 'الوجهة' : 'Destination'}</p>
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-2 h-2 rounded-full bg-success shadow-[0_0_8px_rgba(var(--success-rgb),0.5)]"></div>
                      <span className="text-xs font-bold font-mono">UAE</span>
                    </div>
                  </div>
                </div>

                {/* Visual Path Line */}
                <div className="relative h-1 bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 2, ease: "easeInOut" }}
                    className="absolute inset-0 bg-gradient-to-r from-primary via-warning to-success"
                  />
                </div>
              </div>

              {/* Extracted Data Grid - Attractive Bento Style */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                      <Coins size={20} />
                    </div>
                    <div>
                      <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        {lang === 'ar' ? 'البيانات المالية' : 'Financial Data'}
                      </h5>
                      <p className="text-xs font-bold text-slate-800">{results.extractedData?.value} {results.extractedData?.currency}</p>
                    </div>
                  </div>
                  <div className="space-y-2 pt-2 border-t border-slate-50">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-slate-500">{lang === 'ar' ? 'العملة' : 'Currency'}</span>
                      <span className="text-[10px] font-bold text-slate-700">{results.extractedData?.currency}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                      <Users size={20} />
                    </div>
                    <div>
                      <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        {lang === 'ar' ? 'الأطراف المعنية' : 'Involved Parties'}
                      </h5>
                      <p className="text-xs font-bold text-slate-800 truncate max-w-[120px]">{results.extractedData?.importer}</p>
                    </div>
                  </div>
                  <div className="space-y-2 pt-2 border-t border-slate-50">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-slate-500">{lang === 'ar' ? 'المخلص' : 'Broker'}</span>
                      <span className="text-[10px] font-bold text-slate-700 truncate max-w-[100px]">{results.extractedData?.broker}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
                      <Globe size={20} />
                    </div>
                    <div>
                      <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        {lang === 'ar' ? 'المنشأ والمنفذ' : 'Origin & Port'}
                      </h5>
                      <p className="text-xs font-bold text-slate-800">{results.extractedData?.origin}</p>
                    </div>
                  </div>
                  <div className="space-y-2 pt-2 border-t border-slate-50">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-slate-500">{lang === 'ar' ? 'المنفذ' : 'Port'}</span>
                      <span className="text-[10px] font-bold text-slate-700">{results.extractedData?.port}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Concise Summary Section */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    {lang === 'ar' ? 'ملخص التحليل السريع' : 'Quick Analysis Summary'}
                  </h4>
                  {!isEditing && (
                    <button 
                      onClick={() => {
                        const findingsText = results.findings.map((f: any) => `- [${f.type}] ${f.message}`).join('\n');
                        const prompt = lang === 'ar' 
                          ? `بناءً على نتائج التدقيق الجمركي التالية، هل يمكنك تقديم شرح مفصل وتحليل للمخاطر؟\n\nالنتائج:\n${findingsText}`
                          : `Based on the following customs audit results, can you provide a detailed explanation and risk analysis?\n\nFindings:\n${findingsText}`;
                        onAsk(prompt);
                        onChat();
                      }}
                      className="flex items-center gap-1.5 px-2.5 py-1 bg-primary text-white text-[9px] font-bold rounded-lg hover:bg-primary/90 transition-all shadow-sm shadow-primary/20"
                    >
                      <Sparkles size={10} />
                      {lang === 'ar' ? 'شرح النتائج بالتفصيل' : 'Explain Results in Detail'}
                    </button>
                  )}
                </div>
                {isEditing ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="bg-white p-3 rounded-xl border border-slate-100 space-y-1.5">
                      <label className="text-[9px] text-slate-400 uppercase font-bold">{lang === 'ar' ? 'التقييم المالي' : 'Financial'}</label>
                      <textarea 
                        value={editedResults.summary?.financial}
                        onChange={(e) => setEditedResults({
                          ...editedResults, 
                          summary: { ...editedResults.summary, financial: e.target.value }
                        })}
                        rows={2}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold p-1.5 outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                      />
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-slate-100 space-y-1.5">
                      <label className="text-[9px] text-slate-400 uppercase font-bold">{lang === 'ar' ? 'الإجراءات' : 'Procedural'}</label>
                      <textarea 
                        value={editedResults.summary?.procedural}
                        onChange={(e) => setEditedResults({
                          ...editedResults, 
                          summary: { ...editedResults.summary, procedural: e.target.value }
                        })}
                        rows={2}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold p-1.5 outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                      />
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-slate-100 space-y-1.5">
                      <label className="text-[9px] text-slate-400 uppercase font-bold">{lang === 'ar' ? 'المسار' : 'Path'}</label>
                      <select 
                        value={editedResults.summary?.path}
                        onChange={(e) => setEditedResults({
                          ...editedResults, 
                          summary: { ...editedResults.summary, path: e.target.value }
                        })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold p-1.5 outline-none focus:ring-2 focus:ring-primary/20"
                      >
                        <option value="Green">{lang === 'ar' ? 'أخضر' : 'Green'}</option>
                        <option value="Yellow">{lang === 'ar' ? 'أصفر' : 'Yellow'}</option>
                        <option value="Red">{lang === 'ar' ? 'أحمر' : 'Red'}</option>
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-white p-3 rounded-xl border border-slate-100 text-center">
                      <p className="text-[9px] text-slate-400 mb-1">{lang === 'ar' ? 'التقييم المالي' : 'Financial'}</p>
                      <p className="text-xs font-bold text-danger">{results.summary?.financial}</p>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-slate-100 text-center">
                      <p className="text-[9px] text-slate-400 mb-1">{lang === 'ar' ? 'الإجراءات' : 'Procedural'}</p>
                      <p className="text-xs font-bold text-warning">{results.summary?.procedural}</p>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-slate-100 text-center">
                      <p className="text-[9px] text-slate-400 mb-1">{lang === 'ar' ? 'المسار' : 'Path'}</p>
                      <p className="text-xs font-bold text-primary">{results.summary?.path}</p>
                    </div>
                  </div>
                )}
              </div>

              {isEditing && (
                <div className="flex gap-3 pt-4">
                  <button 
                    onClick={handleReanalyze}
                    className="flex-1 bg-primary text-white py-3 rounded-2xl font-bold text-sm shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
                  >
                    <RefreshCw size={18} className={isAuditing ? "animate-spin" : ""} />
                    {lang === 'ar' ? 'حفظ وإعادة التحليل بالذكاء الاصطناعي' : 'Save & Re-analyze with AI'}
                  </button>
                  <button 
                    onClick={() => {
                      setIsEditing(false);
                      setEditedResults(null);
                    }}
                    className="px-6 bg-slate-100 text-slate-600 py-3 rounded-2xl font-bold text-sm hover:bg-slate-200 transition-all"
                  >
                    {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                  </button>
                </div>
              )}

              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <Filter size={14} className="text-slate-400" />
                    <select 
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      className="text-[10px] font-bold bg-slate-50 border border-slate-100 rounded-lg px-2 py-1 focus:ring-1 focus:ring-primary/20 outline-none"
                    >
                      <option value="all">{lang === 'ar' ? 'جميع الأنواع' : 'All Types'}</option>
                      <option value="financial">{lang === 'ar' ? 'مالي' : 'Financial'}</option>
                      <option value="restriction">{lang === 'ar' ? 'قيود' : 'Restriction'}</option>
                      <option value="path">{lang === 'ar' ? 'مسار' : 'Path'}</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <ArrowUpDown size={14} className="text-slate-400" />
                    <select 
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="text-[10px] font-bold bg-slate-50 border border-slate-100 rounded-lg px-2 py-1 focus:ring-1 focus:ring-primary/20 outline-none"
                    >
                      <option value="severity">{lang === 'ar' ? 'حسب الخطورة' : 'By Severity'}</option>
                      <option value="type">{lang === 'ar' ? 'حسب النوع' : 'By Type'}</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-6">
                  {filterType === 'all' ? (
                    ['financial', 'restriction', 'path'].map((type) => {
                      const group = filteredFindings.filter((f: any) => f.type === type);
                      if (group.length === 0) return null;
                      return (
                        <div key={type} className="space-y-3">
                          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 px-1">
                            {getFindingIcon(type)}
                            {type === 'financial' ? (lang === 'ar' ? 'النتائج المالية' : 'Financial Findings') :
                             type === 'restriction' ? (lang === 'ar' ? 'القيود والتحذيرات' : 'Restrictions & Warnings') :
                             (lang === 'ar' ? 'تحليل المسار' : 'Path Analysis')}
                            <span className="ml-auto bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full text-[8px]">
                              {group.length}
                            </span>
                          </h4>
                          <div className="space-y-3">
                            {group.map((finding: any, i: number) => (
                              <div key={i} className="flex items-start gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:bg-white hover:shadow-sm transition-all">
                                <div className={cn(
                                  "w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border",
                                  getSeverityColor(finding.severity)
                                )}>
                                  {getFindingIcon(finding.type)}
                                </div>
                                <div className="flex-1 space-y-1">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                      {finding.type === 'financial' ? (lang === 'ar' ? 'مالي' : 'Financial') :
                                       finding.type === 'restriction' ? (lang === 'ar' ? 'قيود' : 'Restriction') :
                                       (lang === 'ar' ? 'مسار' : 'Path')}
                                    </span>
                                    <div className="flex items-center gap-2">
                                      <button 
                                        onClick={() => {
                                          const prompt = lang === 'ar'
                                            ? `أود مناقشة هذه النتيجة من التدقيق الجمركي: "${finding.message}"`
                                            : `I'd like to discuss this customs audit finding: "${finding.message}"`;
                                          onAsk(prompt);
                                          onChat();
                                        }}
                                        className="text-[8px] font-bold text-primary hover:underline flex items-center gap-1"
                                      >
                                        <MessageSquare size={10} />
                                        {lang === 'ar' ? 'ناقش مع الذكاء الاصطناعي' : 'Discuss with AI'}
                                      </button>
                                      <span className={cn(
                                        "text-[8px] font-bold px-1.5 py-0.5 rounded-md border uppercase",
                                        getSeverityColor(finding.severity)
                                      )}>
                                        {finding.severity}
                                      </span>
                                    </div>
                                  </div>
                                  <p className="text-xs text-slate-600 leading-relaxed font-medium">{finding.message}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="space-y-3">
                      {filteredFindings.length > 0 ? filteredFindings.map((finding: any, i: number) => (
                        <div key={i} className="flex items-start gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:bg-white hover:shadow-sm transition-all">
                          <div className={cn(
                            "w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border",
                            getSeverityColor(finding.severity)
                          )}>
                            {getFindingIcon(finding.type)}
                          </div>
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                {finding.type === 'financial' ? (lang === 'ar' ? 'مالي' : 'Financial') :
                                 finding.type === 'restriction' ? (lang === 'ar' ? 'قيود' : 'Restriction') :
                                 (lang === 'ar' ? 'مسار' : 'Path')}
                              </span>
                              <div className="flex items-center gap-2">
                                <button 
                                  onClick={() => {
                                    const prompt = lang === 'ar'
                                      ? `أود مناقشة هذه النتيجة من التدقيق الجمركي: "${finding.message}"`
                                      : `I'd like to discuss this customs audit finding: "${finding.message}"`;
                                    onAsk(prompt);
                                    onChat();
                                  }}
                                  className="text-[8px] font-bold text-primary hover:underline flex items-center gap-1"
                                >
                                  <MessageSquare size={10} />
                                  {lang === 'ar' ? 'ناقش مع الذكاء الاصطناعي' : 'Discuss with AI'}
                                </button>
                                <span className={cn(
                                  "text-[8px] font-bold px-1.5 py-0.5 rounded-md border uppercase",
                                  getSeverityColor(finding.severity)
                                )}>
                                  {finding.severity}
                                </span>
                              </div>
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed font-medium">{finding.message}</p>
                          </div>
                        </div>
                      )) : (
                        <div className="py-8 text-center text-slate-400">
                          <p className="text-[10px]">{lang === 'ar' ? 'لا توجد نتائج تطابق الفلتر المختار.' : 'No findings match the selected filter.'}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {results.analysis && (
                  <div className="mt-8 bg-indigo-50/50 border border-indigo-100 p-6 rounded-3xl space-y-4">
                    <div className="flex items-center gap-2 text-indigo-600">
                      <Sparkles size={18} />
                      <h3 className="font-bold text-sm">{lang === 'ar' ? 'تحليل تدبير الذكي المحدث' : 'Updated Smart Tadbeer Analysis'}</h3>
                    </div>
                    <div className="text-xs text-slate-700 leading-relaxed prose prose-sm max-w-none prose-indigo">
                      <Markdown>{results.analysis}</Markdown>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  onClick={() => exportResults('json')}
                  className="flex-1 py-3 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                >
                  <Download size={16} />
                  {lang === 'ar' ? 'تصدير JSON' : 'Export JSON'}
                </button>
                <button 
                  onClick={() => exportResults('csv')}
                  className="flex-1 py-3 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                >
                  <Download size={16} />
                  {lang === 'ar' ? 'تصدير CSV' : 'Export CSV'}
                </button>
                <button 
                  onClick={() => {
                    const findingsText = results.findings.map((f: any) => `- [${f.type}] ${f.message}`).join('\n');
                    const prompt = lang === 'ar' 
                      ? `بناءً على نتائج التدقيق الجمركي التالية، هل يمكنك تقديم شرح مفصل وتحليل للمخاطر؟\n\nالنتائج:\n${findingsText}`
                      : `Based on the following customs audit results, can you provide a detailed explanation and risk analysis?\n\nFindings:\n${findingsText}`;
                    onAsk(prompt);
                    onChat();
                  }}
                  className="flex-1 bg-primary/10 text-primary py-3 rounded-xl font-bold text-xs hover:bg-primary/20 transition-all flex items-center justify-center gap-2"
                >
                  <MessageSquare size={16} />
                  {t('askExpert')}
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Audit History Section */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <History size={20} className="text-primary" />
            {lang === 'ar' ? 'سجل عمليات التدقيق السابقة' : 'Previous Audit History'}
          </h3>
          {auditHistory.length > 0 && (
            <button 
              onClick={exportHistory}
              className="px-3 py-1.5 bg-slate-100 text-slate-600 hover:bg-primary hover:text-white rounded-xl transition-all flex items-center gap-2 text-[10px] font-bold"
            >
              <Download size={14} />
              {lang === 'ar' ? 'تصدير السجل بالكامل' : 'Export Full History'}
            </button>
          )}
        </div>

        {auditHistory.length === 0 ? (
          <div className="py-12 text-center text-slate-400 space-y-2">
            <Clock size={32} className="mx-auto opacity-20" />
            <p className="text-xs">{lang === 'ar' ? 'لا توجد عمليات تدقيق سابقة مسجلة.' : 'No previous audits recorded.'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
              <thead>
                <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-50">
                  <th className="pb-4 px-4 text-start">{lang === 'ar' ? 'التاريخ' : 'Date'}</th>
                  <th className="pb-4 px-4 text-start">{lang === 'ar' ? 'المستندات' : 'Documents'}</th>
                  <th className="pb-4 px-4 text-start">{lang === 'ar' ? 'النتيجة' : 'Outcome'}</th>
                  <th className="pb-4 px-4 text-start">{lang === 'ar' ? 'الدرجة' : 'Score'}</th>
                  <th className="pb-4 px-4 text-start">{lang === 'ar' ? 'الإجراءات' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {auditHistory.map((audit, idx) => (
                  <tr key={idx} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-4 text-xs text-slate-600">{audit.date}</td>
                    <td className="py-4 px-4">
                      <div className="flex flex-wrap gap-1">
                        {audit.docs.slice(0, 2).map((doc: string, i: number) => (
                          <span key={i} className="text-[9px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md truncate max-w-[80px]">{doc}</span>
                        ))}
                        {audit.docs.length > 2 && <span className="text-[9px] text-slate-400">+{audit.docs.length - 2}</span>}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className={cn(
                        "text-[10px] font-bold px-2 py-1 rounded-full",
                        audit.compliance === 'compliance' ? "bg-success/10 text-success" :
                        audit.compliance === 'suspicion' ? "bg-warning/10 text-warning" : "bg-danger/10 text-danger"
                      )}>
                        {t(audit.compliance)}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-bold text-slate-700 text-xs">{audit.score}%</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => exportResults('json', audit)}
                          className="p-1.5 bg-slate-100 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-all"
                          title={lang === 'ar' ? 'تصدير JSON' : 'Export JSON'}
                        >
                          <Download size={14} />
                        </button>
                        <button 
                          onClick={() => setResults(audit)}
                          className="p-1.5 bg-slate-100 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-all"
                          title={lang === 'ar' ? 'عرض التفاصيل' : 'View Details'}
                        >
                          <FileSearch size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// --- Detailed Screens ---

function CustomsProceduresAI({ onAsk, onChat, lang, t }: any) {
  const topics = lang === 'ar' ? [
    "قانون الجمارك الموحد",
    "إجراءات التخليص الجمركي",
    "الأنظمة واللوائح التنفيذية",
    "الاتفاقيات التجارية الدولية",
    "قواعد المنشأ والتصنيف"
  ] : [
    "Unified Customs Law",
    "Customs Clearance Procedures",
    "Executive Regulations",
    "International Trade Agreements",
    "Rules of Origin & Classification"
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto space-y-8">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-8 items-center">
        <div className="w-24 h-24 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center shrink-0">
          <Gavel size={48} />
        </div>
        <div className="space-y-2 text-center md:text-right">
          <h2 className="text-2xl font-bold text-slate-800">{lang === 'ar' ? 'أنظمة وإجراءات الجمارك' : 'Customs Procedures & Regs'}</h2>
          <p className="text-slate-500 leading-relaxed">
            {lang === 'ar' ? 'مساعد ذكي متخصص في القوانين والأنظمة الجمركية، يوفر استشارات دقيقة حول الإجراءات واللوائح.' : 'Specialized AI assistant for customs laws and regulations, providing accurate advice on procedures and policies.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4">
            {topics.map((topic, i) => (
              <button 
                key={i}
                onClick={() => {
                  onAsk(topic);
                  onChat();
                }}
                className="bg-white p-6 rounded-2xl border border-slate-100 hover:border-orange-300 hover:shadow-md transition-all flex items-center justify-between group"
              >
                <span className="font-bold text-slate-700">{topic}</span>
                <ChevronLeft size={20} className="text-slate-300 group-hover:text-orange-600 transition-colors" />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center">
                <Sparkles size={24} />
              </div>
              <div className={lang === 'ar' ? 'text-right' : 'text-left'}>
                <h3 className="font-bold text-slate-800">{lang === 'ar' ? 'تدبير الذكي (الأنظمة الجمركية)' : 'Smart Tadbeer (Customs Regs)'}</h3>
                <p className="text-xs text-slate-500">{lang === 'ar' ? 'مستشار قانوني جمركي مدعوم بالذكاء الاصطناعي' : 'AI-powered customs legal consultant'}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <button onClick={() => onChat('chat')} className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-slate-50 hover:bg-orange-50 transition-all group">
                <MessageSquare size={20} className="text-slate-400 group-hover:text-orange-600" />
                <span className="text-[10px] font-bold">{lang === 'ar' ? 'دردشة' : 'Chat'}</span>
              </button>
              <button onClick={() => onChat('call')} className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-slate-50 hover:bg-orange-50 transition-all group">
                <Phone size={20} className="text-slate-400 group-hover:text-orange-600" />
                <span className="text-[10px] font-bold">{lang === 'ar' ? 'اتصال' : 'Call'}</span>
              </button>
              <button onClick={() => onChat('voice')} className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-slate-50 hover:bg-orange-50 transition-all group">
                <Mic size={20} className="text-slate-400 group-hover:text-orange-600" />
                <span className="text-[10px] font-bold">{lang === 'ar' ? 'صوتي' : 'Voice'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function CustomsAssistant({ onAsk, onChat, lang, t }: any) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const topics = lang === 'ar' ? [
    "الإجراءات في الحالات الخاصة",
    "التعامل مع الشحنات المشبوهة",
    "آلية العمل الميداني",
    "الأسئلة التشغيلية السريعة"
  ] : [
    "Procedures in special cases",
    "Handling suspicious shipments",
    "Field work mechanism",
    "Quick operational questions"
  ];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const uploadedFiles: { name: string, type: string, data: string }[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();
      const fileData = await new Promise<string>((resolve) => {
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.readAsDataURL(file);
      });
      uploadedFiles.push({
        name: file.name,
        type: file.type,
        data: fileData
      });
    }

    const prompt = lang === 'ar' 
      ? "لقد قمت برفع مستندات تتعلق بقضية جمركية. يرجى تحليل هذه المستندات وتقديم رؤى أو نصائح محددة بناءً على محتواها."
      : "I have uploaded documents related to a customs case. Please analyze these documents and provide specific insights or advice based on their content.";

    await onAsk(prompt, uploadedFiles);
    setIsUploading(false);
    onChat();
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto space-y-8">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-8 items-center">
        <div className="w-24 h-24 bg-primary/10 text-primary rounded-2xl flex items-center justify-center shrink-0">
          <Scale size={48} />
        </div>
        <div className="space-y-2 text-center md:text-right">
          <h2 className="text-2xl font-bold text-slate-800">{t('customs')}</h2>
          <p className="text-slate-500 leading-relaxed">
            {lang === 'ar' ? 'يوفر إجابات فورية على الاستفسارات التشغيلية اليومية لضمان سلاسة العمل والالتزام بالأنظمة.' : 'Provides instant answers to daily operational inquiries to ensure smooth work and compliance with regulations.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4">
            {topics.map((topic, i) => (
              <button 
                key={i}
                onClick={() => {
                  onAsk(topic);
                  onChat();
                }}
                className="bg-white p-6 rounded-2xl border border-slate-100 hover:border-primary/30 hover:shadow-md transition-all flex items-center justify-between group"
              >
                <span className="font-bold text-slate-700">{topic}</span>
                <ChevronLeft size={20} className="text-slate-300 group-hover:text-primary transition-colors" />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
                <Sparkles size={24} />
              </div>
              <div className={lang === 'ar' ? 'text-right' : 'text-left'}>
                <h3 className="font-bold text-slate-800">{lang === 'ar' ? 'تدبير الذكي (تفتيش جمركي)' : 'Smart Tadbeer (Customs Inspection)'}</h3>
                <p className="text-xs text-slate-500">{lang === 'ar' ? 'مستشار ذكاء اصطناعي متخصص في التفتيش والرقابة' : 'AI Consultant specialized in inspection and control'}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <button onClick={() => onChat('chat')} className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-slate-50 hover:bg-primary/5 transition-all group">
                <MessageSquare size={20} className="text-slate-400 group-hover:text-primary" />
                <span className="text-[10px] font-bold">{lang === 'ar' ? 'دردشة' : 'Chat'}</span>
              </button>
              <button onClick={() => onChat('call')} className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-slate-50 hover:bg-primary/5 transition-all group">
                <Phone size={20} className="text-slate-400 group-hover:text-primary" />
                <span className="text-[10px] font-bold">{lang === 'ar' ? 'اتصال' : 'Call'}</span>
              </button>
              <button onClick={() => onChat('voice')} className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-slate-50 hover:bg-primary/5 transition-all group">
                <Mic size={20} className="text-slate-400 group-hover:text-primary" />
                <span className="text-[10px] font-bold">{lang === 'ar' ? 'صوتي' : 'Voice'}</span>
              </button>
            </div>

            <div className="pt-4 border-t border-slate-50">
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                className="hidden" 
                multiple
                accept=".pdf,.doc,.docx,.jpg,.png,.jpeg"
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="w-full py-4 bg-primary text-white rounded-2xl font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isUploading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Upload size={20} />
                )}
                {t('uploadAndAnalyze')}
              </button>
              <p className="text-[10px] text-slate-400 text-center mt-3">
                {lang === 'ar' ? 'ادعم استشارتك برفع المستندات ذات الصلة (صور، PDF، مستندات)' : 'Support your consultation by uploading relevant documents (Images, PDF, Docs)'}
              </p>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-100 p-6 rounded-2xl space-y-3">
            <h3 className="font-bold text-amber-800 flex items-center gap-2">
              <AlertCircle size={20} />
              مثال توضيحي
            </h3>
            <p className="text-sm text-amber-700 leading-relaxed">
              "في حال الاشتباه، يتم إيقاف الإجراء مؤقتاً، وتوثيق الحالة، ومن ثم تحويلها إلى التفتيش الدقيق لاستكمال الإجراءات اللازمة."
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function HRConsultant({ onAsk, onChat, lang, t }: any) {
  const topics = lang === 'ar' ? [
    "الدوام والانصراف",
    "الأنظمة الوظيفية",
    "الإجراءات الإدارية",
    "الحقوق والواجبات"
  ] : [
    "Attendance and departure",
    "Functional systems",
    "Administrative procedures",
    "Rights and duties"
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto space-y-8">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-8 items-center">
        <div className="w-24 h-24 bg-secondary/10 text-secondary rounded-2xl flex items-center justify-center shrink-0">
          <Briefcase size={48} />
        </div>
        <div className="space-y-2 text-center md:text-right">
          <h2 className="text-2xl font-bold text-slate-800">{t('hr')}</h2>
          <p className="text-slate-500 leading-relaxed">
            {lang === 'ar' ? 'مرجعك السريع لكل ما يخص أنظمة الموارد البشرية واللوائح الإدارية المعمول بها.' : 'Your quick reference for everything related to HR systems and applicable administrative regulations.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {topics.map((topic, i) => (
          <button 
            key={i}
            onClick={() => {
              onAsk(topic);
              onChat();
            }}
            className="bg-white p-6 rounded-2xl border border-slate-100 hover:border-secondary/30 hover:shadow-md transition-all flex items-center justify-between group"
          >
            <span className="font-bold text-slate-700">{topic}</span>
            <ChevronLeft size={20} className="text-slate-300 group-hover:text-secondary transition-colors" />
          </button>
        ))}
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-secondary/10 text-secondary rounded-2xl flex items-center justify-center">
            <Sparkles size={24} />
          </div>
          <div className={lang === 'ar' ? 'text-right' : 'text-left'}>
            <h3 className="font-bold text-slate-800">{lang === 'ar' ? 'تدبير الذكي (الموارد البشرية)' : 'Smart Tadbeer (HR)'}</h3>
            <p className="text-xs text-slate-500">{lang === 'ar' ? 'مستشار ذكاء اصطناعي متخصص في اللوائح الإدارية' : 'AI Consultant specialized in administrative regulations'}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <button onClick={() => onChat('chat')} className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-slate-50 hover:bg-secondary/5 transition-all group">
            <MessageSquare size={20} className="text-slate-400 group-hover:text-secondary" />
            <span className="text-[10px] font-bold">{lang === 'ar' ? 'دردشة' : 'Chat'}</span>
          </button>
          <button onClick={() => onChat('call')} className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-slate-50 hover:bg-secondary/5 transition-all group">
            <Phone size={20} className="text-slate-400 group-hover:text-secondary" />
            <span className="text-[10px] font-bold">{lang === 'ar' ? 'اتصال' : 'Call'}</span>
          </button>
          <button onClick={() => onChat('voice')} className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-slate-50 hover:bg-secondary/5 transition-all group">
            <Mic size={20} className="text-slate-400 group-hover:text-secondary" />
            <span className="text-[10px] font-bold">{lang === 'ar' ? 'صوتي' : 'Voice'}</span>
          </button>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-100 p-6 rounded-2xl space-y-3">
        <h3 className="font-bold text-blue-800 flex items-center gap-2">
          <AlertCircle size={20} />
          مثال توضيحي
        </h3>
        <p className="text-sm text-blue-700 leading-relaxed">
          "يعتمد احتساب التأخير على عدد الساعات وفق النظام المعتمد، وقد يترتب عليه أثر إداري في حال التكرار. يوصى بالالتزام بساعات الدوام المحددة."
        </p>
      </div>
    </motion.div>
  );
}

function KnowledgeBase({ onAsk, onChat, lang, t }: any) {
  const [filter, setFilter] = useState<'all' | 'customs' | 'hr' | 'legal'>('all');

  const filteredDocs = DOCUMENTS.filter(doc => filter === 'all' || doc.category === filter);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto space-y-8">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-8 items-center">
        <div className="w-24 h-24 bg-primary/10 text-primary rounded-2xl flex items-center justify-center shrink-0">
          <Library size={48} />
        </div>
        <div className="space-y-2 text-center md:text-right">
          <h2 className="text-2xl font-bold text-slate-800">{t('library')}</h2>
          <p className="text-slate-500 leading-relaxed">
            {lang === 'ar' ? 'المرجع الشامل لكافة القوانين، اللوائح، والأدلة الإجرائية المعتمدة في القطاع الجمركي والإداري.' : 'The comprehensive reference for all laws, regulations, and approved procedural manuals in the customs and administrative sector.'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {[
          { id: 'all', label: lang === 'ar' ? 'الكل' : 'All' },
          { id: 'legal', label: lang === 'ar' ? 'القوانين والتشريعات' : 'Laws & Legislation' },
          { id: 'customs', label: lang === 'ar' ? 'الإجراءات الجمركية' : 'Customs Procedures' },
          { id: 'hr', label: lang === 'ar' ? 'الموارد البشرية' : 'Human Resources' }
        ].map(btn => (
          <button
            key={btn.id}
            onClick={() => setFilter(btn.id as any)}
            className={cn(
              "px-6 py-2 rounded-full text-sm font-bold transition-all",
              filter === btn.id 
                ? "bg-primary text-white shadow-md shadow-primary/20" 
                : "bg-white text-slate-500 border border-slate-100 hover:bg-slate-50"
            )}
          >
            {btn.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredDocs.map((doc) => (
          <div key={doc.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center",
                  doc.category === 'legal' ? "bg-amber-50 text-amber-600" :
                  doc.category === 'customs' ? "bg-blue-50 text-blue-600" : "bg-emerald-50 text-emerald-600"
                )}>
                  <BookOpen size={24} />
                </div>
                <button className="text-slate-300 hover:text-primary transition-colors">
                  <Download size={20} />
                </button>
              </div>
              <div>
                <h3 className="font-bold text-slate-800 group-hover:text-primary transition-colors">{doc.title}</h3>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">{doc.description}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {doc.tags.map(tag => (
                  <span key={tag} className="text-[10px] bg-slate-100 text-slate-500 px-2 py-1 rounded-md">#{tag}</span>
                ))}
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between">
              <span className="text-[10px] text-slate-400">آخر تحديث: {doc.lastUpdated}</span>
              <button 
                onClick={() => {
                  onAsk(`ما هي أهم النقاط في ${doc.title}؟`);
                  onChat();
                }}
                className="text-xs font-bold text-primary flex items-center gap-1 hover:gap-2 transition-all"
              >
                اسأل تدبير <ChevronLeft size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}


function LeaveSystem({ lang, t }: any) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto space-y-8">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-8 items-center">
        <div className="w-24 h-24 bg-success/10 text-success rounded-2xl flex items-center justify-center shrink-0">
          <Calendar size={48} />
        </div>
        <div className="space-y-2 text-center md:text-right">
          <h2 className="text-2xl font-bold text-slate-800">{t('leaves')}</h2>
          <p className="text-slate-500 leading-relaxed">
            {lang === 'ar' ? 'يوفر عرضاً واضحاً لبيانات الإجازات والمزايا الوظيفية المتاحة لك.' : 'Provides a clear view of the leave data and job benefits available to you.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 text-center space-y-2">
          <p className="text-slate-500 text-xs font-bold">{lang === 'ar' ? 'الرصيد المستحق' : 'Due Balance'}</p>
          <p className="text-3xl font-bold text-primary">30</p>
          <p className="text-[10px] text-slate-400">{lang === 'ar' ? 'يوماً سنوياً' : 'Days Annually'}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 text-center space-y-2">
          <p className="text-slate-500 text-xs font-bold">{lang === 'ar' ? 'الأيام المستخدمة' : 'Used Days'}</p>
          <p className="text-3xl font-bold text-warning">12</p>
          <p className="text-[10px] text-slate-400">{lang === 'ar' ? 'منذ بداية السنة' : 'Since Start of Year'}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 text-center space-y-2">
          <p className="text-slate-500 text-xs font-bold">{lang === 'ar' ? 'الأيام المتبقية' : 'Remaining Days'}</p>
          <p className="text-3xl font-bold text-success">18</p>
          <p className="text-[10px] text-slate-400">{lang === 'ar' ? 'رصيد متاح حالياً' : 'Currently Available'}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-50">
          <h3 className="font-bold text-slate-800">توصية تدبير الذكي</h3>
        </div>
        <div className="p-6 flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0">
            <Sparkles size={24} />
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            رصيد الإجازة السنوية المتبقي هو: 18 يوماً. يوصى بالتخطيط المسبق لاستخدام الرصيد قبل نهاية السنة لضمان التوازن بين العمل والحياة الخاصة.
          </p>
        </div>
      </div>
    </motion.div>
  );
}

function MyFiles({ files, lang, t, onAsk, onChat }: any) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto space-y-8">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-8 items-center">
        <div className="w-24 h-24 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center shrink-0">
          <Library size={48} />
        </div>
        <div className="space-y-2 text-center md:text-right">
          <h2 className="text-2xl font-bold text-slate-800">{t('myFiles')}</h2>
          <p className="text-slate-500 leading-relaxed">
            {lang === 'ar' ? 'إدارة كافة الملفات والمستندات التي قمت برفعها أو استلامها خلال جلسات العمل.' : 'Manage all files and documents you have uploaded or received during work sessions.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50">
              <h3 className="font-bold text-slate-800">{lang === 'ar' ? 'الملفات المرفوعة مؤخراً' : 'Recently Uploaded Files'}</h3>
            </div>
            {files.length === 0 ? (
              <div className="p-12 text-center space-y-4">
                <div className="w-16 h-16 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto">
                  <FileText size={32} />
                </div>
                <p className="text-slate-400 text-sm">{lang === 'ar' ? 'لا توجد ملفات مرفوعة حالياً.' : 'No uploaded files at the moment.'}</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {files.map((file: any, idx: number) => (
                  <div key={idx} className="p-4 hover:bg-slate-50 transition-all flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                        <Paperclip size={20} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{file.name}</p>
                        <p className="text-[10px] text-slate-400">{file.date} • {file.source}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                      <button 
                        onClick={() => {
                          onAsk(lang === 'ar' ? `قم بتحليل هذا الملف: ${file.name}` : `Analyze this file: ${file.name}`);
                          onChat();
                        }}
                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                        title={lang === 'ar' ? 'تحليل بالذكاء الاصطناعي' : 'AI Analysis'}
                      >
                        <Brain size={18} />
                      </button>
                      <button className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg transition-all">
                        <Download size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 p-6 rounded-3xl text-white space-y-4">
            <h4 className="font-bold text-sm flex items-center gap-2">
              <ShieldCheck size={18} className="text-indigo-400" />
              {lang === 'ar' ? 'أمان الملفات' : 'File Security'}
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {lang === 'ar' ? 'يتم تشفير كافة الملفات المرفوعة وحمايتها وفق أعلى معايير الأمان الجمركي.' : 'All uploaded files are encrypted and protected according to the highest customs security standards.'}
            </p>
            <div className="pt-4 border-t border-white/10">
              <div className="flex justify-between text-[10px] mb-2">
                <span>{lang === 'ar' ? 'المساحة المستخدمة' : 'Used Space'}</span>
                <span>2.4 MB / 100 MB</span>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div className="w-[2.4%] h-full bg-indigo-500" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
            <h4 className="font-bold text-slate-800 text-sm">{lang === 'ar' ? 'روابط سريعة' : 'Quick Links'}</h4>
            <div className="space-y-2">
              <button 
                onClick={() => (window as any).setActiveScreen('library')}
                className="w-full p-3 text-right bg-slate-50 hover:bg-slate-100 rounded-xl text-xs text-slate-600 flex items-center justify-between group"
              >
                <span>{lang === 'ar' ? 'المكتبة المعرفية' : 'Knowledge Library'}</span>
                <ChevronLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
              </button>
              <button 
                onClick={() => (window as any).setActiveScreen('fiap')}
                className="w-full p-3 text-right bg-slate-50 hover:bg-slate-100 rounded-xl text-xs text-slate-600 flex items-center justify-between group"
              >
                <span>{lang === 'ar' ? 'تقارير التدقيق' : 'Audit Reports'}</span>
                <ChevronLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function ChatInterface({ messages, isTyping, onSend, lang, setLang, t, mode, setMode }: any) {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isCalling, setIsCalling] = useState(mode === 'call');
  const [attachedFiles, setAttachedFiles] = useState<{ name: string, type: string, data: string }[]>([]);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (mode === 'voice') {
      handleVoiceInput();
      setMode('chat');
    } else if (mode === 'call') {
      setIsCalling(true);
    }
  }, [mode]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() && attachedFiles.length === 0) return;
    onSend(input, attachedFiles);
    setInput('');
    setAttachedFiles([]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            setAttachedFiles(prev => [...prev, {
              name: file.name,
              type: file.type,
              data: event.target!.result as string
            }]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFile = (index: number) => {
    setAttachedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert('Speech recognition not supported');
      return;
    }
    
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
    
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (transcript.trim()) {
        onSend(transcript, []);
        setInput('');
      }
    };
    
    recognition.start();
  };

  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }} 
      animate={{ opacity: 1, scale: 1 }} 
      className="max-w-4xl mx-auto h-[calc(100vh-12rem)] flex flex-col bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden relative"
    >
      {isCalling && (
        <div className="absolute inset-0 bg-slate-900/95 z-50 flex flex-col items-center justify-center text-white p-8 animate-in fade-in duration-300">
          <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center relative mb-8">
            <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping"></div>
            <Brain size={48} className="text-primary" />
          </div>
          <h2 className="text-2xl font-bold mb-2">{lang === 'ar' ? 'تدبير الذكي' : 'Smart Tadbeer'}</h2>
          <p className="text-slate-400 mb-12">{lang === 'ar' ? 'جاري الاتصال الصوتي...' : 'Voice call in progress...'}</p>
          
          <div className="flex gap-8">
            <button 
              onClick={() => {
                setIsCalling(false);
                setMode('chat');
                window.speechSynthesis.cancel();
              }}
              className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center hover:bg-red-600 transition-all shadow-lg shadow-red-500/20"
            >
              <PhoneOff size={24} />
            </button>
            <button 
              onClick={handleVoiceInput}
              className={cn(
                "w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-lg",
                isListening ? "bg-primary animate-pulse shadow-primary/20" : "bg-slate-700 hover:bg-slate-600 shadow-slate-900/20"
              )}
            >
              <Mic size={24} />
            </button>
          </div>
          
          {messages.length > 0 && messages[messages.length - 1].role === 'ai' && (
            <div className="mt-12 max-w-md text-center">
              <p className="text-sm text-slate-300 italic">"{messages[messages.length - 1].text.substring(0, 100)}..."</p>
            </div>
          )}
        </div>
      )}
      <div className="p-6 border-b border-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
            <Sparkles size={24} />
          </div>
          <div>
            <h3 className="font-bold text-slate-800">{t('chat')}</h3>
            <p className="text-[10px] text-success font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-success rounded-full animate-pulse"></span>
              {t('connected')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 text-slate-600 hover:text-primary hover:bg-primary/5 rounded-xl transition-all border border-slate-100"
          >
            <Languages size={16} />
            <span className="text-[10px] font-bold">{lang === 'ar' ? 'English' : 'العربية'}</span>
          </button>
          <button className="p-2 text-slate-400 hover:text-primary hover:bg-slate-50 rounded-lg transition-all">
            <Phone size={20} />
          </button>
          <button className="text-slate-400 hover:text-primary transition-colors">
            <HelpCircle size={20} />
          </button>
        </div>
      </div>
      
      <div ref={scrollRef} className="flex-1 p-6 overflow-y-auto space-y-6 bg-slate-50/50">
        {messages.map((msg: Message, i: number) => (
          <div key={i} className={cn(
            "flex gap-3 max-w-[85%]", 
            msg.role === 'user' ? (lang === 'ar' ? "mr-auto flex-row-reverse" : "ml-auto flex-row-reverse") : (lang === 'ar' ? "ml-auto" : "mr-auto")
          )}>
            <div className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0 mt-1",
              msg.role === 'user' ? "bg-secondary" : "bg-primary"
            )}>
              {msg.role === 'user' ? <User size={16} /> : <Sparkles size={16} />}
            </div>
            <div className="space-y-2">
              <div className={cn(
                "p-4 rounded-2xl shadow-sm border",
                msg.role === 'user' 
                  ? "bg-primary text-white border-primary rounded-tl-none" 
                  : "bg-white text-slate-700 border-slate-100 rounded-tr-none"
              )}>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                {msg.role === 'ai' && (
                  <div className="mt-2 flex justify-end">
                    <button 
                      onClick={() => readText(msg.text, lang)}
                      className="p-1.5 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-all"
                      title={lang === 'ar' ? 'قراءة الرد' : 'Read Response'}
                    >
                      <Volume2 size={14} />
                    </button>
                  </div>
                )}
                {msg.files && msg.files.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {msg.files.map((file, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-white/20 p-2 rounded-lg border border-white/10">
                        <FileText size={14} />
                        <span className="text-[10px] truncate max-w-[100px]">{file.name}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {msg.role === 'ai' && (
                <button 
                  onClick={() => speak(msg.text)}
                  className="text-[10px] text-slate-400 hover:text-primary flex items-center gap-1 transition-colors"
                >
                  <Volume2 size={12} />
                  {lang === 'ar' ? 'قراءة الرد' : 'Read Response'}
                </button>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex gap-3 max-w-[80%]">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white shrink-0">
              <Sparkles size={16} />
            </div>
            <div className="bg-white p-4 rounded-2xl rounded-tr-none shadow-sm border border-slate-100 flex gap-1">
              <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-6 bg-white border-t border-slate-50">
        {attachedFiles.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {attachedFiles.map((file, idx) => (
              <div key={idx} className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-100 group relative">
                <FileText size={14} className="text-primary" />
                <span className="text-[10px] text-slate-600 truncate max-w-[120px]">{file.name}</span>
                <button 
                  type="button"
                  onClick={() => removeFile(idx)}
                  className="absolute -top-1 -right-1 bg-danger text-white rounded-full p-0.5 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={10} />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="flex gap-3 items-center bg-slate-100 rounded-2xl px-4 py-2 focus-within:ring-2 focus-within:ring-primary/20 transition-all relative">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            multiple 
            className="hidden" 
          />
          <button 
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-slate-400 hover:text-primary transition-colors"
          >
            <Paperclip size={18} />
          </button>
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('chatPlaceholder')} 
            className={cn(
              "flex-1 bg-transparent border-none focus:ring-0 text-sm py-2 text-slate-700",
              lang === 'ar' ? "pr-2 pl-24" : "pl-2 pr-24"
            )}
          />
          <div className={cn(
            "absolute top-1/2 -translate-y-1/2 flex items-center gap-1",
            lang === 'ar' ? "left-4" : "right-4"
          )}>
            <button 
              type="button"
              onClick={handleVoiceInput}
              className={cn(
                "p-2 rounded-xl transition-all",
                isListening ? "bg-danger text-white animate-pulse" : "text-slate-400 hover:text-primary"
              )}
            >
              <Mic size={18} />
            </button>
            <button 
              type="submit"
              disabled={(!input.trim() && attachedFiles.length === 0) || isTyping}
              className="p-2 bg-primary text-white rounded-xl hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
        <p className="text-[9px] text-slate-400 text-center mt-3">{t('disclaimer')}</p>
      </form>
    </motion.div>
  );
}

// --- Duty Audit Tool ---
function DutyAuditTool({ lang, t, onAsk, onChat }: any) {
  const [isAuditing, setIsAuditing] = useState(false);
  const [isComparing, setIsComparing] = useState(false);
  const [comparisonResult, setComparisonResult] = useState<string | null>(null);
  const [compareProduct, setCompareProduct] = useState('');
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);
  const [hsCodeError, setHsCodeError] = useState('');
  const [auditFiles, setAuditFiles] = useState<{ name: string, type: string, data: string, docType: string }[]>([]);
  const [bulkData, setBulkData] = useState<any[] | null>(null);
  const [formData, setFormData] = useState({
    hsCode: '',
    value: '',
    origin: '',
    paidDuty: ''
  });

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const bulkInputRef = React.useRef<HTMLInputElement>(null);

  const [copying, setCopying] = useState(false);

  const handleCopy = () => {
    if (!aiFeedback) return;
    navigator.clipboard.writeText(aiFeedback);
    setCopying(true);
    setTimeout(() => setCopying(false), 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            setAuditFiles(prev => [...prev, {
              name: file.name,
              type: file.type,
              data: event.target!.result as string,
              docType: 'other'
            }]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleBulkUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        
        if (file.name.endsWith('.json')) {
          try {
            const data = JSON.parse(content);
            if (Array.isArray(data)) {
              setBulkData(data.map((item: any) => ({
                hsCode: item.hsCode || item['HS Code'] || '',
                value: item.value || item['Value'] || '',
                origin: item.origin || item['Origin'] || '',
                paidDuty: item.paidDuty || item['Paid Duty'] || '',
                status: 'pending'
              })));
            }
          } catch (err) {
            console.error("JSON parse error", err);
          }
        } else {
          Papa.parse(content, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
              // Map common variations of headers
              const mappedData = results.data.map((row: any) => ({
                hsCode: row.hsCode || row['HS Code'] || row.hscode || '',
                value: row.value || row['Value'] || row.amount || '',
                origin: row.origin || row['Origin'] || row.country || '',
                paidDuty: row.paidDuty || row['Paid Duty'] || row.duty || '',
                status: 'pending'
              }));
              setBulkData(mappedData);
            },
            error: (err) => {
              console.error("CSV parse error", err);
            }
          });
        }
      };
      reader.readAsText(file);
    }
  };

  const processBulk = async () => {
    if (!bulkData) return;
    setIsBulkProcessing(true);
    
    const updatedData = [...bulkData];
    for (let i = 0; i < updatedData.length; i++) {
      const item = updatedData[i];
      const val = parseFloat(item.value);
      const paid = parseFloat(item.paidDuty);
      
      if (isNaN(val) || isNaN(paid)) {
        updatedData[i] = { ...item, status: 'error' };
      } else {
        const expected = val * 0.05;
        const deviation = ((paid - expected) / expected) * 100;
        updatedData[i] = {
          ...item,
          status: deviation > 10 ? 'danger' : deviation > 0 ? 'warning' : 'success',
          deviation
        };
      }
      
      setBulkData([...updatedData]);
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    setIsBulkProcessing(false);
  };

  const removeAuditFile = (index: number) => {
    setAuditFiles(prev => prev.filter((_, i) => i !== index));
  };

  const validate_hs_code = (val: string) => {
    if (!val) return '';
    const digitCount = val.replace(/\./g, '').length;
    // Custom validation: digits and dots, must start/end with digits, no consecutive dots
    const isValidFormat = /^\d+(\.\d+)*$/.test(val);
    
    if (!isValidFormat) {
      return lang === 'ar' ? 'تنسيق غير صالح. استخدم الأرقام والنقاط (مثال: 1234.56.78)' : 'Invalid format. Use digits and dots (e.g., 1234.56.78)';
    }
    if (digitCount < 6 || digitCount > 10) {
      return lang === 'ar' ? 'يجب أن يكون الرمز بين 6 و 10 أرقام' : 'HS Code must be between 6 and 10 digits';
    }
    return '';
  };

  const handleHSCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    // Only allow digits and dots to be entered
    const filteredVal = val.replace(/[^\d.]/g, '');
    setFormData({ ...formData, hsCode: filteredVal });
    if (hsCodeError) setHsCodeError('');
  };

  const updateAuditFileType = (index: number, docType: string) => {
    setAuditFiles(prev => prev.map((f, i) => i === index ? { ...f, docType } : f));
  };

  const handleCompare = async () => {
    if (!compareProduct) return;
    setIsComparing(true);
    setComparisonResult(null);
    try {
      const result = await compare_duty_rates(compareProduct, lang);
      setComparisonResult(result);
    } catch (error) {
      console.error("Comparison error", error);
    } finally {
      setIsComparing(false);
    }
  };

  const handleAudit = () => {
    const error = validate_hs_code(formData.hsCode);
    if (error || !formData.hsCode) {
      setHsCodeError(error || (lang === 'ar' ? 'يرجى إدخال رمز النظام المنسق' : 'Please enter HS Code'));
      return;
    }
    if (!formData.value || !formData.paidDuty) return;
    setIsAuditing(true);
    setAiFeedback(null);
    
    // Perform both calculation and AI review
    Promise.all([
      review_duty_audit(formData.hsCode, formData.value, formData.origin, formData.paidDuty, lang, auditFiles),
      new Promise(resolve => setTimeout(resolve, 1500)) // Min loading time
    ]).then(([feedback]) => {
      setAiFeedback(feedback);
      
      const expected = parseFloat(formData.value) * 0.05; // Assuming 5% duty
      const paid = parseFloat(formData.paidDuty);
      const diff = paid - expected;
      const deviation = (diff / expected) * 100;

      setResults({
        expected,
        paid,
        diff,
        deviation,
        status: deviation > 10 ? 'danger' : deviation > 0 ? 'warning' : 'success',
        diagnosis: deviation > 10 
          ? (lang === 'ar' ? 'اشتباه في تصنيف HS Code أو تضخم في القيمة المصرح عنها.' : 'Suspicion of HS Code misclassification or overvaluation of declared value.')
          : (lang === 'ar' ? 'الرسوم المدفوعة متوافقة مع التقديرات المعيارية.' : 'Paid duties are compliant with standard estimates.'),
        recommendation: deviation > 10
          ? (lang === 'ar' ? 'يُنصح بإصدار إخطار مراجعة لاحقة والتحقق من المستندات الأصلية.' : 'Recommended to issue a post-clearance audit notice and verify original documents.')
          : (lang === 'ar' ? 'لا توجد حاجة لإجراءات تصحيحية فورية.' : 'No immediate corrective actions required.')
      });
    }).catch(err => {
      console.error("Audit failed:", err);
    }).finally(() => {
      setIsAuditing(false);
    });
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center shadow-sm">
            <Calculator size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">{t('dutyAudit')}</h2>
            <p className="text-xs text-slate-500">{lang === 'ar' ? 'دقق في الرسوم المدفوعة واكشف الفروقات.' : 'Audit paid duties and detect discrepancies.'}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 px-1">{lang === 'ar' ? 'رمز النظام المنسق (HS Code)' : 'HS Code'}</label>
              <input 
                type="text" 
                value={formData.hsCode}
                onChange={handleHSCodeChange}
                placeholder="0000.00.00"
                className={cn(
                  "w-full bg-slate-50 border-slate-100 rounded-xl text-sm focus:ring-primary focus:border-primary",
                  hsCodeError && "border-danger focus:ring-danger focus:border-danger"
                )}
              />
              {hsCodeError && <p className="text-[10px] text-danger mt-1 px-1 font-bold">{hsCodeError}</p>}
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 px-1">{lang === 'ar' ? 'قيمة البضاعة (CIF)' : 'Goods Value (CIF)'}</label>
              <input 
                type="number" 
                value={formData.value}
                onChange={(e) => setFormData({...formData, value: e.target.value})}
                placeholder="0.00"
                className="w-full bg-slate-50 border-slate-100 rounded-xl text-sm focus:ring-primary focus:border-primary"
              />
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 px-1">{lang === 'ar' ? 'بلد المنشأ' : 'Country of Origin'}</label>
              <input 
                type="text" 
                value={formData.origin}
                onChange={(e) => setFormData({...formData, origin: e.target.value})}
                placeholder={lang === 'ar' ? 'مثال: الصين' : 'e.g. China'}
                className="w-full bg-slate-50 border-slate-100 rounded-xl text-sm focus:ring-primary focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 px-1">{lang === 'ar' ? 'الرسوم المدفوعة فعلياً' : 'Actual Paid Duty'}</label>
              <input 
                type="number" 
                value={formData.paidDuty}
                onChange={(e) => setFormData({...formData, paidDuty: e.target.value})}
                placeholder="0.00"
                className="w-full bg-slate-50 border-slate-100 rounded-xl text-sm focus:ring-primary focus:border-primary"
              />
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4">
          <div className="flex items-center justify-between px-1">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              {lang === 'ar' ? 'المستندات الداعمة (فواتير، بوالص شحن)' : 'Supporting Documents (Invoices, BOL)'}
            </h4>
            {auditFiles.length > 0 && (
              <button 
                onClick={() => setAuditFiles([])}
                className="text-[10px] text-danger font-bold hover:underline"
              >
                {lang === 'ar' ? 'مسح الكل' : 'Clear All'}
              </button>
            )}
          </div>

          {auditFiles.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
              {auditFiles.map((file, idx) => (
                <div key={idx} className="flex flex-col gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-100 group relative">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <FileText size={14} className="text-indigo-500 shrink-0" />
                      <span className="text-[10px] text-slate-600 truncate font-medium">{file.name}</span>
                    </div>
                    <button 
                      onClick={() => removeAuditFile(idx)}
                      className="text-slate-300 hover:text-danger transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <select 
                      value={file.docType}
                      onChange={(e) => updateAuditFileType(idx, e.target.value)}
                      className="text-[9px] bg-white border border-slate-200 rounded-lg px-2 py-1 focus:ring-1 focus:ring-primary/20 outline-none w-full font-bold text-slate-500"
                    >
                      <option value="other">{lang === 'ar' ? 'نوع المستند' : 'Document Type'}</option>
                      <option value="invoice">{lang === 'ar' ? 'فاتورة' : 'Invoice'}</option>
                      <option value="bol">{lang === 'ar' ? 'بوليصة شحن' : 'Bill of Lading'}</option>
                      <option value="packing_list">{lang === 'ar' ? 'قائمة التعبئة' : 'Packing List'}</option>
                      <option value="coo">{lang === 'ar' ? 'شهادة منشأ' : 'Cert. of Origin'}</option>
                    </select>
                    {formData.hsCode && (
                      <div className="px-2 py-1 bg-indigo-50 text-indigo-600 text-[8px] font-bold rounded-lg border border-indigo-100 whitespace-nowrap">
                        HS: {formData.hsCode}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="border-2 border-dashed border-slate-100 rounded-2xl p-6 text-center mb-4">
              <p className="text-xs text-slate-400">{lang === 'ar' ? 'لا توجد مستندات مرفقة حالياً.' : 'No documents attached currently.'}</p>
            </div>
          )}
          
          <div className="flex gap-4">
            <button 
              onClick={handleAudit}
              disabled={isAuditing}
              className="flex-1 bg-primary text-white py-4 rounded-2xl font-bold text-sm hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isAuditing ? (
                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <FileSearch size={18} />
                  {lang === 'ar' ? 'دقق الآن' : 'Audit Now'}
                  {auditFiles.length > 0 && (
                    <span className="ml-2 bg-white/20 px-2 py-0.5 rounded-full text-[10px]">
                      {auditFiles.length} {lang === 'ar' ? 'مستندات' : 'Docs'}
                    </span>
                  )}
                </>
              )}
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileUpload} 
              multiple 
              className="hidden" 
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold text-sm hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
            >
              <FileUp size={18} />
              {lang === 'ar' ? 'رفع مستندات' : 'Upload Docs'}
            </button>
          </div>

          <div className="flex items-center gap-4 pt-4 border-t border-slate-100">
            <input 
              type="file" 
              ref={bulkInputRef} 
              onChange={handleBulkUpload} 
              accept=".csv,.json"
              className="hidden" 
            />
            <button 
              onClick={() => bulkInputRef.current?.click()}
              className="w-full py-3 bg-indigo-50 text-indigo-600 rounded-2xl font-bold text-xs hover:bg-indigo-100 transition-all flex items-center justify-center gap-2 border border-indigo-100 border-dashed"
            >
              <Database size={16} />
              {lang === 'ar' ? 'تحليل جماعي (Bulk Analysis)' : 'Bulk Analysis'}
            </button>
          </div>
        </div>
      </div>

      {/* Duty Comparison Section */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center shadow-sm">
            <ArrowUpDown size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">{lang === 'ar' ? 'مقارنة الرسوم الجمركية' : 'Duty Rate Comparison'}</h2>
            <p className="text-xs text-slate-500">{lang === 'ar' ? 'قارن بين المناشئ المختلفة والرموز المتشابهة.' : 'Compare different origins and similar HS codes.'}</p>
          </div>
        </div>

        <div className="flex gap-4 mb-6">
          <div className="flex-1">
            <input 
              type="text" 
              value={compareProduct}
              onChange={(e) => setCompareProduct(e.target.value)}
              placeholder={lang === 'ar' ? 'أدخل وصف المنتج أو رمز HS (مثال: هواتف ذكية)' : 'Enter product description or HS Code (e.g. Smartphones)'}
              className="w-full bg-slate-50 border-slate-100 rounded-xl text-sm focus:ring-amber-500 focus:border-amber-500"
            />
          </div>
          <button 
            onClick={handleCompare}
            disabled={isComparing || !compareProduct}
            className="px-6 py-3 bg-amber-500 text-white rounded-xl font-bold text-sm hover:bg-amber-600 transition-all shadow-lg shadow-amber-200 flex items-center gap-2 disabled:opacity-50"
          >
            {isComparing ? (
              <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
            ) : <Search size={18} />}
            {lang === 'ar' ? 'قارن الآن' : 'Compare Now'}
          </button>
        </div>

        {comparisonResult && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-slate-50 rounded-2xl p-6 border border-slate-100 shadow-inner">
            <div className="prose prose-slate prose-sm max-w-none">
              <Markdown>{comparisonResult}</Markdown>
            </div>
          </motion.div>
        )}
      </div>

      {bulkData && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
                <Database size={20} />
              </div>
              <div>
                <h3 className="font-bold text-slate-800">
                  {lang === 'ar' ? 'نتائج التحليل الجماعي' : 'Bulk Analysis Results'}
                </h3>
                <p className="text-[10px] text-slate-400">{bulkData.length} {lang === 'ar' ? 'سجلات تم تحميلها' : 'records loaded'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={processBulk}
                disabled={isBulkProcessing}
                className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                {isBulkProcessing ? (
                  <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                ) : <Play size={14} />}
                {lang === 'ar' ? 'بدء المعالجة' : 'Start Processing'}
              </button>
              <button 
                onClick={() => setBulkData(null)}
                className="text-xs text-slate-400 hover:text-danger"
              >
                {lang === 'ar' ? 'إغلاق' : 'Close'}
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase">{lang === 'ar' ? 'رمز HS' : 'HS Code'}</th>
                  <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase">{lang === 'ar' ? 'القيمة' : 'Value'}</th>
                  <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase">{lang === 'ar' ? 'المنشأ' : 'Origin'}</th>
                  <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase">{lang === 'ar' ? 'الرسوم' : 'Duty'}</th>
                  <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {bulkData.map((item, idx) => (
                  <tr key={idx} className="group hover:bg-slate-50 transition-colors">
                    <td className="py-4 text-xs font-bold text-slate-700">{item.hsCode}</td>
                    <td className="py-4 text-xs text-slate-600">{item.value}</td>
                    <td className="py-4 text-xs text-slate-600">{item.origin}</td>
                    <td className="py-4 text-xs text-slate-600">{item.paidDuty}</td>
                    <td className="py-4">
                      {item.status === 'pending' ? (
                        <span className="px-2 py-1 bg-slate-100 text-slate-400 text-[10px] font-bold rounded-lg flex items-center gap-1 w-fit ml-auto">
                          <Clock size={10} />
                          {lang === 'ar' ? 'قيد الانتظار' : 'Pending'}
                        </span>
                      ) : item.status === 'success' ? (
                        <span className="px-2 py-1 bg-success/10 text-success text-[10px] font-bold rounded-lg flex items-center gap-1 w-fit ml-auto">
                          <CheckCircle2 size={10} />
                          {lang === 'ar' ? 'مطابق' : 'Compliant'}
                        </span>
                      ) : item.status === 'warning' ? (
                        <span className="px-2 py-1 bg-warning/10 text-warning text-[10px] font-bold rounded-lg flex items-center gap-1 w-fit ml-auto">
                          <AlertCircle size={10} />
                          {lang === 'ar' ? 'تنبيه' : 'Warning'}
                        </span>
                      ) : item.status === 'danger' ? (
                        <span className="px-2 py-1 bg-danger/10 text-danger text-[10px] font-bold rounded-lg flex items-center gap-1 w-fit ml-auto">
                          <AlertTriangle size={10} />
                          {lang === 'ar' ? 'اشتباه' : 'Suspicion'}
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-danger/10 text-danger text-[10px] font-bold rounded-lg flex items-center gap-1 w-fit ml-auto">
                          <X size={10} />
                          {lang === 'ar' ? 'خطأ' : 'Error'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {results && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
          {aiFeedback && (
            <div className="bg-indigo-50 border border-indigo-100 p-6 rounded-3xl space-y-3 relative group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-indigo-600">
                  <Sparkles size={18} />
                  <h3 className="font-bold text-sm">{lang === 'ar' ? 'تحليل تدبير الذكي' : 'Smart Tadbeer Analysis'}</h3>
                </div>
                <button 
                  onClick={handleCopy}
                  className="p-2 text-indigo-400 hover:text-indigo-600 hover:bg-indigo-100 rounded-xl transition-all"
                  title={lang === 'ar' ? 'نسخ التحليل' : 'Copy Analysis'}
                >
                  {copying ? <CheckCircle size={16} /> : <Paperclip size={16} />}
                </button>
              </div>
              <div className="text-sm text-slate-700 leading-relaxed prose prose-sm max-w-none">
                <Markdown>{aiFeedback}</Markdown>
              </div>
            </div>
          )}
          
          <div className={cn(
            "p-8 rounded-3xl border shadow-sm",
            results.status === 'success' ? "bg-success/5 border-success/20" :
            results.status === 'warning' ? "bg-warning/5 border-warning/20" : "bg-danger/5 border-danger/20"
          )}>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm",
                  results.status === 'success' ? "bg-success text-white" :
                  results.status === 'warning' ? "bg-warning text-white" : "bg-danger text-white"
                )}>
                  {results.status === 'success' ? <CheckCircle size={32} /> : <AlertTriangle size={32} />}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-800">{lang === 'ar' ? 'نتيجة التدقيق الذكي' : 'Smart Audit Result'}</h3>
                  <p className="text-xs text-slate-500">{lang === 'ar' ? 'تم تحليل البيانات ومقارنتها بالتعرفة المحدثة.' : 'Data analyzed and compared with updated tariff.'}</p>
                </div>
              </div>
              <div className="text-center md:text-right">
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{lang === 'ar' ? 'نسبة الانحراف' : 'Deviation %'}</p>
                <p className={cn("text-3xl font-bold", results.status === 'success' ? "text-success" : results.status === 'warning' ? "text-warning" : "text-danger")}>
                  {results.deviation > 0 ? '+' : ''}{results.deviation.toFixed(1)}%
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <div className="bg-white p-4 rounded-2xl border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">{lang === 'ar' ? 'المبلغ المتوقع' : 'Expected Amount'}</p>
                <p className="text-lg font-bold text-slate-700">{results.expected.toLocaleString()} <span className="text-[10px]">{lang === 'ar' ? 'ر.س' : 'SAR'}</span></p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">{lang === 'ar' ? 'المبلغ المدفوع' : 'Paid Amount'}</p>
                <p className="text-lg font-bold text-slate-700">{results.paid.toLocaleString()} <span className="text-[10px]">{lang === 'ar' ? 'ر.س' : 'SAR'}</span></p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">{lang === 'ar' ? 'الفرق (الفائض)' : 'Difference (Overpaid)'}</p>
                <p className={cn("text-lg font-bold", results.diff > 0 ? "text-danger" : "text-success")}>
                  {results.diff.toLocaleString()} <span className="text-[10px]">{lang === 'ar' ? 'ر.س' : 'SAR'}</span>
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-white/50 p-4 rounded-2xl border border-slate-100 flex items-start gap-4">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg shrink-0">
                  <Activity size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800 mb-1">{lang === 'ar' ? 'التشخيص' : 'Diagnosis'}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{results.diagnosis}</p>
                </div>
              </div>
              <div className="bg-white/50 p-4 rounded-2xl border border-slate-100 flex items-start gap-4">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg shrink-0">
                  <Lightbulb size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800 mb-1">{lang === 'ar' ? 'التوصية' : 'Recommendation'}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">{results.recommendation}</p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button className="flex-1 min-w-[200px] bg-white border border-slate-200 text-slate-700 py-3 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                <Download size={16} />
                {lang === 'ar' ? 'تصدير تقرير PDF' : 'Export PDF Report'}
              </button>
              <button 
                onClick={() => {
                  onAsk(lang === 'ar' ? `لدي فرق في الرسوم الجمركية بمبلغ ${results.diff} ريال، كيف يمكنني البدء في إجراءات الاسترداد؟` : `I have a duty difference of ${results.diff} SAR, how can I start the refund procedures?`);
                  onChat();
                }}
                className="flex-1 min-w-[200px] bg-primary text-white py-3 rounded-xl text-xs font-bold hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
              >
                <Gavel size={16} />
                {lang === 'ar' ? 'فتح قضية استرداد' : 'Open Refund Case'}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

// --- Cost Structure Auditor ---
function CostStructureAuditor({ lang, t, onAsk, onChat }: any) {
  const [isAuditing, setIsAuditing] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [formData, setFormData] = useState({
    cif: '',
    freight: '',
    duty: '',
    vat: '',
    broker: '',
    storage: ''
  });

  const handleAudit = () => {
    if (!formData.cif) return;
    setIsAuditing(true);
    
    setTimeout(() => {
      const cif = parseFloat(formData.cif);
      const freight = parseFloat(formData.freight || '0');
      const dutyPaid = parseFloat(formData.duty || '0');
      const vatPaid = parseFloat(formData.vat || '0');
      const brokerPaid = parseFloat(formData.broker || '0');
      const storagePaid = parseFloat(formData.storage || '0');

      // Standard rates
      const expectedDuty = cif * 0.05;
      const expectedVat = (cif + expectedDuty) * 0.05;
      const expectedBroker = cif * 0.03; // 3% average
      const expectedFreightLocal = freight * 0.15; // 15% local margin

      const items = [
        { 
          label: lang === 'ar' ? 'الرسوم الجمركية' : 'Customs Duty', 
          paid: dutyPaid, 
          expected: expectedDuty, 
          status: dutyPaid > expectedDuty ? 'warning' : 'success',
          icon: Receipt
        },
        { 
          label: lang === 'ar' ? 'ضريبة القيمة المضافة' : 'VAT', 
          paid: vatPaid, 
          expected: expectedVat, 
          status: vatPaid > expectedVat ? 'warning' : 'success',
          icon: FileCheck
        },
        { 
          label: lang === 'ar' ? 'عمولة المخلص' : 'Broker Commission', 
          paid: brokerPaid, 
          expected: expectedBroker, 
          status: brokerPaid > expectedBroker * 1.5 ? 'danger' : brokerPaid > expectedBroker ? 'warning' : 'success',
          icon: User
        },
        { 
          label: lang === 'ar' ? 'رسوم التخزين' : 'Storage Fees', 
          paid: storagePaid, 
          expected: 100, // Dummy standard
          status: storagePaid > 200 ? 'danger' : 'success',
          icon: Clock
        }
      ];

      const totalPaid = dutyPaid + vatPaid + brokerPaid + storagePaid;
      const totalExpected = expectedDuty + expectedVat + expectedBroker + 100;
      const totalDiff = totalPaid - totalExpected;

      setResults({
        items,
        totalPaid,
        totalExpected,
        totalDiff,
        transparency: Math.max(0, 100 - (totalDiff / totalExpected) * 100)
      });
      setIsAuditing(false);
    }, 1500);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto space-y-8 pb-12">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-cyan-100 text-cyan-600 rounded-2xl flex items-center justify-center shadow-sm">
            <Coins size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">{t('costAuditor')}</h2>
            <p className="text-xs text-slate-500">{lang === 'ar' ? 'فكك تكاليف الشحنة واكشف المبالغ الزائدة.' : 'Break down shipment costs and reveal overpayments.'}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-4">
            <label className="block text-[10px] font-bold text-slate-400 uppercase px-1">{lang === 'ar' ? 'قيمة البضاعة (CIF)' : 'Goods Value (CIF)'}</label>
            <input type="number" value={formData.cif} onChange={(e) => setFormData({...formData, cif: e.target.value})} className="w-full bg-slate-50 border-slate-100 rounded-xl text-sm" placeholder="0.00" />
          </div>
          <div className="space-y-4">
            <label className="block text-[10px] font-bold text-slate-400 uppercase px-1">{lang === 'ar' ? 'تكلفة الشحن' : 'Freight Cost'}</label>
            <input type="number" value={formData.freight} onChange={(e) => setFormData({...formData, freight: e.target.value})} className="w-full bg-slate-50 border-slate-100 rounded-xl text-sm" placeholder="0.00" />
          </div>
          <div className="space-y-4">
            <label className="block text-[10px] font-bold text-slate-400 uppercase px-1">{lang === 'ar' ? 'الرسوم الجمركية المدفوعة' : 'Duty Paid'}</label>
            <input type="number" value={formData.duty} onChange={(e) => setFormData({...formData, duty: e.target.value})} className="w-full bg-slate-50 border-slate-100 rounded-xl text-sm" placeholder="0.00" />
          </div>
          <div className="space-y-4">
            <label className="block text-[10px] font-bold text-slate-400 uppercase px-1">{lang === 'ar' ? 'الضريبة المضافة المدفوعة' : 'VAT Paid'}</label>
            <input type="number" value={formData.vat} onChange={(e) => setFormData({...formData, vat: e.target.value})} className="w-full bg-slate-50 border-slate-100 rounded-xl text-sm" placeholder="0.00" />
          </div>
          <div className="space-y-4">
            <label className="block text-[10px] font-bold text-slate-400 uppercase px-1">{lang === 'ar' ? 'عمولة المخلص' : 'Broker Commission'}</label>
            <input type="number" value={formData.broker} onChange={(e) => setFormData({...formData, broker: e.target.value})} className="w-full bg-slate-50 border-slate-100 rounded-xl text-sm" placeholder="0.00" />
          </div>
          <div className="space-y-4">
            <label className="block text-[10px] font-bold text-slate-400 uppercase px-1">{lang === 'ar' ? 'رسوم التخزين والمناولة' : 'Storage & Handling'}</label>
            <input type="number" value={formData.storage} onChange={(e) => setFormData({...formData, storage: e.target.value})} className="w-full bg-slate-50 border-slate-100 rounded-xl text-sm" placeholder="0.00" />
          </div>
        </div>

        <button 
          onClick={handleAudit}
          disabled={isAuditing}
          className="w-full mt-8 bg-primary text-white py-4 rounded-2xl font-bold text-sm hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isAuditing ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : <><Search size={18} /> {lang === 'ar' ? 'ابدأ التدقيق التفكيكي' : 'Start Deconstructive Audit'}</>}
        </button>
      </div>

      {results && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                <h3 className="font-bold text-slate-800">{lang === 'ar' ? 'تقرير تفكيك التكاليف' : 'Cost Breakdown Report'}</h3>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">{lang === 'ar' ? 'مؤشر الشفافية' : 'Transparency Score'}</span>
                  <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary flex items-center justify-center">
                    <span className="text-[10px] font-bold text-primary">{results.transparency.toFixed(0)}%</span>
                  </div>
                </div>
              </div>
              <div className="p-0 overflow-x-auto">
                <table className="w-full text-right" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
                  <thead>
                    <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-50">
                      <th className="p-6 text-start">{lang === 'ar' ? 'البند' : 'Item'}</th>
                      <th className="p-6 text-start">{lang === 'ar' ? 'المدفوع' : 'Paid'}</th>
                      <th className="p-6 text-start">{lang === 'ar' ? 'المفترض' : 'Expected'}</th>
                      <th className="p-6 text-start">{lang === 'ar' ? 'الفرق' : 'Diff'}</th>
                      <th className="p-6 text-start">{lang === 'ar' ? 'الحالة' : 'Status'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {results.items.map((item: any, idx: number) => (
                      <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-6">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                              <item.icon size={14} />
                            </div>
                            <span className="text-xs font-bold text-slate-700">{item.label}</span>
                          </div>
                        </td>
                        <td className="p-6 text-xs text-slate-600 font-medium">{item.paid.toLocaleString()}</td>
                        <td className="p-6 text-xs text-slate-400">{item.expected.toLocaleString()}</td>
                        <td className={cn("p-6 text-xs font-bold", item.paid > item.expected ? "text-danger" : "text-success")}>
                          {item.paid > item.expected ? '+' : ''}{(item.paid - item.expected).toLocaleString()}
                        </td>
                        <td className="p-6">
                          <span className={cn(
                            "text-[9px] font-bold px-2 py-1 rounded-full",
                            item.status === 'success' ? "bg-success/10 text-success" :
                            item.status === 'warning' ? "bg-warning/10 text-warning" : "bg-danger/10 text-danger"
                          )}>
                            {item.status === 'success' ? (lang === 'ar' ? 'مطابق' : 'Matched') : (lang === 'ar' ? 'مرتفع' : 'High')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-50/50 font-bold">
                      <td className="p-6 text-sm text-slate-800">{lang === 'ar' ? 'الإجمالي' : 'Total'}</td>
                      <td className="p-6 text-sm text-slate-800">{results.totalPaid.toLocaleString()}</td>
                      <td className="p-6 text-sm text-slate-400">{results.totalExpected.toLocaleString()}</td>
                      <td className={cn("p-6 text-sm", results.totalDiff > 0 ? "text-danger" : "text-success")}>
                        +{results.totalDiff.toLocaleString()}
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
              <h4 className="font-bold text-slate-800 flex items-center gap-2">
                <Lightbulb size={18} className="text-primary" />
                {lang === 'ar' ? 'توصيات التوفير' : 'Savings Recommendations'}
              </h4>
              <div className="space-y-3">
                <div className="p-3 bg-primary/5 rounded-xl border border-primary/10">
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {lang === 'ar' 
                      ? `يمكنك توفير ${results.totalDiff} ريال من خلال التفاوض على عمولة المخلص أو تغيير شركة الشحن.` 
                      : `You can save ${results.totalDiff} SAR by negotiating the broker commission or changing the shipping company.`}
                  </p>
                </div>
                <button 
                  onClick={() => {
                    onAsk(lang === 'ar' ? 'كيف يمكنني التفاوض مع المخلص الجمركي لتقليل العمولة بناءً على تقرير التكاليف؟' : 'How can I negotiate with the customs broker to reduce the commission based on the cost report?');
                    onChat();
                  }}
                  className="w-full py-3 bg-white border border-slate-200 rounded-xl text-[10px] font-bold text-primary hover:bg-primary/5 transition-all flex items-center justify-center gap-2"
                >
                  <MessageSquare size={14} />
                  {lang === 'ar' ? 'استشر حاسبة التفاوض' : 'Consult Negotiation Assistant'}
                </button>
              </div>
            </div>

            <div className="bg-slate-900 p-6 rounded-3xl text-white space-y-4">
              <div className="flex items-center gap-3">
                <TrendingUp size={24} className="text-success" />
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">{lang === 'ar' ? 'التوفير المحتمل' : 'Potential Savings'}</p>
                  <p className="text-2xl font-bold text-success">{((results.totalDiff / results.totalPaid) * 100).toFixed(1)}%</p>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {lang === 'ar' ? 'بناءً على متوسطات السوق، شحنتك الحالية تكلف أكثر من اللازم.' : 'Based on market averages, your current shipment costs more than necessary.'}
              </p>
              <button className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold transition-all">
                {lang === 'ar' ? 'تصدير ملف الاعتراض' : 'Export Objection File'}
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}

// --- Strategic Intelligence Screen ---
function CustomsExpertChallenge({ lang, t }: any) {
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'ai' | 'proficiency' | null>(null);

  const proficiencyQuestions = [
    {
      question: lang === 'ar' ? "ما الهدف الرئيسي من التفتيش الجمركي؟" : "What is the main goal of customs inspection?",
      options: lang === 'ar' ? ["تحصيل الرسوم", "حماية المجتمع", "تسهيل التجارة فقط", "زيادة التفتيش"] : ["Collecting fees", "Protecting society", "Facilitating trade only", "Increasing inspection"],
      correctAnswer: 1,
      explanation: lang === 'ar' ? "يقول جمروك: حماية المجتمع هي أولويتنا القصوى!" : "Jamrook says: Protecting society is our top priority!"
    },
    {
      question: lang === 'ar' ? "ما المقصود بالتصريح الجمركي؟" : "What is meant by customs declaration?",
      options: lang === 'ar' ? ["فاتورة شراء", "مستند يوضح تفاصيل البضائع", "تصريح دخول موظف", "شهادة منشأ"] : ["Purchase invoice", "Document showing goods details", "Employee entry permit", "Certificate of origin"],
      correctAnswer: 1,
      explanation: lang === 'ar' ? "توضح جمروكة: التصريح هو المستند الأساسي الذي يصف بضائعك بدقة." : "Jamrooka explains: The declaration is the primary document that accurately describes your goods."
    },
    {
      question: lang === 'ar' ? "من المسؤول عن دقة البيانات في التصريح الجمركي؟" : "Who is responsible for the accuracy of data in the customs declaration?",
      options: lang === 'ar' ? ["المخلص الجمركي", "المستورد/المصدر", "موظف الجمارك", "شركة الشحن"] : ["Customs broker", "Importer/Exporter", "Customs officer", "Shipping company"],
      correctAnswer: 1,
      explanation: lang === 'ar' ? "يؤكد جمروك: صاحب البضاعة (المستورد أو المصدر) هو المسؤول قانوناً عن صحة البيانات." : "Jamrook confirms: The owner of the goods (importer or exporter) is legally responsible for the accuracy of the data."
    },
    {
      question: lang === 'ar' ? "ما هي البضائع الممنوعة؟" : "What are prohibited goods?",
      options: lang === 'ar' ? ["التي تحتاج تصريح", "التي لا يسمح بدخولها نهائياً", "التي عليها رسوم عالية", "التي تأتي من الخارج"] : ["Those that need a permit", "Those that are strictly not allowed entry", "Those with high fees", "Those coming from abroad"],
      correctAnswer: 1,
      explanation: lang === 'ar' ? "تحذر جمروكة: البضائع الممنوعة هي التي يحظر القانون دخولها لحماية الوطن." : "Jamrooka warns: Prohibited goods are those whose entry is forbidden by law to protect the country."
    },
    {
      question: lang === 'ar' ? "ما المقصود بالبضائع المقيدة؟" : "What is meant by restricted goods?",
      options: lang === 'ar' ? ["بضائع رخيصة", "تحتاج موافقة جهة مختصة", "بضائع تالفة", "بضائع معفاة"] : ["Cheap goods", "Need approval from a competent authority", "Damaged goods", "Exempted goods"],
      correctAnswer: 1,
      explanation: lang === 'ar' ? "يقول جمروك: البضائع المقيدة مسموحة ولكن بشرط الحصول على موافقة الجهات المعنية." : "Jamrook says: Restricted goods are allowed but subject to obtaining approval from the relevant authorities."
    },
    {
      question: lang === 'ar' ? "ماذا تفعل عند الاشتباه في شحنة ما؟" : "What to do in case of suspicion in a shipment?",
      options: lang === 'ar' ? ["إطلاق سراحها", "تحويل للتفتيش اليدوي", "إهمالها", "طلب رشوة"] : ["Release it", "Refer to manual inspection", "Ignore it", "Ask for a bribe"],
      correctAnswer: 1,
      explanation: lang === 'ar' ? "تؤكد جمروكة: عند الاشتباه، نقوم فوراً بالتحويل للتفتيش اليدوي الدقيق." : "Jamrooka confirms: In case of suspicion, we immediately refer to thorough manual inspection."
    },
    {
      question: lang === 'ar' ? "ما وظيفة جهاز الأشعة في المنافذ الجمركية؟" : "What is the function of the X-ray machine in customs ports?",
      options: lang === 'ar' ? ["تصوير المسافرين", "فحص الأمتعة دون فتحها", "قياس الوزن", "توليد الكهرباء"] : ["Photographing travelers", "Inspecting luggage without opening it", "Measuring weight", "Generating electricity"],
      correctAnswer: 1,
      explanation: lang === 'ar' ? "يوضح جمروك: جهاز الأشعة يساعدنا على رؤية ما بداخل الطرود دون الحاجة لفتحها." : "Jamrook explains: The X-ray machine helps us see what's inside the packages without needing to open them."
    },
    {
      question: lang === 'ar' ? "ما هي الضبطية الجمركية؟" : "What is a customs seizure?",
      options: lang === 'ar' ? ["مكافأة للموظف", "إجراء عند اكتشاف مخالفة", "ترقية وظيفية", "اجتماع إداري"] : ["Bonus for the employee", "An action taken upon discovering a violation", "Job promotion", "Administrative meeting"],
      correctAnswer: 1,
      explanation: lang === 'ar' ? "تقول جمروكة: الضبطية هي الإجراء القانوني الذي نتخذه عند ضبط بضائع مخالفة." : "Jamrooka says: Seizure is the legal action we take when discovering violating goods."
    },
    {
      question: lang === 'ar' ? "ما الهدف من إدارة المخاطر الجمركية؟" : "What is the goal of customs risk management?",
      options: lang === 'ar' ? ["زيادة العمل", "تحديد الحالات الخطرة", "إلغاء التفتيش", "تأخير المعاملات"] : ["Increasing work", "Identifying dangerous cases", "Cancelling inspection", "Delaying transactions"],
      correctAnswer: 1,
      explanation: lang === 'ar' ? "يشرح جمروك: إدارة المخاطر تساعدنا على التركيز على الشحنات عالية الخطورة وتسهيل التجارة المشروعة." : "Jamrook explains: Risk management helps us focus on high-risk shipments and facilitate legitimate trade."
    },
    {
      question: lang === 'ar' ? "ما هو التهريب الجمركي؟" : "What is customs smuggling?",
      options: lang === 'ar' ? ["التجارة الدولية", "إدخال بضائع بشكل غير قانوني", "دفع الرسوم", "التصدير القانوني"] : ["International trade", "Entering goods illegally", "Paying fees", "Legal export"],
      correctAnswer: 1,
      explanation: lang === 'ar' ? "تحذر جمروكة: التهريب هو محاولة إدخال البضائع بطرق غير مشروعة للتهرب من الرسوم أو القيود." : "Jamrooka warns: Smuggling is the attempt to enter goods through illegal means to evade fees or restrictions."
    }
  ];

  const startChallenge = async (selectedMode: 'ai' | 'proficiency') => {
    setMode(selectedMode);
    setLoading(true);
    setCurrentIndex(0);
    setScore(0);
    setShowResult(false);
    setSelectedOption(null);
    setIsAnswered(false);

    if (selectedMode === 'ai') {
      const data = await get_customs_challenge(lang);
      setQuestions(data);
    } else {
      setQuestions(proficiencyQuestions);
    }
    setLoading(false);
  };

  const handleAnswer = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);
    if (index === questions[currentIndex].correctAnswer) {
      setScore(prev => prev + 1);
    }
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setShowResult(true);
    }
  };

  if (!mode && !loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-8 py-10">
        <div className="text-center space-y-4">
          <div className="flex justify-center gap-6">
            <motion.div 
              initial={{ scale: 0 }} animate={{ scale: 1 }}
              className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center border-4 border-blue-200 shadow-xl"
            >
              <span className="text-4xl">👨‍✈️</span>
            </motion.div>
            <motion.div 
              initial={{ scale: 0 }} animate={{ scale: 1, transition: { delay: 0.2 } }}
              className="w-24 h-24 bg-pink-100 rounded-full flex items-center justify-center border-4 border-pink-200 shadow-xl"
            >
              <span className="text-4xl">👩‍✈️</span>
            </motion.div>
          </div>
          <h2 className="text-3xl font-black text-slate-800">{lang === 'ar' ? 'مرحباً بكم في تحدي جمروك وجمروكة' : 'Welcome to Jamrook & Jamrooka Challenge'}</h2>
          <p className="text-slate-500 font-medium">{lang === 'ar' ? 'اختر نوع التحدي الذي ترغب في خوضه اليوم' : 'Choose the type of challenge you want to take today'}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button 
            onClick={() => startChallenge('proficiency')}
            className="group p-8 bg-white rounded-3xl border-2 border-slate-100 hover:border-primary hover:shadow-2xl transition-all text-right space-y-4"
          >
            <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <FileSearch size={28} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800">{lang === 'ar' ? 'اختبار كفاءة المعرفة' : 'Knowledge Proficiency Test'}</h3>
              <p className="text-sm text-slate-500 mt-2">{lang === 'ar' ? '10 أسئلة أساسية من بنك الأسئلة المعتمد' : '10 core questions from the approved question bank'}</p>
            </div>
          </button>

          <button 
            onClick={() => startChallenge('ai')}
            className="group p-8 bg-white rounded-3xl border-2 border-slate-100 hover:border-yellow-500 hover:shadow-2xl transition-all text-right space-y-4"
          >
            <div className="w-14 h-14 bg-yellow-50 text-yellow-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <Brain size={28} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800">{lang === 'ar' ? 'تحدي الذكاء الاصطناعي' : 'AI Expert Challenge'}</h3>
              <p className="text-sm text-slate-500 mt-2">{lang === 'ar' ? 'أسئلة متجددة يتم توليدها فورياً بواسطة الذكاء الاصطناعي' : 'Dynamic questions generated instantly by AI'}</p>
            </div>
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
        <p className="text-slate-500 font-bold animate-pulse">{lang === 'ar' ? 'جاري تحضير التحدي...' : 'Preparing the challenge...'}</p>
      </div>
    );
  }

  if (showResult) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-xl mx-auto bg-white p-8 rounded-3xl shadow-xl border border-slate-100 text-center space-y-6">
        <div className="flex justify-center -space-x-4 mb-4">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center border-2 border-white shadow-lg z-10">
            <span className="text-2xl">👨‍✈️</span>
          </div>
          <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center border-2 border-white shadow-lg">
            <span className="text-2xl">👩‍✈️</span>
          </div>
        </div>
        <div className="w-20 h-20 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto">
          <Trophy size={40} />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-800">{lang === 'ar' ? 'اكتمل التحدي!' : 'Challenge Completed!'}</h2>
          <p className="text-slate-500">{lang === 'ar' ? `لقد حصلت على ${score} من أصل ${questions.length}` : `You scored ${score} out of ${questions.length}`}</p>
          <div className="mt-4 p-4 bg-slate-50 rounded-2xl">
            <p className="text-sm font-bold text-slate-700">
              {score === questions.length 
                ? (lang === 'ar' ? 'ممتاز! أنت خبير جمركي حقيقي!' : 'Excellent! You are a true customs expert!')
                : score > questions.length / 2 
                  ? (lang === 'ar' ? 'أداء جيد جداً! استمر في التعلم' : 'Very good performance! Keep learning')
                  : (lang === 'ar' ? 'لا بأس، حاول مرة أخرى لتعزيز معرفتك' : 'Not bad, try again to enhance your knowledge')}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 pt-4">
          <button 
            onClick={() => setMode(null)}
            className="bg-slate-100 text-slate-700 py-4 rounded-2xl font-bold hover:bg-slate-200 transition-all"
          >
            {lang === 'ar' ? 'القائمة الرئيسية' : 'Main Menu'}
          </button>
          <button 
            onClick={() => startChallenge(mode!)}
            className="bg-primary text-white py-4 rounded-2xl font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all"
          >
            {lang === 'ar' ? 'إعادة المحاولة' : 'Try Again'}
          </button>
        </div>
      </motion.div>
    );
  }

  const currentQuestion = questions[currentIndex];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center border-2 border-white shadow-sm z-10">
              <span className="text-lg">👨‍✈️</span>
            </div>
            <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
              <span className="text-lg">👩‍✈️</span>
            </div>
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {mode === 'proficiency' ? (lang === 'ar' ? 'اختبار كفاءة المعرفة' : 'Knowledge Proficiency Test') : (lang === 'ar' ? 'تحدي الذكاء الاصطناعي' : 'AI Expert Challenge')}
            </h2>
            <p className="text-xs text-slate-400 font-medium">{lang === 'ar' ? `السؤال ${currentIndex + 1} من ${questions.length}` : `Question ${currentIndex + 1} of ${questions.length}`}</p>
          </div>
        </div>
        <div className="bg-slate-100 px-4 py-1.5 rounded-full text-xs font-bold text-slate-600">
          {lang === 'ar' ? `النتيجة: ${score}` : `Score: ${score}`}
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl"></div>
        
        <h3 className="text-lg font-bold text-slate-800 leading-relaxed relative z-10">{currentQuestion.question}</h3>
        
        <div className="grid grid-cols-1 gap-4 relative z-10">
          {currentQuestion.options.map((option: string, idx: number) => {
            let variant = "border-slate-100 hover:border-primary/30 hover:bg-slate-50";
            if (isAnswered) {
              if (idx === currentQuestion.correctAnswer) variant = "border-success bg-success/5 text-success";
              else if (idx === selectedOption) variant = "border-danger bg-danger/5 text-danger";
              else variant = "border-slate-100 opacity-50";
            }

            return (
              <button
                key={idx}
                onClick={() => handleAnswer(idx)}
                disabled={isAnswered}
                className={cn(
                  "p-4 rounded-2xl border-2 text-right transition-all font-medium flex items-center justify-between group",
                  variant
                )}
              >
                <span className="text-sm">{option}</span>
                {isAnswered && idx === currentQuestion.correctAnswer && <CheckCircle size={18} />}
                {isAnswered && idx === selectedOption && idx !== currentQuestion.correctAnswer && <X size={18} />}
              </button>
            );
          })}
        </div>

        <AnimatePresence>
          {isAnswered && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }} 
              animate={{ opacity: 1, height: 'auto' }}
              className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm">
                  <span className="text-lg">{currentIndex % 2 === 0 ? '👨‍✈️' : '👩‍✈️'}</span>
                </div>
                <div className="flex items-center gap-2 text-indigo-600">
                  <Info size={16} />
                  <span className="text-xs font-bold uppercase tracking-wider">{lang === 'ar' ? 'توضيح جمروك وجمروكة' : 'Jamrook & Jamrooka Explanation'}</span>
                </div>
              </div>
              <p className="text-xs text-indigo-900 leading-relaxed font-medium">{currentQuestion.explanation}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {isAnswered && (
          <button 
            onClick={nextQuestion}
            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2 shadow-xl"
          >
            {currentIndex < questions.length - 1 ? (lang === 'ar' ? 'السؤال التالي' : 'Next Question') : (lang === 'ar' ? 'عرض النتيجة' : 'Show Result')}
            {lang === 'ar' ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
          </button>
        )}
      </div>
    </motion.div>
  );
}

function StrategicIntelligence({ lang, t, onAsk, onChat }: any) {
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchRecommendations = async () => {
    setIsLoading(true);
    try {
      const data = await get_strategic_recommendations(lang);
      setRecommendations(data.recommendations);
    } catch (error) {
      console.error("Failed to fetch recommendations:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, [lang]);

  const strategicInsights = [
    { title: lang === 'ar' ? 'تحليل SWOT الاستراتيجي' : 'Strategic SWOT Analysis', icon: Target, color: 'text-primary', bg: 'bg-primary/10' },
    { title: lang === 'ar' ? 'توقعات التوجهات المستقبلية' : 'Future Trends Forecast', icon: TrendingUp, color: 'text-success', bg: 'bg-success/10' },
    { title: lang === 'ar' ? 'تحسين سلاسل الإمداد' : 'Supply Chain Optimization', icon: Globe, color: 'text-warning', bg: 'bg-warning/10' },
    { title: lang === 'ar' ? 'إدارة المخاطر الاستباقية' : 'Proactive Risk Management', icon: ShieldCheck, color: 'text-danger', bg: 'bg-danger/10' }
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-8">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-8 items-center">
        <div className="w-24 h-24 bg-primary/10 text-primary rounded-2xl flex items-center justify-center shrink-0">
          <Target size={48} />
        </div>
        <div className="space-y-2 text-center md:text-right flex-1">
          <h2 className="text-2xl font-bold text-slate-800">{lang === 'ar' ? 'الذكاء الاستراتيجي المتقدم' : 'Advanced Strategic Intelligence'}</h2>
          <p className="text-slate-500 leading-relaxed">
            {lang === 'ar' ? 'تحليلات عميقة وتوقعات استراتيجية لدعم اتخاذ القرار وتحسين الأداء المؤسسي.' : 'Deep analytics and strategic forecasts to support decision-making and improve institutional performance.'}
          </p>
        </div>
        <button 
          onClick={fetchRecommendations}
          disabled={isLoading}
          className="p-4 bg-slate-50 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-2xl transition-all disabled:opacity-50"
          title={lang === 'ar' ? 'تحديث التوصيات' : 'Refresh Recommendations'}
        >
          <RefreshCw size={24} className={isLoading ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {strategicInsights.map((insight, i) => (
          <button 
            key={i}
            onClick={() => {
              onAsk(lang === 'ar' ? `قدم لي ${insight.title} لقطاع الجمارك.` : `Provide me with ${insight.title} for the customs sector.`);
              onChat();
            }}
            className="bg-white p-6 rounded-3xl border border-slate-100 hover:border-primary/30 hover:shadow-md transition-all space-y-4 text-center group"
          >
            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mx-auto transition-all group-hover:scale-110", insight.bg, insight.color)}>
              <insight.icon size={24} />
            </div>
            <h3 className="font-bold text-slate-800 text-sm">{insight.title}</h3>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <Activity size={20} className="text-primary" />
            {lang === 'ar' ? 'مؤشرات الأداء الاستراتيجية' : 'Strategic Performance Indicators'}
          </h3>
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-600">{lang === 'ar' ? 'كفاءة التخليص الجمركي' : 'Customs Clearance Efficiency'}</span>
                <span className="text-primary">94%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: '94%' }} className="h-full bg-primary" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-600">{lang === 'ar' ? 'دقة كشف المخالفات' : 'Violation Detection Accuracy'}</span>
                <span className="text-success">88%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: '88%' }} className="h-full bg-success" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-600">{lang === 'ar' ? 'معدل رضا المتعاملين' : 'Customer Satisfaction Rate'}</span>
                <span className="text-warning">91%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: '91%' }} className="h-full bg-warning" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 p-8 rounded-3xl text-white space-y-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-3xl -mr-16 -mt-16 group-hover:bg-primary/30 transition-all"></div>
            <h3 className="font-bold flex items-center gap-2 relative z-10">
              <Sparkles size={20} className="text-primary" />
              {lang === 'ar' ? 'توصيات استراتيجية مدعومة بالذكاء الاصطناعي' : 'AI-Powered Strategic Recommendations'}
            </h3>
            
            <div className="space-y-4 relative z-10">
              {isLoading ? (
                <div className="space-y-3 py-4">
                  <div className="h-4 bg-white/10 rounded-full animate-pulse w-3/4" />
                  <div className="h-4 bg-white/10 rounded-full animate-pulse w-1/2" />
                  <div className="h-4 bg-white/10 rounded-full animate-pulse w-2/3" />
                </div>
              ) : recommendations.length > 0 ? (
                recommendations.map((rec, i) => (
                  <div key={i} className="p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-all space-y-2 group/item">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-bold text-white group-hover/item:text-primary transition-colors">{rec.title}</h4>
                      <span className={cn(
                        "text-[8px] px-2 py-0.5 rounded-full font-bold uppercase",
                        rec.priority === 'high' ? "bg-danger/20 text-danger" :
                        rec.priority === 'medium' ? "bg-warning/20 text-warning" : "bg-success/20 text-success"
                      )}>
                        {rec.priority}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-relaxed">{rec.description}</p>
                    <div className="pt-2 flex items-center justify-between">
                      <span className="text-[9px] text-slate-500 italic">{rec.impact}</span>
                      <button 
                        onClick={() => {
                          onAsk(lang === 'ar' ? `أعطني خطة عمل لتنفيذ التوصية: ${rec.title}` : `Give me an action plan to implement the recommendation: ${rec.title}`);
                          onChat();
                        }}
                        className="text-[9px] font-bold text-primary hover:underline"
                      >
                        {lang === 'ar' ? 'خطة العمل' : 'Action Plan'}
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 leading-relaxed">
                  {lang === 'ar' 
                    ? 'بناءً على تحليل البيانات الأخيرة، يوصى بتعزيز الرقابة على المسار البري الشمالي نظراً لزيادة طفيفة في محاولات التهرب الضريبي المرصودة.' 
                    : 'Based on recent data analysis, it is recommended to enhance control on the northern land route due to a slight increase in observed tax evasion attempts.'}
                </p>
              )}
            </div>

            {!isLoading && recommendations.length === 0 && (
              <button 
                onClick={fetchRecommendations}
                className="w-full py-3 bg-primary text-white rounded-xl text-[10px] font-bold hover:bg-primary/90 transition-all relative z-10"
              >
                {lang === 'ar' ? 'تفعيل التوصيات الذكية' : 'Activate Smart Recommendations'}
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// --- Instant Reports Screen ---
function InstantReports({ lang, t }: any) {
  const reports = [
    { title: lang === 'ar' ? 'تقرير الأداء اليومي' : 'Daily Performance Report', date: '22 Mar 2026', type: 'PDF' },
    { title: lang === 'ar' ? 'تحليل المخاطر الأسبوعي' : 'Weekly Risk Analysis', date: '20 Mar 2026', type: 'Excel' },
    { title: lang === 'ar' ? 'إحصائيات الإيرادات الشهرية' : 'Monthly Revenue Statistics', date: '01 Mar 2026', type: 'PDF' },
    { title: lang === 'ar' ? 'تقرير الامتثال المؤسسي' : 'Institutional Compliance Report', date: '15 Feb 2026', type: 'PDF' }
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-8">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-8 items-center">
        <div className="w-24 h-24 bg-primary/10 text-primary rounded-2xl flex items-center justify-center shrink-0">
          <BarChart3 size={48} />
        </div>
        <div className="space-y-2 text-center md:text-right flex-1">
          <h2 className="text-2xl font-bold text-slate-800">{lang === 'ar' ? 'مركز التقارير الفورية' : 'Instant Reports Center'}</h2>
          <p className="text-slate-500 leading-relaxed">
            {lang === 'ar' ? 'تقارير تحليلية دقيقة يتم إنشاؤها فورياً بناءً على أحدث البيانات المتاحة.' : 'Accurate analytical reports generated instantly based on the latest available data.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
              <h3 className="font-bold text-slate-800">{lang === 'ar' ? 'التقارير المتاحة' : 'Available Reports'}</h3>
              <button className="text-xs font-bold text-primary hover:underline">{lang === 'ar' ? 'تحديث الكل' : 'Refresh All'}</button>
            </div>
            <div className="divide-y divide-slate-50">
              {reports.map((report, i) => (
                <div key={i} className="p-4 hover:bg-slate-50 transition-all flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-100 text-slate-400 rounded-xl flex items-center justify-center group-hover:bg-primary/10 group-hover:text-primary transition-all">
                      <FileText size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{report.title}</p>
                      <p className="text-[10px] text-slate-400">{report.date} • {report.type}</p>
                    </div>
                  </div>
                  <button className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg transition-all">
                    <Download size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
            <h4 className="font-bold text-slate-800 flex items-center gap-2">
              <PieChart size={18} className="text-primary" />
              {lang === 'ar' ? 'توزيع المخاطر' : 'Risk Distribution'}
            </h4>
            <div className="aspect-square bg-slate-50 rounded-2xl flex items-center justify-center">
              {/* Placeholder for a chart */}
              <div className="relative w-32 h-32 rounded-full border-[12px] border-primary border-r-success border-b-warning border-l-danger">
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Live Data</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary"></div>
                <span className="text-[10px] text-slate-500">Low</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-success"></div>
                <span className="text-[10px] text-slate-500">Normal</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-warning"></div>
                <span className="text-[10px] text-slate-500">Medium</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-danger"></div>
                <span className="text-[10px] text-slate-500">High</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
