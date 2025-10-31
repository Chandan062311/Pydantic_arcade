export type Achievement = {
  id: string;
  name: string;
  description: string;
  threshold: number;
};

export const achievements: Achievement[] = [
  {
    id: "spark-collector",
    name: "Spark Collector",
    description: "Earn 100 XP to show you've begun forging resilient models.",
    threshold: 100,
  },
  {
    id: "validation-vanguard",
    name: "Validation Vanguard",
    description: "Reach 300 XP by conquering validation scenarios without fear.",
    threshold: 300,
  },
  {
    id: "serializer-savant",
    name: "Serializer Savant",
    description: "Bank 600 XP and share a polished JSON blueprint with your community.",
    threshold: 600,
  },
  {
    id: "config-conqueror",
    name: "Config Conqueror",
    description: "Hit 900 XP to prove you can bend ConfigDict to your will.",
    threshold: 900,
  },
];
