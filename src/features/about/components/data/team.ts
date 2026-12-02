export type TeamMember = {
  id: number;
  name: string;
  role: string;
  image: string;
};

export const team: TeamMember[] = [
  {
    id: 1,
    name: "Ethan Carter",
    role: "Director creativo",
    image: "/images/about/team-1.png",
  },
  {
    id: 2,
    name: "Sophia Bennett",
    role: "Responsable de marketing",
    image: "/images/about/team-2.png",
  },
  {
    id: 3,
    name: "Liam Anderson",
    role: "Diseñador de producto",
    image: "/images/about/team-3.png",
  },
  {
    id: 4,
    name: "Olivia Turner",
    role: "Especialista en interfaces y experiencia de usuario",
    image: "/images/about/team-4.png",
  },
  {
    id: 5,
    name: "Noah Williams",
    role: "Ingeniero de desarrollo frontend",
    image: "/images/about/team-5.png",
  },
];
