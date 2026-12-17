/**
 * SYNTHETIC PREVIEW FIXTURES.
 * Everything in this folder is invented sample data for the UI preview. None of it is real,
 * none of it is written to MongoDB, and it must be replaced by API calls during integration
 * (see src/lib/data/index.ts for the single data-access boundary).
 */
import type { AppUser, Batch, BatchStatus, Crop, Order, Payment } from "@/types/domain";

const DAY = 86_400_000;
const rel = (days: number) => new Date(Date.now() + days * DAY).toISOString();
const img = (n: string) => `/images/${n}.webp`;

export const crops: Crop[] = [
  { id: "c-himsagar", name: "Himsagar Mango", category: "Fruit", image: img("crop-mango"), season: "May – July", description: "Fibre-free, fragrant mangoes from the Rajshahi belt.", active: true, inUse: true },
  { id: "c-langra", name: "Langra Mango", category: "Fruit", image: img("crop-mango"), season: "June – August", description: "Late-season green-skinned mango with a tangy finish.", active: true, inUse: true },
  { id: "c-litchi", name: "Litchi", category: "Fruit", image: img("crop-litchi"), season: "May – June", description: "Juicy Bombai-type litchi, picked at first blush.", active: true, inUse: true },
  { id: "c-pineapple", name: "Pineapple", category: "Fruit", image: img("crop-pineapple"), season: "June – September", description: "Honey Queen pineapples from the northern hills.", active: true, inUse: true },
  { id: "c-guava", name: "Guava", category: "Fruit", image: img("crop-guava"), season: "August – December", description: "Crisp Kazi guava from the Pirojpur orchards.", active: true, inUse: true },
  { id: "c-chinigura", name: "Chinigura Rice", category: "Rice & Grain", image: img("crop-rice"), season: "November – January", description: "Aromatic small-grain rice, hand-sorted after harvest.", active: true, inUse: true },
  { id: "c-honey", name: "Sundarbans Honey", category: "Honey & Dairy", image: img("crop-honey"), season: "April – June", description: "Wild-flower honey gathered by licensed collectors.", active: true, inUse: true },
  { id: "c-mustard", name: "Mustard", category: "Spice", image: img("crop-mustard"), season: "January – March", description: "Mustard seed for cold-pressed oil and cooking.", active: true, inUse: true },
  { id: "c-hilsa", name: "Hilsa", category: "Fish", image: img("crop-hilsa"), season: "July – October", description: "River hilsa landed and iced within hours.", active: true, inUse: true },
  { id: "c-potato", name: "Potato", category: "Vegetable", image: img("crop-potato"), season: "January – March", description: "Cold-storage ready Diamond potato.", active: true, inUse: true },
  { id: "c-tomato", name: "Tomato", category: "Vegetable", image: img("crop-tomato"), season: "December – February", description: "Winter tomatoes, vine-ripened.", active: true, inUse: false },
  { id: "c-turmeric", name: "Turmeric", category: "Spice", image: img("crop-turmeric"), season: "December – February", description: "Fresh turmeric roots, sun-cured on request.", active: false, inUse: false },
];
const crop = (id: string) => crops.find((c) => c.id === id)!;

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

