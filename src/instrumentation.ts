export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    try {
      const { seedDatabase } = await import("@/db/seed");
      const result = await seedDatabase();
      if (result.seeded) {
        console.log("[seed] داده‌های نمونه ژورنال معاملاتی با موفقیت ایجاد شد.");
      }
    } catch (err) {
      console.error("[seed] خطا در ایجاد داده‌های اولیه:", err);
    }
  }
}
