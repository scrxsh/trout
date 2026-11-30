import {
  SocialAuthorityItem,
  SocialPost,
  SocialTrendItem,
} from './social.model';

export const INITIAL_SOCIAL_POSTS: SocialPost[] = [
  {
    id: 'post-1',
    authorName: 'Epidemiología Chiquinquirá',
    handle: '@salud_chiquinquira',
    timestamp: '15 min',
    verified: true,
    avatarIcon: 'medical_services',
    avatarClass:
      'w-11 h-11 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0',
    badge: 'Alerta Crítica',
    badgeClass:
      'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-secondary-container text-on-secondary-container shrink-0',
    criticalBorder: true,
    category: 'Vigilancia Epidemiológica',
    isFollowingAuthor: true,
    isCriticalAlert: true,
    content:
      'Aumento de consultas respiratorias agudas en el cuadrante céntrico. Se recomienda uso de tapabocas en salas de espera y centros educativos. #PicoRespiratorioIRA #UrgenciasChiquinquira',
    commentsCount: 42,
    repostsCount: 128,
    likesCount: 356,
    viewsLabel: '3.4k',
    liked: true,
    bookmarked: false,
    alertAttachment: {
      badge: 'Reporte Georreferenciado',
      title: 'Casos reportados: +84 activos',
      subtitle: 'Cuadrante Carrera 9 a 14 · Estado: Atención prioritaria',
      actionRoute: '/geo',
    },
  },
  {
    id: 'post-2',
    authorName: 'Dra. Camila Lozano',
    handle: '@camila_pediatria',
    timestamp: '1 h',
    verified: true,
    avatarInitials: 'CL',
    badge: 'Prevención',
    category: 'Campaña de Prevención',
    isFollowingAuthor: false,
    isCriticalAlert: false,
    content:
      'Recordatorio semanal para revisar patios, canales y tanques bajos tras las lluvias recientes. #ControlVectoresDengue',
    commentsCount: 19,
    repostsCount: 45,
    likesCount: 189,
    viewsLabel: '1.8k',
    liked: false,
    bookmarked: false,
    poll: {
      question: '¿Hiciste inspección de aguas estancadas esta semana?',
      remainingText: 'Quedan 8 horas',
      options: [
        { id: 'yes', label: 'Sí, en casa y vecindario', votes: 389 },
        { id: 'no', label: 'Aún no', votes: 151 },
      ],
    },
  },
  {
    id: 'post-3',
    authorName: 'Hospital Regional Chiquinquirá',
    handle: '@hosp_chiquinquira',
    timestamp: '3 h',
    verified: true,
    avatarIcon: 'vaccines',
    avatarClass:
      'w-11 h-11 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center shrink-0',
    badge: 'Jornada Abierta',
    badgeClass:
      'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-primary text-on-primary shrink-0',
    category: 'Jornada Comunitaria',
    isFollowingAuthor: true,
    isCriticalAlert: false,
    content:
      'Acércate este sábado al punto extramural del Parque Julio Flórez para completar esquemas de vacunación familiar. #ParqueJulioFlorez',
    commentsCount: 31,
    repostsCount: 94,
    likesCount: 412,
    viewsLabel: '4.1k',
    liked: false,
    bookmarked: true,
    campaignBanner: {
      eyebrow: 'Atención Prioritaria',
      title: 'Jornada de Inmunización Territorial',
      subtitle: 'Vacunas influenza, tétano y cuadro básico completo',
    },
  },
];

export const INITIAL_SOCIAL_TRENDS: SocialTrendItem[] = [
  {
    tag: '#PicoRespiratorioIRA',
    category: 'Vigilancia Epidemiológica',
    statusBadge: 'Crítico',
    volumeLabel: '1,248 reportes en Boyacá',
  },
  {
    tag: '#UrgenciasChiquinquira',
    category: 'Centro de Salud La Pola',
    statusBadge: '88% Capacidad',
    volumeLabel: '856 interacciones hoy',
  },
  {
    tag: '#ControlVectoresDengue',
    category: 'Campaña de Prevención',
    volumeLabel: '410 publicaciones',
  },
  {
    tag: '#ParqueJulioFlorez',
    category: 'Jornada Comunitaria',
    volumeLabel: '320 menciones',
  },
];

export const INITIAL_SOCIAL_AUTHORITIES: SocialAuthorityItem[] = [
  {
    id: 'sivigila',
    initials: 'SV',
    name: 'SIVIGILA Boyacá',
    handle: '@sivigila_boyaca',
    verified: true,
    following: false,
  },
  {
    id: 'cruz-roja',
    initials: 'CR',
    name: 'Cruz Roja Boyacá',
    handle: '@cruzrojaboyaca',
    verified: true,
    following: true,
  },
];