type B = [id: string, cropId: string, title: string, district: string, harvestOffsetDays: number, totalKg: number, soldKg: number, price: number, min: number, delivery: number, status: BatchStatus, op: string, desc: string];
const rows: B[] = [
  ["b-001", "c-himsagar", "Rajshahi Himsagar – Orchard Pick", "Rajshahi", 12, 800, 310, 145, 5, 120, "open", "u-op1", "Tree-ripened Himsagar mangoes picked at dawn from our Godagari orchards. Graded by size, packed in ventilated crates."],
  ["b-002", "c-langra", "Langra Late-Season Lot", "Chapai Nawabganj", 25, 1200, 150, 120, 5, 120, "open", "u-op1", "Late-season Langra with a clean tangy-sweet balance. Harvested to order, never cold-stored."],
  ["b-003", "c-litchi", "Dinajpur Bombai Litchi", "Dinajpur", 9, 500, 460, 210, 2, 100, "open", "u-op2", "Bombai litchi from Birampur, picked in the cool of the morning and sorted the same day."],
  ["b-004", "c-pineapple", "Hill-Grown Honey Queen Pineapple", "Moulvibazar", 18, 900, 120, 65, 10, 150, "open", "u-op2", "Sweet, low-acid Honey Queen pineapples from sloping tea-country plots."],
  ["b-005", "c-guava", "Pirojpur Kazi Guava", "Pirojpur", 6, 400, 400, 90, 3, 90, "open", "u-op4", "Crisp thick-fleshed guava from the floating orchards of Swarupkathi. This lot has sold out."],
  ["b-006", "c-chinigura", "Aromatic Chinigura – New Crop", "Dinajpur", 45, 2000, 380, 135, 10, 130, "open", "u-op2", "Hand-sorted aromatic Chinigura from the new paddy, milled just before dispatch."],
  ["b-007", "c-honey", "Sundarbans Wild-Flower Honey", "Satkhira", 14, 250, 90, 850, 1, 100, "open", "u-op3", "Wild honey collected by licensed collectors at the edge of the Sundarbans. Unheated, strained once."],
  ["b-008", "c-mustard", "Mustard Seed – Cold-Press Grade", "Rajshahi", 60, 1500, 200, 110, 10, 130, "open", "u-op1", "Clean, dry mustard seed ideal for cold-pressed oil."],
  ["b-009", "c-hilsa", "Padma Hilsa – Iced Dispatch", "Barishal", 3, 300, 210, 1650, 1, 180, "open", "u-op2", "River hilsa, landed at dawn and packed in ice for same-day dispatch."],
  ["b-010", "c-potato", "Diamond Potato – Cold Storage", "Bogura", 30, 3000, 500, 38, 20, 150, "open", "u-op1", "Diamond potato, graded and ready for the pantry."],
  ["b-011", "c-tomato", "Winter Vine-Ripened Tomato", "Jashore", 40, 600, 60, 55, 5, 100, "open", "u-op4", "Winter tomatoes ripened on the vine, harvested to order."],
  ["b-012", "c-himsagar", "Himsagar Family Crate", "Rajshahi", 20, 400, 80, 150, 5, 120, "open", "u-op1", "A smaller crate lot for households – same orchard, same grading."],
  ["b-013", "c-litchi", "Orchard Litchi – Early Pick", "Dinajpur", 11, 350, 40, 225, 2, 100, "open", "u-op2", "Early-pick litchi with a firmer bite, packed in leaf-lined baskets."],
  ["b-014", "c-pineapple", "Pineapple Gift Pack", "Moulvibazar", 22, 300, 20, 70, 4, 140, "open", "u-op2", "Smaller, sweeter pineapples selected for gifting."],
  ["b-015", "c-guava", "Kazi Guava – Second Flush", "Pirojpur", 35, 500, 30, 95, 3, 90, "open", "u-op4", "The second flush of guava from the same orchards."],
  ["b-016", "c-hilsa", "Meghna Hilsa – Monsoon Catch", "Chandpur", -3, 200, 120, 1750, 1, 180, "open", "u-op2", "Harvest date has passed. Orders are closed while the lot is being prepared."],
  ["b-017", "c-himsagar", "Himsagar – Dispatch Run", "Rajshahi", -6, 600, 600, 140, 5, 120, "dispatched", "u-op1", "Fully allocated and now travelling to buyers across the country."],
  ["b-018", "c-honey", "Spring Honey Reserve", "Satkhira", -20, 180, 180, 820, 1, 100, "delivered", "u-op3", "Delivered to all buyers. Thank you for the pre-orders."],
  ["b-019", "c-mustard", "Mustard Seed – Early Lot", "Rajshahi", -12, 800, 90, 105, 10, 130, "cancelled", "u-op1", "Cancelled by the operator after a weather loss. Paid orders are refund-pending."],
  ["b-020", "c-chinigura", "Chinigura – Premium Reserve", "Dinajpur", 50, 700, 70, 145, 5, 130, "open", "u-op2", "A premium reserve lot of finely sorted Chinigura."],
  ["b-021", "c-potato", "Red Potato Small-Lot", "Bogura", 16, 800, 150, 42, 10, 150, "open", "u-op1", "Red-skinned potato for roasting and curries."],
];
export const batches: Batch[] = rows.map(([id, cropId, title, district, off, totalKg, soldKg, price, min, delivery, status, op, desc], i) => {
  const c = crop(cropId);
  const o = userById(op);
  return {
    id, title, cropId, cropName: c.name, category: c.category, image: c.image, description: desc, district,
    harvestDate: rel(off), totalKg, soldKg, pricePerKg: price, minOrderKg: min, deliveryCharge: delivery, status,
    operatorId: op, operatorName: o.name, farmName: o.farmName!, operatorVerified: !!o.verified, createdAt: rel(-30 - i),
  };
});
export const batchById = (id: string) => batches.find((b) => b.id === id);

