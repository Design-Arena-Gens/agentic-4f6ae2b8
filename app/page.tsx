"use client";

import type { CSSProperties, ReactNode } from "react";
import { useMemo, useState } from "react";

type Expense = {
  id: string;
  description: string;
  category: Category;
  amount: number;
  date: string;
  paymentMethod: "card" | "cash" | "transfer";
};

type Category =
  | "Housing"
  | "Food"
  | "Transportation"
  | "Utilities"
  | "Subscriptions"
  | "Health"
  | "Leisure"
  | "Other";

const budgetPerMonth = 2500;
const categories: Category[] = [
  "Housing",
  "Food",
  "Transportation",
  "Utilities",
  "Subscriptions",
  "Health",
  "Leisure",
  "Other"
];

const initialExpenses: Expense[] = [
  {
    id: "1",
    description: "Rent",
    category: "Housing",
    amount: 1350,
    date: "2024-05-01",
    paymentMethod: "transfer"
  },
  {
    id: "2",
    description: "Groceries",
    category: "Food",
    amount: 184.39,
    date: "2024-05-05",
    paymentMethod: "card"
  },
  {
    id: "3",
    description: "Electricity bill",
    category: "Utilities",
    amount: 86.52,
    date: "2024-05-07",
    paymentMethod: "transfer"
  },
  {
    id: "4",
    description: "Metro reload",
    category: "Transportation",
    amount: 45,
    date: "2024-05-09",
    paymentMethod: "card"
  },
  {
    id: "5",
    description: "Streaming bundle",
    category: "Subscriptions",
    amount: 29.99,
    date: "2024-05-12",
    paymentMethod: "card"
  },
  {
    id: "6",
    description: "Dinner with friends",
    category: "Leisure",
    amount: 74.5,
    date: "2024-05-14",
    paymentMethod: "card"
  },
  {
    id: "7",
    description: "Gym membership",
    category: "Health",
    amount: 59.99,
    date: "2024-05-16",
    paymentMethod: "transfer"
  },
  {
    id: "8",
    description: "Weekend trip gas",
    category: "Transportation",
    amount: 62.34,
    date: "2024-05-18",
    paymentMethod: "card"
  },
  {
    id: "9",
    description: "Coffee shop",
    category: "Food",
    amount: 12.75,
    date: "2024-05-18",
    paymentMethod: "card"
  },
  {
    id: "10",
    description: "New headphones",
    category: "Leisure",
    amount: 129.5,
    date: "2024-05-19",
    paymentMethod: "card"
  },
  {
    id: "11",
    description: "Water bill",
    category: "Utilities",
    amount: 31.22,
    date: "2024-05-20",
    paymentMethod: "transfer"
  },
  {
    id: "12",
    description: "Farmer's market",
    category: "Food",
    amount: 38.6,
    date: "2024-05-21",
    paymentMethod: "cash"
  }
];

const monthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric"
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric"
});

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

const preciseCurrencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

type FormState = {
  description: string;
  amount: string;
  category: Category;
  paymentMethod: Expense["paymentMethod"];
  date: string;
};

