"use client";

import { TradeForm, emptyTradeForm } from "@/components/trades/TradeForm";

export default function NewTradePage() {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-bold text-slate-100">ثبت معامله جدید</h1>
        <p className="mt-1 text-sm text-slate-500">فیلدها را با انتخاب گزینه‌های آماده تکمیل کنید — تنها قیمت‌ها و یادداشت‌ها نیاز به تایپ دارند.</p>
      </div>
      <TradeForm mode="create" initial={emptyTradeForm()} />
    </div>
  );
}