type O = [id: string, batchId: string, buyer: string, kg: number, status: Order["status"], pay: Order["paymentState"], ageDays: number];
const orderRows: O[] = [
  ["o-1001", "b-001", "u-buyer", 10, "confirmed", "paid", 5],
  ["o-1002", "b-007", "u-buyer", 2, "confirmed", "paid", 9],
  ["o-1003", "b-017", "u-buyer", 15, "dispatched", "paid", 14],
  ["o-1004", "b-018", "u-buyer", 3, "delivered", "paid", 40],
  ["o-1005", "b-009", "u-buyer", 4, "pending", "unpaid", 1],
  ["o-1006", "b-004", "u-buyer", 20, "failed", "unpaid", 11],
  ["o-1007", "b-019", "u-buyer", 25, "cancelled", "refund_pending", 18],
  ["o-1008", "b-003", "u-buyer2", 6, "confirmed", "paid", 3],
  ["o-1009", "b-001", "u-buyer3", 8, "confirmed", "paid", 4],
  ["o-1010", "b-001", "u-buyer4", 12, "confirmed", "paid", 2],
  ["o-1011", "b-017", "u-buyer2", 30, "dispatched", "paid", 16],
  ["o-1012", "b-002", "u-buyer3", 5, "confirmed", "paid", 6],
];
const BUYER_DISTRICT: Record<string, string> = {};
export const orders: Order[] = orderRows.map(([id, batchId, buyer, kg, status, pay, age]) => {
  const b = batchById(batchId)!; const u = userById(buyer);
  BUYER_DISTRICT[id] = u.district;
  return { id, batchId, buyerId: buyer, buyerName: u.name, buyerPhone: u.phone, deliveryDistrict: u.district, deliveryAddress: u.address, quantityKg: kg, amount: kg * b.pricePerKg + b.deliveryCharge, status, paymentState: pay, createdAt: rel(-age) };
});
export const ordersForBuyer = (id: string) => orders.filter((o) => o.buyerId === id);
export const ordersForBatch = (id: string) => orders.filter((o) => o.batchId === id);

const methods = ["bKash", "Nagad", "VISA", "Rocket", "City Bank"];
export const payments: Payment[] = [
  ...orders.filter((o) => o.paymentState !== "unpaid" || o.status === "failed").map((o, i): Payment => {
    const b = batchById(o.batchId)!;
    return { id: `p-${o.id}`, transactionId: `KH-DEMO-${String(7000 + i)}`, orderId: o.id, buyerName: o.buyerName, operatorName: b.operatorName, cropName: b.cropName, batchTitle: b.title, amount: o.amount, method: methods[i % methods.length], status: o.status === "failed" ? "FAILED" : "VALID", paidAt: o.createdAt };
  }),
  { id: "p-cancelled-1", transactionId: "KH-DEMO-7099", orderId: "o-1005", buyerName: "Tahmina Akter", operatorName: "Rokeya Begum", cropName: "Hilsa", batchTitle: "Padma Hilsa – Iced Dispatch", amount: 6780, method: "bKash", status: "CANCELLED", paidAt: rel(-1) },
];
export const paymentsForBuyer = (name: string) => payments.filter((p) => p.buyerName === name);

/** Chart data. SYNTHETIC - stands in for future MongoDB aggregation output. */
export const revenueByCategory = [
  { category: "Fruit", revenue: 412000 }, { category: "Fish", revenue: 268000 }, { category: "Rice & Grain", revenue: 191000 },
  { category: "Honey & Dairy", revenue: 154000 }, { category: "Spice", revenue: 88000 }, { category: "Vegetable", revenue: 61000 },
];
export const ordersOverTime = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m, i) => ({ month: m, orders: [18, 31, 44, 39, 58, 72][i] }));
