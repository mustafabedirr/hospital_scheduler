import { BarChart3, Building2, CalendarCheck2, CalendarDays, Cloud, Headphones, LockKeyhole, MessageSquareMore, ShieldCheck, Sparkles, UserPlus, Users, WandSparkles, type LucideIcon } from "lucide-react";

export type IconContent = { title: string; description: string; icon: LucideIcon };
export const navigationItems = [{ label: "Özellikler", href: "#features" }, { label: "Ürün", href: "#product" }, { label: "Nasıl çalışır?", href: "#how-it-works" }, { label: "Sık sorulanlar", href: "#faq" }];
export const heroPreviewItems = [
  { src: "/images/hero-schedule-board-v7.svg", alt: "MediPlan vardiya planı genel görünümü", title: "Vardiya planı", width: 440, height: 350 },
  { src: "/images/hero-preview-chat.png", alt: "MediPlan ekip iletişimi ekranı", title: "Ekip iletişimi", width: 1536, height: 1024 },
  { src: "/images/hero-preview-analytics.png", alt: "MediPlan analiz paneli", title: "Operasyon analizi", width: 1536, height: 1024 },
  { src: "/images/hero-preview-swap.png", alt: "MediPlan vardiya değişim ekranı", title: "Vardiya değişimi", width: 1536, height: 1024 },
];
export const trustItems: IconContent[] = [
  { title: "KVKK odaklı", description: "Hassas ekip verileri için güvenli çalışma düzeni.", icon: LockKeyhole },
  { title: "Bulut tabanlı", description: "Yetkili ekipler için her yerden kontrollü erişim.", icon: Cloud },
  { title: "Ekip desteği", description: "Kurulumdan günlük kullanıma kadar yanınızdayız.", icon: Headphones },
  { title: "Sürekli gelişen", description: "Saha ihtiyaçlarına göre gelişen ürün deneyimi.", icon: Sparkles },
];
export const featureItems: IconContent[] = [
  { title: "Planlama süresini kısaltın", description: "Saatler süren vardiya hazırlığını ortak kurallar ve otomatik kontrollerle hızlandırın.", icon: WandSparkles },
  { title: "Adil dağılımı görünür kılın", description: "Nöbet, izin ve çalışma yükünü ekip genelinde şeffaf biçimde değerlendirin.", icon: Users },
  { title: "Çakışmaları erken yakalayın", description: "Uygunluk ve görev kurallarını plan yayımlanmadan önce kontrol edin.", icon: ShieldCheck },
  { title: "Operasyonu veriden okuyun", description: "Çalışma saatlerini, birim yükünü ve planlama dengesini tek bakışta izleyin.", icon: BarChart3 },
  { title: "Ekibi aynı akışta tutun", description: "Duyuru, vardiya değişimi ve ekip mesajlarını bağlamından koparmadan yönetin.", icon: MessageSquareMore },
  { title: "Değişiklikleri kolay yönetin", description: "İzin ve vardiya taleplerini net durumlarla takip edip doğru kişiye yönlendirin.", icon: CalendarCheck2 },
];
export const processSteps: IconContent[] = [
  { title: "Kurumu oluşturun", description: "Yönetici hesabınızı açın, kurum ve birim yapınızı tanımlayın.", icon: Building2 },
  { title: "Ekibi davet edin", description: "Personeli rolleri ve çalışma tercihleriyle güvenli biçimde sisteme alın.", icon: UserPlus },
  { title: "Planlamaya başlayın", description: "Vardiya, nöbet ve izin akışlarını tek çalışma alanından yönetin.", icon: CalendarDays },
];
export const faqItems = [
  { question: "MediPlan hangi ekipler için uygun?", answer: "Vardiya, nöbet ve izin planlayan hastane birimleri ile çok disiplinli sağlık ekipleri için tasarlanmıştır." },
  { question: "Mevcut çalışma düzenimize uyarlanabilir mi?", answer: "Birimler, roller, vardiya tipleri ve planlama kuralları kurumun çalışma düzenine göre yapılandırılabilir." },
  { question: "Personel kendi taleplerini iletebilir mi?", answer: "Evet. Personel uygunluk, izin ve vardiya değişim taleplerini kendi ekranından iletebilir ve durumunu takip edebilir." },
  { question: "Başlamak için teknik kurulum gerekir mi?", answer: "Hayır. Bulut tabanlı yapı sayesinde kurum bilgileri ve ekip tanımları tamamlandıktan sonra kullanıma başlanabilir." },
];
