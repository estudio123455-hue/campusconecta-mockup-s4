export interface CampusEvent {
  id: string;
  categoryEs: string;
  categoryEn: string;
  dateLabelEs: string;
  dateLabelEn: string;
  timeRange: string;
  locationEs: string;
  locationEn: string;
  titleEs: string;
  titleEn: string;
  summaryEs: string;
  summaryEn: string;
  speaker: string;
  organizerEmail?: string;
  spotsTotal: number;
  spotsTaken: number;
  priceLabelEs: string;
  priceLabelEn: string;
  accentColor: string;
}

export const INITIAL_EVENTS: CampusEvent[] = [
  {
    id: "ia-futuro",
    categoryEs: "Tecnología",
    categoryEn: "Technology",
    dateLabelEs: "24 OCT",
    dateLabelEn: "OCT 24",
    timeRange: "10:00 - 12:00",
    locationEs: "Auditorio Central",
    locationEn: "Central Auditorium",
    titleEs: "Inteligencia artificial: el futuro es ahora",
    titleEn: "Artificial Intelligence: The Future is Now",
    summaryEs:
      "Charla abierta sobre modelos generativos, ética algorítmica y casos aplicados en investigación universitaria.",
    summaryEn:
      "Open talk on generative models, algorithmic ethics, and applied university research.",
    speaker: "Dra. Camila Restrepo",
    spotsTotal: 120,
    spotsTaken: 98,
    priceLabelEs: "Gratuito",
    priceLabelEn: "Free",
    accentColor: "#1D4ED8",
  },
  {
    id: "disena-gran-paso",
    categoryEs: "Talleres",
    categoryEn: "Workshops",
    dateLabelEs: "26 OCT",
    dateLabelEn: "OCT 26",
    timeRange: "15:00 - 17:30",
    locationEs: "Laboratorio de Diseño",
    locationEn: "Design Lab",
    titleEs: "Diseña tu próximo gran paso",
    titleEn: "Design Your Next Big Step",
    summaryEs:
      "Taller práctico de portafolio, diseño centrado en personas y presentación de proyectos.",
    summaryEn:
      "Hands-on workshop on portfolios, human-centered design, and project pitches.",
    speaker: "Arq. Mateo Gómez",
    spotsTotal: 40,
    spotsTaken: 35,
    priceLabelEs: "Gratuito",
    priceLabelEn: "Free",
    accentColor: "#0F766E",
  },
  {
    id: "festival-musica",
    categoryEs: "Cultura",
    categoryEn: "Culture",
    dateLabelEs: "26 OCT",
    dateLabelEn: "OCT 26",
    timeRange: "17:00 - 21:00",
    locationEs: "Plaza Universitaria",
    locationEn: "University Plaza",
    titleEs: "Festival de música en el campus",
    titleEn: "Campus Music Festival",
    summaryEs:
      "Presentaciones de bandas estudiantiles, colectivos culturales y muestra artística al aire libre.",
    summaryEn:
      "Student bands, cultural collectives, and outdoor art showcase.",
    speaker: "Colectivo Cultural Campus",
    spotsTotal: 250,
    spotsTaken: 180,
    priceLabelEs: "Gratuito",
    priceLabelEn: "Free",
    accentColor: "#6D28D9",
  },
  {
    id: "ideas-transforman",
    categoryEs: "Conferencias",
    categoryEn: "Conferences",
    dateLabelEs: "28 OCT",
    dateLabelEn: "OCT 28",
    timeRange: "11:00 - 13:00",
    locationEs: "Aula Magna",
    locationEn: "Main Hall",
    titleEs: "Ideas que transforman el mundo",
    titleEn: "Ideas That Transform the World",
    summaryEs:
      "Conversatorio interdisciplinario sobre sostenibilidad urbana, ciencia abierta e impacto social.",
    summaryEn:
      "Interdisciplinary talk on urban sustainability, open science, and social impact.",
    speaker: "Prof. Andrés Vélez",
    spotsTotal: 150,
    spotsTaken: 112,
    priceLabelEs: "Gratuito",
    priceLabelEn: "Free",
    accentColor: "#1E3A8A",
  },
  {
    id: "conecta-desafio",
    categoryEs: "Networking",
    categoryEn: "Networking",
    dateLabelEs: "28 OCT",
    dateLabelEn: "OCT 28",
    timeRange: "09:30 - 14:00",
    locationEs: "Centro de Innovación",
    locationEn: "Innovation Hub",
    titleEs: "Conecta con tu próximo desafío",
    titleEn: "Connect With Your Next Challenge",
    summaryEs:
      "Espacio de conexión entre estudiantes, semilleros de investigación, mentores y emprendimientos.",
    summaryEn:
      "Networking space connecting students, research groups, mentors, and startups.",
    speaker: "Hub de Emprendimiento",
    spotsTotal: 80,
    spotsTaken: 64,
    priceLabelEs: "Gratuito",
    priceLabelEn: "Free",
    accentColor: "#0369A1",
  },
  {
    id: "muevete-buena-causa",
    categoryEs: "Deportes",
    categoryEn: "Sports",
    dateLabelEs: "30 OCT",
    dateLabelEn: "OCT 30",
    timeRange: "08:00 - 11:00",
    locationEs: "Complejo Deportivo",
    locationEn: "Sports Complex",
    titleEs: "Muévete por una buena causa",
    titleEn: "Move for a Good Cause",
    summaryEs:
      "Jornada deportiva recreativa abierta a toda la comunidad con circuitos y actividades físicas.",
    summaryEn:
      "Recreational sports morning open to the campus community with circuits and wellness.",
    speaker: "Bienestar Deportivo",
    spotsTotal: 200,
    spotsTaken: 145,
    priceLabelEs: "Gratuito",
    priceLabelEn: "Free",
    accentColor: "#15803D",
  },
];
