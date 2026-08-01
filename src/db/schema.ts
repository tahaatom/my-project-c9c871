import {
  pgTable,
  serial,
  text,
  timestamp,
  numeric,
  integer,
  boolean,
  jsonb,
  date,
  time,
  varchar,
} from "drizzle-orm/pg-core";

// -------------------- Users --------------------
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 180 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// -------------------- Accounts (trading accounts) --------------------
export const accounts = pgTable("accounts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 150 }).notNull(),
  broker: varchar("broker", { length: 150 }),
  accountType: varchar("account_type", { length: 60 }).notNull().default("real"),
  currency: varchar("currency", { length: 10 }).notNull().default("USD"),
  initialBalance: numeric("initial_balance", { precision: 18, scale: 2 }).notNull().default("10000"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// -------------------- Setups (ICT Playbook) --------------------
export const setups = pgTable("setups", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 150 }).notNull(),
  category: varchar("category", { length: 100 }).notNull().default("عمومی"),
  description: text("description"),
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// -------------------- Trades --------------------
export const trades = pgTable("trades", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  accountId: integer("account_id").references(() => accounts.id, { onDelete: "set null" }),
  setupId: integer("setup_id").references(() => setups.id, { onDelete: "set null" }),

  market: varchar("market", { length: 40 }).notNull().default("فارکس"),
  symbol: varchar("symbol", { length: 40 }).notNull(),
  direction: varchar("direction", { length: 10 }).notNull().default("buy"), // buy | sell
  status: varchar("status", { length: 10 }).notNull().default("closed"), // open | closed

  entryDate: date("entry_date").notNull(),
  entryTime: time("entry_time"),
  exitDate: date("exit_date"),
  exitTime: time("exit_time"),
  dayOfWeek: varchar("day_of_week", { length: 20 }),

  timeframe: varchar("timeframe", { length: 10 }).notNull().default("15M"),
  session: varchar("session", { length: 60 }).notNull().default("سشن لندن"),
  killzone: varchar("killzone", { length: 80 }),
  htfBias: varchar("htf_bias", { length: 20 }).default("خنثی/رنج"),
  marketStructure: varchar("market_structure", { length: 40 }),
  liquidity: varchar("liquidity", { length: 40 }),

  entryPrice: numeric("entry_price", { precision: 18, scale: 6 }),
  exitPrice: numeric("exit_price", { precision: 18, scale: 6 }),
  stopLoss: numeric("stop_loss", { precision: 18, scale: 6 }),
  takeProfit: numeric("take_profit", { precision: 18, scale: 6 }),
  positionSize: numeric("position_size", { precision: 18, scale: 4 }),

  riskAmount: numeric("risk_amount", { precision: 18, scale: 2 }),
  riskPercent: numeric("risk_percent", { precision: 8, scale: 3 }),
  pnlAmount: numeric("pnl_amount", { precision: 18, scale: 2 }),
  pnlPercent: numeric("pnl_percent", { precision: 8, scale: 3 }),
  rMultiple: numeric("r_multiple", { precision: 8, scale: 3 }),
  outcome: varchar("outcome", { length: 15 }).notNull().default("win"), // win | loss | breakeven

  emotionBefore: varchar("emotion_before", { length: 40 }),
  emotionDuring: varchar("emotion_during", { length: 40 }),
  emotionAfter: varchar("emotion_after", { length: 40 }),
  disciplineScore: integer("discipline_score").default(5),
  mistakes: jsonb("mistakes").$type<string[]>().default([]),
  tags: jsonb("tags").$type<string[]>().default([]),

  chartImageUrl: text("chart_image_url"),
  preTradeAnalysis: text("pre_trade_analysis"),
  lessonLearned: text("lesson_learned"),
  notes: text("notes"),

  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// -------------------- AI Settings --------------------
export const aiSettings = pgTable("ai_settings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" })
    .unique(),
  provider: varchar("provider", { length: 30 }).notNull().default("local_lmstudio"),
  baseUrl: varchar("base_url", { length: 300 }).notNull().default("http://localhost:1234/v1"),
  model: varchar("model", { length: 150 }).notNull().default("qwen2.5-3b-instruct"),
  apiKey: text("api_key"),
  temperature: numeric("temperature", { precision: 3, scale: 2 }).notNull().default("0.30"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// -------------------- AI Chat --------------------
export const chatConversations = pgTable("chat_conversations", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 200 }).notNull().default("گفتگوی جدید"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id")
    .notNull()
    .references(() => chatConversations.id, { onDelete: "cascade" }),
  role: varchar("role", { length: 15 }).notNull(), // user | assistant | system
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