const initialFormState: FormState = {
  description: "",
  amount: "",
  category: "Food",
  paymentMethod: "card",
  date: new Date().toISOString().slice(0, 10)
};

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const latestDate = expenses.reduce(
      (latest, expense) =>
        expense.date > latest ? expense.date : latest,
      expenses[0]?.date ?? new Date().toISOString().slice(0, 10)
    );
    return latestDate.slice(0, 7);
  });
  const [formState, setFormState] = useState<FormState>(initialFormState);

  const months = useMemo(() => {
    const uniqueMonths = new Set(
      expenses.map((expense) => expense.date.slice(0, 7))
    );
    return Array.from(uniqueMonths)
      .sort()
      .reverse();
  }, [expenses]);

  const expensesForMonth = useMemo(
    () =>
      expenses.filter(
        (expense) => expense.date.slice(0, 7) === selectedMonth
      ),
    [expenses, selectedMonth]
  );

  const dailyBreakdown = useMemo(() => {
    const tally = new Map<string, number>();
    for (const expense of expensesForMonth) {
      const key = expense.date;
      tally.set(key, (tally.get(key) ?? 0) + expense.amount);
    }
    return Array.from(tally.entries())
      .map(([date, total]) => ({ date, total }))
      .sort((a, b) => (a.date < b.date ? -1 : 1));
  }, [expensesForMonth]);

  const totals = useMemo(() => {
    const total = expensesForMonth.reduce(
      (sum, expense) => sum + expense.amount,
      0
    );
    const byCategory = new Map<Category, number>();
    const byMethod = new Map<Expense["paymentMethod"], number>();
    for (const expense of expensesForMonth) {
      byCategory.set(
        expense.category,
        (byCategory.get(expense.category) ?? 0) + expense.amount
      );
      byMethod.set(
        expense.paymentMethod,
        (byMethod.get(expense.paymentMethod) ?? 0) + expense.amount
      );
    }
    const biggestCategory = Array.from(byCategory.entries()).sort(
      (a, b) => b[1] - a[1]
    )[0];
    const biggestMethod = Array.from(byMethod.entries()).sort(
      (a, b) => b[1] - a[1]
    )[0];

    const dailyAverage =
      total /
      (new Date(
        Number(selectedMonth.slice(0, 4)),
        Number(selectedMonth.slice(5, 7)),
        0
      ).getDate() || 1);

    return {
      total,
      remaining: Math.max(budgetPerMonth - total, 0),
      budgetUsed: Math.min(total / budgetPerMonth, 1),
      biggestCategory,
      biggestMethod,
      dailyAverage,
      byCategory
    };
  }, [expensesForMonth, selectedMonth]);

  const monthLabel = useMemo(() => {
    const [year, month] = selectedMonth.split("-");
    return monthFormatter.format(
      new Date(Number(year), Number(month) - 1, 1)
    );
  }, [selectedMonth]);

  const recentExpense = expensesForMonth[0];

  function handleFormChange<Key extends keyof FormState>(
    key: Key,
    value: FormState[Key]
  ) {
    setFormState((prev) => ({
      ...prev,
      [key]: value
    }));
  }

  function handleAddExpense() {
    const amount = Number.parseFloat(formState.amount);
    if (!formState.description.trim() || Number.isNaN(amount)) {
      return;
    }
    const newExpense: Expense = {
      id: crypto.randomUUID(),
      description: formState.description.trim(),
      category: formState.category,
      amount,
      date: formState.date,
      paymentMethod: formState.paymentMethod
    };
    setExpenses((prev) =>
      [newExpense, ...prev].sort((a, b) => (a.date < b.date ? 1 : -1))
    );
    setFormState(initialFormState);
    setSelectedMonth(newExpense.date.slice(0, 7));
  }

  return (
    <main className="grid" style={{ gap: "32px" }}>
      <header className="grid" style={{ gap: "12px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px"
          }}
        >
          <h1 style={{ fontSize: "28px" }}>Expense Flow</h1>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              backgroundColor: "var(--surface)",
              borderRadius: "999px",
              padding: "4px 16px"
            }}
          >
            <span style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
              Viewing
            </span>
            <select
              value={selectedMonth}
              onChange={(event) => setSelectedMonth(event.target.value)}
              style={{
                border: "none",
                background: "transparent",
                fontSize: "14px",
                padding: "4px 0"
              }}
            >
              {months.map((monthId) => (
                <option key={monthId} value={monthId}>
                  {monthFormatter.format(
                    new Date(
                      Number(monthId.slice(0, 4)),
                      Number(monthId.slice(5, 7)) - 1,
                      1
                    )
                  )}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p style={{ color: "var(--text-secondary)", maxWidth: "520px" }}>
          Track personal spending trends, monitor category breakdowns, and add
          new expenses with a clean, focused dashboard.
        </p>
      </header>

      <section
        className="grid overview-grid"
        style={{
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))"
        }}
      >
        <OverviewCard
          label={`${monthLabel} spend`}
          value={currencyFormatter.format(totals.total)}
          secondary={`${(totals.budgetUsed * 100).toFixed(0)}% of $${budgetPerMonth}`}
          accent="var(--accent)"
          progress={totals.budgetUsed}
        />
        <OverviewCard
          label="Daily average"
          value={preciseCurrencyFormatter.format(totals.dailyAverage)}
          secondary="Budget pace: $83/day"
        />
        <OverviewCard
          label="Top category"
          value={totals.biggestCategory?.[0] ?? "—"}
          secondary={
            totals.biggestCategory
              ? preciseCurrencyFormatter.format(totals.biggestCategory[1])
              : "No data yet"
          }
        />
        <OverviewCard
          label="Top payment method"
          value={totals.biggestMethod?.[0].toUpperCase() ?? "—"}
          secondary={
            totals.biggestMethod
              ? preciseCurrencyFormatter.format(totals.biggestMethod[1])
              : "No data yet"
          }
        />
      </section>

      <section
        className="grid double-grid"
        style={{
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "24px"
        }}
      >
        <div
          style={{
            background: "var(--surface)",
            borderRadius: "24px",
            padding: "24px"
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              marginBottom: "16px"
            }}
          >
            <h2 style={{ fontSize: "18px" }}>Spending rhythm</h2>
            <span style={{ color: "var(--text-secondary)", fontSize: "13px" }}>
              Daily totals
            </span>
          </div>
          <TrendChart breakdown={dailyBreakdown} />
        </div>

        <div
          style={{
            background: "var(--surface)",
            borderRadius: "24px",
            padding: "24px",
            display: "grid",
            gap: "24px"
          }}
        >
          <div>
            <h2 style={{ fontSize: "18px", marginBottom: "8px" }}>
              Quick add expense
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
              Drop new expenses to keep your dashboard current.
            </p>
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleAddExpense();
            }}
            style={{
              display: "grid",
              gap: "16px"
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px"
              }}
            >
              <Field
                label="Description"
                htmlFor="description"
                input={
                  <input
                    id="description"
                    required
                    placeholder="e.g. Lunch, phone bill, etc."
                    value={formState.description}
                    onChange={(event) =>
                      handleFormChange("description", event.target.value)
                    }
                    style={fieldInputStyle}
                  />
                }
              />
              <Field
                label="Amount"
                htmlFor="amount"
                input={
                  <input
                    id="amount"
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    value={formState.amount}
                    onChange={(event) =>
                      handleFormChange("amount", event.target.value)
                    }
                    style={fieldInputStyle}
                  />
                }
              />
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px"
              }}
            >
              <Field
                label="Category"
                htmlFor="category"
                input={
                  <select
                    id="category"
                    value={formState.category}
                    onChange={(event) =>
                      handleFormChange("category", event.target.value as Category)
                    }
                    style={fieldInputStyle}
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                }
              />
              <Field
                label="Payment"
                htmlFor="payment"
                input={
                  <select
                    id="payment"
                    value={formState.paymentMethod}
                    onChange={(event) =>
                      handleFormChange(
                        "paymentMethod",
                        event.target.value as Expense["paymentMethod"]
                      )
                    }
                    style={fieldInputStyle}
                  >
                    <option value="card">Card</option>
                    <option value="cash">Cash</option>
                    <option value="transfer">Transfer</option>
                  </select>
                }
              />
            </div>
            <Field
              label="Date"
              htmlFor="date"
              input={
                <input
                  id="date"
                  type="date"
                  required
                  value={formState.date}
                  onChange={(event) => handleFormChange("date", event.target.value)}
                  style={fieldInputStyle}
                />
              }
            />
            <button
              type="submit"
              style={{
                height: "44px",
                borderRadius: "12px",
                background: "var(--accent)",
                color: "var(--background)",
                fontWeight: 600,
                transition: "background 0.2s ease"
              }}
            >
              Add expense
            </button>
          </form>
          {recentExpense ? (
            <div
              style={{
                borderRadius: "16px",
                background: "var(--surface-muted)",
                padding: "16px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <div>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    fontSize: "12px",
                    background: "var(--accent-soft)",
                    color: "var(--accent)",
                    padding: "4px 10px",
                    borderRadius: "999px",
                    marginBottom: "8px"
                  }}
                >
                  latest
                </span>
                <p style={{ fontWeight: 600 }}>{recentExpense.description}</p>
                <p style={{ color: "var(--text-secondary)", fontSize: "13px" }}>
                  {dateFormatter.format(new Date(recentExpense.date))} ·{" "}
                  {recentExpense.category}
                </p>
              </div>
              <span style={{ fontWeight: 600, fontSize: "16px" }}>
                {preciseCurrencyFormatter.format(recentExpense.amount)}
              </span>
            </div>
          ) : null}
        </div>
      </section>

      <section
        className="grid"
        style={{
          background: "var(--surface)",
          borderRadius: "24px",
          padding: "24px",
          gap: "24px"
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            flexWrap: "wrap",
            gap: "12px"
          }}
        >
          <h2 style={{ fontSize: "18px" }}>Category overview</h2>
          <span style={{ color: "var(--text-secondary)", fontSize: "13px" }}>
            {monthLabel}
          </span>
        </div>
        <div
          className="grid"
          style={{
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "16px"
          }}
        >
          {categories.map((category) => {
            const total = totals.byCategory.get(category) ?? 0;
            const progress =
              totals.total > 0 ? Math.min(total / totals.total, 1) : 0;
            return (
              <div
                key={category}
                style={{
                  background: "var(--surface-muted)",
                  borderRadius: "16px",
                  padding: "16px",
                  display: "grid",
                  gap: "12px"
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}
                >
                  <span style={{ fontWeight: 500 }}>{category}</span>
                  <span style={{ color: "var(--text-secondary)", fontSize: "12px" }}>
                    {(progress * 100).toFixed(0)}%
                  </span>
                </div>
                <div
                  style={{
                    height: "8px",
                    borderRadius: "999px",
                    background: "var(--surface-accent)",
                    overflow: "hidden"
                  }}
                >
                  <div
                    style={{
                      width: `${progress * 100}%`,
                      height: "100%",
                      background: "var(--accent)",
                      transition: "width 0.3s ease"
                    }}
                  />
                </div>
                <span style={{ fontWeight: 600 }}>
                  {preciseCurrencyFormatter.format(total)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section
        className="grid"
        style={{
          background: "var(--surface)",
          borderRadius: "24px",
          padding: "24px",
          gap: "24px"
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            flexWrap: "wrap",
            gap: "12px"
          }}
        >
          <h2 style={{ fontSize: "18px" }}>Expenses</h2>
          <span style={{ color: "var(--text-secondary)", fontSize: "13px" }}>
            {expensesForMonth.length} items
          </span>
        </div>
        <div
          style={{
            overflow: "hidden",
            borderRadius: "16px",
            border: "1px solid var(--surface-accent)"
          }}
        >
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "14px"
            }}
          >
            <thead
              style={{
                textAlign: "left",
                background: "var(--surface-muted)",
                color: "var(--text-secondary)"
              }}
            >
              <tr>
                <th style={tableHeaderStyle}>Date</th>
                <th style={tableHeaderStyle}>Description</th>
                <th style={tableHeaderStyle}>Category</th>
                <th style={tableHeaderStyle}>Method</th>
                <th style={{ ...tableHeaderStyle, textAlign: "right" }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {expensesForMonth.map((expense) => (
                <tr
                  key={expense.id}
                  style={{
                    borderBottom: "1px solid var(--surface-accent)"
                  }}
                >
                  <td style={tableCellStyle}>
                    {dateFormatter.format(new Date(expense.date))}
                  </td>
                  <td style={tableCellStyle}>{expense.description}</td>
                  <td style={tableCellStyle}>{expense.category}</td>
                  <td style={tableCellStyle}>{expense.paymentMethod}</td>
                  <td style={{ ...tableCellStyle, textAlign: "right" }}>
                    {preciseCurrencyFormatter.format(expense.amount)}
                  </td>
                </tr>
              ))}
              {expensesForMonth.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    style={{
                      padding: "24px",
                      textAlign: "center",
                      color: "var(--text-secondary)"
                    }}
                  >
                    No expenses recorded for {monthLabel}. Add your first entry to
                    see it here.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

function OverviewCard({
  label,
  value,
  secondary,
  accent,
  progress
}: {
  label: string;
  value: string;
  secondary?: string;
  accent?: string;
  progress?: number;
}) {
  return (
    <div
      style={{
        background: "var(--surface)",
        borderRadius: "24px",
        padding: "24px",
        display: "grid",
        gap: "16px"
      }}
    >
      <span style={{ color: "var(--text-secondary)", fontSize: "13px" }}>
        {label}
      </span>
      <span style={{ fontSize: "28px", fontWeight: 600 }}>{value}</span>
      {secondary ? (
        <span style={{ color: "var(--text-secondary)", fontSize: "13px" }}>
          {secondary}
        </span>
      ) : null}
      {typeof progress === "number" ? (
        <div
          style={{
            height: "6px",
            borderRadius: "999px",
            background: "var(--surface-accent)"
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${Math.min(Math.max(progress, 0), 1) * 100}%`,
              background: accent ?? "var(--accent)",
              borderRadius: "inherit",
              transition: "width 0.3s ease"
            }}
          />
        </div>
      ) : null}
    </div>
  );
}

const tableHeaderStyle: CSSProperties = {
  padding: "14px 16px",
  borderBottom: "1px solid var(--surface-accent)",
  letterSpacing: "0.02em"
};

const tableCellStyle: CSSProperties = {
  padding: "14px 16px",
  color: "var(--text-primary)"
};

const fieldInputStyle: CSSProperties = {
  width: "100%",
  height: "44px",
  borderRadius: "12px",
  border: "1px solid var(--surface-accent)",
  padding: "0 14px",
  background: "var(--surface-muted)"
};

function Field({
  label,
  htmlFor,
  input
}: {
  label: string;
  htmlFor: string;
  input: ReactNode;
}) {
  return (
    <label
      htmlFor={htmlFor}
      style={{ display: "grid", gap: "8px", fontSize: "13px" }}
    >
      <span style={{ color: "var(--text-secondary)" }}>{label}</span>
      {input}
    </label>
  );
}

function TrendChart({
  breakdown
}: {
  breakdown: { date: string; total: number }[];
}) {
  const max = breakdown.reduce(
    (memo, day) => (day.total > memo ? day.total : memo),
    0
  );
  return (
    <div
      style={{
        display: "grid",
        alignItems: "end",
        gap: "16px",
        gridTemplateRows: "1fr auto",
        height: "210px"
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${breakdown.length || 1}, 1fr)`,
          gap: "12px",
          alignItems: "end"
        }}
      >
        {breakdown.length ? (
          breakdown.map(({ date, total }) => (
            <div
              key={date}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "10px"
              }}
            >
              <div
                style={{
                  width: "100%",
                  minHeight: "12px",
                  height: `${max ? Math.max((total / max) * 170, 4) : 4}px`,
                  background: "linear-gradient(180deg, var(--accent) 0%, rgba(88,166,255,0.4) 100%)",
                  borderRadius: "10px"
                }}
              />
              <span
                style={{
                  fontSize: "11px",
                  color: "var(--text-secondary)",
                  whiteSpace: "nowrap"
                }}
              >
                {dateFormatter.format(new Date(date))}
              </span>
            </div>
          ))
        ) : (
          <span
            style={{
              gridColumn: "1 / -1",
              textAlign: "center",
              color: "var(--text-secondary)"
            }}
          >
            Add expenses to see your trend.
          </span>
        )}
      </div>
    </div>
  );
}
