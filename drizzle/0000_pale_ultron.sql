CREATE TABLE "accounts" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"name" varchar(150) NOT NULL,
	"broker" varchar(150),
	"account_type" varchar(60) DEFAULT 'real' NOT NULL,
	"currency" varchar(10) DEFAULT 'USD' NOT NULL,
	"initial_balance" numeric(18, 2) DEFAULT '10000' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ai_settings" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"provider" varchar(30) DEFAULT 'local_lmstudio' NOT NULL,
	"base_url" varchar(300) DEFAULT 'http://localhost:1234/v1' NOT NULL,
	"model" varchar(150) DEFAULT 'qwen2.5-3b-instruct' NOT NULL,
	"api_key" text,
	"temperature" numeric(3, 2) DEFAULT '0.30' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ai_settings_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "chat_conversations" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"title" varchar(200) DEFAULT 'گفتگوی جدید' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chat_messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"conversation_id" integer NOT NULL,
	"role" varchar(15) NOT NULL,
	"content" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "setups" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"name" varchar(150) NOT NULL,
	"category" varchar(100) DEFAULT 'عمومی' NOT NULL,
	"description" text,
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "trades" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"account_id" integer,
	"setup_id" integer,
	"market" varchar(40) DEFAULT 'فارکس' NOT NULL,
	"symbol" varchar(40) NOT NULL,
	"direction" varchar(10) DEFAULT 'buy' NOT NULL,
	"status" varchar(10) DEFAULT 'closed' NOT NULL,
	"entry_date" date NOT NULL,
	"entry_time" time,
	"exit_date" date,
	"exit_time" time,
	"day_of_week" varchar(20),
	"timeframe" varchar(10) DEFAULT '15M' NOT NULL,
	"session" varchar(60) DEFAULT 'سشن لندن' NOT NULL,
	"killzone" varchar(80),
	"htf_bias" varchar(20) DEFAULT 'خنثی/رنج',
	"market_structure" varchar(40),
	"liquidity" varchar(40),
	"entry_price" numeric(18, 6),
	"exit_price" numeric(18, 6),
	"stop_loss" numeric(18, 6),
	"take_profit" numeric(18, 6),
	"position_size" numeric(18, 4),
	"risk_amount" numeric(18, 2),
	"risk_percent" numeric(8, 3),
	"pnl_amount" numeric(18, 2),
	"pnl_percent" numeric(8, 3),
	"r_multiple" numeric(8, 3),
	"outcome" varchar(15) DEFAULT 'win' NOT NULL,
	"emotion_before" varchar(40),
	"emotion_during" varchar(40),
	"emotion_after" varchar(40),
	"discipline_score" integer DEFAULT 5,
	"mistakes" jsonb DEFAULT '[]'::jsonb,
	"tags" jsonb DEFAULT '[]'::jsonb,
	"chart_image_url" text,
	"pre_trade_analysis" text,
	"lesson_learned" text,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(120) NOT NULL,
	"email" varchar(180) NOT NULL,
	"password_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_settings" ADD CONSTRAINT "ai_settings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_conversations" ADD CONSTRAINT "chat_conversations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_messages" ADD CONSTRAINT "chat_messages_conversation_id_chat_conversations_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "public"."chat_conversations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "setups" ADD CONSTRAINT "setups_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trades" ADD CONSTRAINT "trades_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trades" ADD CONSTRAINT "trades_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trades" ADD CONSTRAINT "trades_setup_id_setups_id_fk" FOREIGN KEY ("setup_id") REFERENCES "public"."setups"("id") ON DELETE set null ON UPDATE no action;