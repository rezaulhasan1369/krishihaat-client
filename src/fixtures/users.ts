/** SYNTHETIC PREVIEW USERS (see fixtures/index.ts for the full disclaimer). Kept separate so the small preview provider does not pull every fixture into the client bundle. */
import type { AppUser } from "@/types/domain";

const DAY = 86_400_000;
const rel = (days: number) => new Date(Date.now() + days * DAY).toISOString();

const joined = (d: number) => rel(-d);
export const users: AppUser[] = [
  { id: "u-admin", name: "Nusrat Jahan", email: "admin@krishihaat.example", role: "admin", phone: "01700-000001", district: "Dhaka", address: "Platform office (demo)", joinedAt: joined(400) },
  { id: "u-buyer", name: "Tahmina Akter", email: "tahmina@buyer.example", role: "user", phone: "01700-000101", district: "Dhaka", address: "House 12, Road 5, Dhanmondi", joinedAt: joined(120) },
  { id: "u-buyer2", name: "Imran Hossain", email: "imran@buyer.example", role: "user", phone: "01700-000102", district: "Chattogram", address: "Flat 4B, Agrabad C/A", joinedAt: joined(90) },
  { id: "u-buyer3", name: "Sadia Rahman", email: "sadia@buyer.example", role: "user", phone: "01700-000103", district: "Sylhet", address: "Zindabazar Lane 3", joinedAt: joined(60) },
  { id: "u-buyer4", name: "Rafiq Uddin", email: "rafiq@buyer.example", role: "user", phone: "01700-000104", district: "Khulna", address: "Sonadanga R/A, Block C", joinedAt: joined(35) },
  { id: "u-buyer5", name: "Nadia Sultana", email: "nadia@buyer.example", role: "user", phone: "01700-000105", district: "Rajshahi", address: "Shaheb Bazar, Ward 7", joinedAt: joined(2) },
  { id: "u-op1", name: "Abdul Karim", email: "karim@farm.example", role: "operator", phone: "01700-000201", district: "Rajshahi", address: "Godagari Upazila", farmName: "Padma Orchard Collective", verified: true, joinedAt: joined(300) },
  { id: "u-op2", name: "Rokeya Begum", email: "rokeya@farm.example", role: "operator", phone: "01700-000202", district: "Dinajpur", address: "Birampur Upazila", farmName: "Teesta Valley Growers", verified: true, joinedAt: joined(250) },
  { id: "u-op3", name: "Shafiqul Islam", email: "shafiq@farm.example", role: "operator", phone: "01700-000203", district: "Satkhira", address: "Shyamnagar", farmName: "Sundari Honey Collectors", verified: true, joinedAt: joined(210) },
  { id: "u-op4", name: "Mizanur Rahman", email: "mizan@farm.example", role: "operator", phone: "01700-000204", district: "Pirojpur", address: "Nazirpur", farmName: "Baleshwar Guava Farms", verified: true, joinedAt: joined(160) },
  { id: "u-op5", name: "Farhana Yasmin", email: "farhana@farm.example", role: "operator", phone: "01700-000205", district: "Bogura", address: "Shibganj", farmName: "Karatoya Harvest Group", verified: false, joinedAt: joined(8) },
  { id: "u-op6", name: "Joynal Abedin", email: "joynal@farm.example", role: "operator", phone: "01700-000206", district: "Barishal", address: "Mehendiganj", farmName: "Meghna Catch Cooperative", verified: false, joinedAt: joined(4) },
];
export const userById = (id: string) => users.find((u) => u.id === id)!;
export const previewUsers = {
  buyer: userById("u-buyer"),
  buyerNew: userById("u-buyer5"),
  operator: userById("u-op1"),
  operatorUnverified: userById("u-op5"),
  admin: userById("u-admin"),
};

