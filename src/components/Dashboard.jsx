import React, { useMemo } from "react";
import { useStorage } from "../context/StorageContext";
import { formatCurrency } from "../utils/helpers";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from "recharts";
import { motion } from "framer-motion";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#6366f1", "#ec4899", "#8b5cf6"];

export default function Dashboard() {
  const { appData } = useStorage();
  const { transactions, settings } = appData;

  const { currentMonthStr, income, expense, net, categoryData, chartData } = useMemo(() => {
    const now = new Date();
    const cMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    let inc = 0;
    let exp = 0;
    const catTotals = {};
    const dailySpend = {};

    transactions.forEach((t) => {
      if (t.date.startsWith(cMonthStr)) {
        if (t.type === "income") inc += t.amount;
        else if (t.type === "expense") {
          exp += t.amount;
          catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;

          const day = t.date.split("-")[2];
          dailySpend[day] = (dailySpend[day] || 0) + t.amount;
        }
      }
    });

    const cData = Object.keys(catTotals)
      .map((k) => ({ name: k, value: catTotals[k] }))
      .sort((a, b) => b.value - a.value);

    // Fill daily data up to today for chart
    const dData = [];
    const today = now.getDate();
    for (let i = 1; i <= today; i++) {
      const dStr = String(i).padStart(2, "0");
      dData.push({ day: dStr, amount: dailySpend[dStr] || 0 });
    }

    return {
      currentMonthStr: new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(now),
      income: inc,
      expense: exp,
      net: inc - exp,
      categoryData: cData,
      chartData: dData,
    };
  }, [transactions]);

  const budgetStr = parseFloat(settings.monthlyBudget) || 0;
  const budgetPct = budgetStr > 0 ? Math.min((expense / budgetStr) * 100, 100) : 0;

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card flex flex-col gap-6 p-6"
    >
      <div className="flex justify-between items-end border-b border-[var(--color-border-subtle)] pb-4">
        <div>
          <h2 className="text-sm font-medium text-[var(--color-text-secondary)] uppercase tracking-wider">
            This Month
          </h2>
          <p className="text-xl font-semibold mt-1">{currentMonthStr}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-[var(--color-bg-elevated)] p-4 rounded-xl">
          <p className="text-sm text-[var(--color-text-secondary)]">Income</p>
          <p className="text-lg font-mono font-semibold text-[var(--color-success)] mt-1">
            {formatCurrency(income, settings.currency)}
          </p>
        </div>
        <div className="bg-[var(--color-bg-elevated)] p-4 rounded-xl">
          <p className="text-sm text-[var(--color-text-secondary)]">Expenses</p>
          <p className="text-lg font-mono font-semibold text-[var(--color-error)] mt-1">
            {formatCurrency(expense, settings.currency)}
          </p>
        </div>
        <div className="bg-[var(--color-bg-elevated)] p-4 rounded-xl">
          <p className="text-sm text-[var(--color-text-secondary)]">Net</p>
          <p className={`text-lg font-mono font-semibold mt-1 ${net >= 0 ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>
            {formatCurrency(net, settings.currency)}
          </p>
        </div>
      </div>

      {budgetStr > 0 && (
        <div className="space-y-2 mt-2">
          <div className="flex justify-between text-sm">
            <span className="text-[var(--color-text-secondary)]">Budget Usage</span>
            <span className="font-mono">
              {formatCurrency(expense, settings.currency)} / {formatCurrency(budgetStr, settings.currency)}
            </span>
          </div>
          <div className="h-2 w-full bg-[var(--color-bg-elevated)] rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${budgetPct}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className={`h-full ${
                budgetPct >= 100
                  ? "bg-[var(--color-error)]"
                  : budgetPct >= 80
                  ? "bg-[var(--color-warning)]"
                  : "bg-[var(--color-accent)]"
              }`}
            />
          </div>
        </div>
      )}

      {/* Visual Charts */}
      {expense > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          <div className="h-64 flex flex-col">
            <h3 className="text-sm text-[var(--color-text-secondary)] mb-4">Spend by Category</h3>
            <div className="flex-1 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                    stroke="none"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)', borderRadius: '8px' }}
                    itemStyle={{ color: 'var(--color-text-primary)' }}
                    formatter={(val) => formatCurrency(val, settings.currency)}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Center total label overlay */}
              <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
                <span className="text-xs text-[var(--color-text-secondary)]">Total</span>
                <span className="font-mono text-sm font-semibold">{formatCurrency(expense, settings.currency)}</span>
              </div>
            </div>
          </div>

          <div className="h-64 flex flex-col">
            <h3 className="text-sm text-[var(--color-text-secondary)] mb-4">Daily Trend</h3>
            <div className="flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="day" stroke="var(--color-text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    cursor={{ fill: 'var(--color-border-subtle)' }}
                    contentStyle={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)', borderRadius: '8px' }}
                    formatter={(val) => formatCurrency(val, settings.currency)}
                  />
                  <Bar dataKey="amount" fill="var(--color-accent)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center py-10 opacity-50">
          <p className="text-sm text-[var(--color-text-secondary)] mb-2">No expenses logged this month yet.</p>
        </div>
      )}
    </motion.section>
  );
}
