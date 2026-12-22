export type Product = {
  id: number;
  name: string;
  price: number;
  image: string;
  animal: string;
  description: string;
};

export const products: Product[] = [
  {
    id: 101,
    name: "Koala Experience",
    animal: "Koala",
    price: 48,
    image: "/animals/koala-1.jpg",
    description: "A quiet canopy walk with a wildlife guide and a protected koala lookout.",
  },
  {
    id: 102,
    name: "Red Fox Journey",
    animal: "Fox",
    price: 42,
    image: "/animals/fox-1.jpg",
    description: "An intimate dusk trail through restored woodland and grassland habitat.",
  },
  {
    id: 103,
    name: "Sanctuary Rabbit Walk",
    animal: "Rabbit",
    price: 36,
    image: "/animals/rabbit-1.jpg",
    description: "A gentle field journey to meet our free-roaming rabbit residents.",
  },
];
