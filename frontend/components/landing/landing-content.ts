import { BarChart3, CalendarCheck2, CalendarClock, ClipboardCheck, Layers3, MessageSquareMore, ShieldCheck, Sparkles, Users, type LucideIcon } from "lucide-react";

export type IconContent = { title: string; description: string; icon: LucideIcon };
export const primaryCtaLabel = "Ücretsiz başlayın";

export const navigationItems = [
  { label: "Özellikler", href: "#features" },
  { label: "Ürün", href: "#product" },
  { label: "Nasıl çalışır?", href: "#how-it-works" },
  { label: "Sık sorulanlar", href: "#faq" },
];

export const trustItems: IconContent[] = [
  { title: "Rol bazlı erişim", description: "Her ekip üyesi yalnızca sorumluluğundaki akışı görür.", icon: ShieldCheck },
  { title: "Merkezi planlama", description: "Vardiya, nöbet ve izin aynı çalışma alanında buluşur.", icon: Layers3 },
  { title: "Talep görünürlüğü", description: "Uygunluk ve değişim talepleri planın yanında kalır.", icon: ClipboardCheck },
  { title: "Ekip iletişimi", description: "Plan değişiklikleri doğru kişilere bağlamıyla ulaşır.", icon: MessageSquareMore },
];

export const featureItems: IconContent[] = [
  { title: "Planı tek bakışta yönetin", description: "Birim kapasitesini, vardiya dağılımını ve açık ihtiyaçları aynı sakin çalışma yüzeyinde değerlendirin.", icon: CalendarClock },
  { title: "Çakışmaları erken görün", description: "Uygunluk, izin ve görev kurallarını plan ekiple paylaşılmadan önce birlikte kontrol edin.", icon: ShieldCheck },
  { title: "Adil dağılımı izleyin", description: "Çalışma yükünü ekip ve birim düzeyinde görünür kılarak kararları ortak veriye dayandırın.", icon: Users },
  { title: "Talepleri akışta tutun", description: "İzin, uygunluk ve vardiya değişim taleplerini e-posta zincirlerinden çıkarın.", icon: CalendarCheck2 },
  { title: "Operasyonu okuyun", description: "Planlanan saatleri, açık vardiyaları ve birim yoğunluğunu anlamlı göstergelerle takip edin.", icon: BarChart3 },
  { title: "Ekibi aynı ritimde tutun", description: "Duyuru ve değişiklikleri vardiya bağlamında paylaşarak bilgi kaybını azaltın.", icon: Sparkles },
];

export const processSteps: IconContent[] = [
  { title: "Talepleri toplayın", description: "Personel uygunluk, izin ve değişim taleplerini kendi ekranından iletsin.", icon: ClipboardCheck },
  { title: "Planı oluşturun", description: "Kapasiteyi, kuralları ve ekip tercihlerini tek görünümde değerlendirerek planlayın.", icon: CalendarClock },
  { title: "Ekiple paylaşın", description: "Onaylanan programı yayımlayın; değişiklikleri ve görevleri doğru kişilere ulaştırın.", icon: MessageSquareMore },
];

export const scheduleDays = [
  { day: "Pzt", date: "12", active: false }, { day: "Sal", date: "13", active: false },
  { day: "Çar", date: "14", active: true }, { day: "Per", date: "15", active: false },
  { day: "Cum", date: "16", active: false }, { day: "Cmt", date: "17", active: false },
  { day: "Paz", date: "18", active: false },
];

export const scheduleItems = [
  { time: "08:00", endTime: "16:00", title: "Gündüz vardiyası", unit: "Acil Servis", status: "Planlandı", tone: "primary" as const },
  { time: "16:00", endTime: "20:00", title: "Devir ve ekip toplantısı", unit: "Toplantı Odası 2", status: "Ekip", tone: "accent" as const },
  { time: "20:00", endTime: "08:00", title: "Gece nöbeti", unit: "Yoğun Bakım", status: "Nöbet", tone: "success" as const },
];

export const faqItems = [
  { question: "MediPlan hangi ekipler için uygun?", answer: "Vardiya, nöbet ve izin planlayan hastane birimleri ile çok disiplinli sağlık ekipleri için tasarlanmıştır." },
  { question: "Mevcut çalışma düzenimize uyarlanabilir mi?", answer: "Birimler, roller, vardiya tipleri ve planlama kuralları kurumun çalışma düzenine göre yapılandırılabilir." },
  { question: "Personel kendi taleplerini iletebilir mi?", answer: "Evet. Personel uygunluk, izin ve vardiya değişim taleplerini kendi ekranından iletebilir ve durumunu takip edebilir." },
  { question: "Başlamak için teknik kurulum gerekir mi?", answer: "Hayır. Kurum bilgileri, birimler ve ekip üyeleri tanımlandıktan sonra planlama akışı kullanılabilir." },
];
