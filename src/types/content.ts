export type CategoryColor = "primary" | "secondary" | "accent" | "success" | "orange" | "violet" | "green" | "blue" | "red" | "bonus";

export type Phase = "Avant" | "Pendant" | "Après";

export interface SubElement {
  id: string;
  title: string;
  description: string;
  youtubeLink?: string;
  phase: Phase;
}

export interface Category {
  id: string;
  title: string;
  subtitle: string;
  subElements: SubElement[];
  color: CategoryColor;
}

export interface AppData {
  categories: Category[];
}
