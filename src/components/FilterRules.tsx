import { useEffect, useState } from "react";
import { api } from "../api";
import type { Category, FilterRule } from "../api";

export default function FilterRules() {
  const [rules, setRules] = useState<FilterRule[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [newPattern, setNewPattern] = useState("");
  const [newRuleType, setNewRuleType] = useState<"whitelist" | "blacklist">("blacklist");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryKeywords, setNewCategoryKeywords] = useState("");

  const load = async () => {
    const [r, c] = await Promise.all([api.getFilterRules(), api.getCategories()]);
    setRules(r.rules);
    setCategories(c.categories);
  };

  useEffect(() => {
    load();
  }, []);

  const addRule = async () => {
    if (!newPattern.trim()) return;
    await api.createFilterRule(newRuleType, newPattern.trim());
    setNewPattern("");
    await load();
  };

  const removeRule = async (id: number) => {
    await api.deleteFilterRule(id);
    await load();
  };

  const addCategory = async () => {
    if (!newCategoryName.trim() || !newCategoryKeywords.trim()) return;
    await api.createCategory(newCategoryName.trim(), newCategoryKeywords.trim());
    setNewCategoryName("");
    setNewCategoryKeywords("");
    await load();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white border border-line rounded-2xl p-8">
        <h2 className="font-display text-lg font-semibold text-ink mb-1">Filter rules</h2>
        <p className="font-body text-sm text-mist mb-5">
          Blacklist patterns flag files for review. Whitelist patterns keep matching files protected from cleanup.
          Patterns are regex, matched against the filename.
        </p>

        <div className="flex gap-2 mb-5">
          <select
            value={newRuleType}
            onChange={(e) => setNewRuleType(e.target.value as "whitelist" | "blacklist")}
            className="border border-line rounded-lg px-3 py-2 text-sm font-body bg-panel"
          >
            <option value="blacklist">Blacklist</option>
            <option value="whitelist">Whitelist</option>
          </select>
          <input
            value={newPattern}
            onChange={(e) => setNewPattern(e.target.value)}
            placeholder="e.g. \\.bak$"
            className="flex-1 font-mono text-sm border border-line rounded-lg px-3 py-2 bg-panel focus:outline-none focus:ring-2 focus:ring-moss/40"
          />
          <button
            onClick={addRule}
            className="bg-moss hover:bg-moss-dark text-white font-body text-sm rounded-lg px-4 py-2 transition-colors"
          >
            Add
          </button>
        </div>

        <div className="space-y-2">
          {rules.map((rule) => (
            <div key={rule.rule_id} className="flex items-center justify-between bg-panel rounded-lg px-4 py-2.5">
              <div className="flex items-center gap-3">
                <span
                  className={`text-xs font-body font-medium px-2 py-0.5 rounded-full ${
                    rule.rule_type === "blacklist" ? "bg-clay-light text-clay" : "bg-moss-light text-moss-dark"
                  }`}
                >
                  {rule.rule_type}
                </span>
                <span className="font-mono text-sm text-ink">{rule.pattern}</span>
              </div>
              <button onClick={() => removeRule(rule.rule_id)} className="text-mist hover:text-clay text-sm font-body">
                Remove
              </button>
            </div>
          ))}
          {rules.length === 0 && <p className="font-body text-sm text-mist">No rules yet.</p>}
        </div>
      </div>

      <div className="bg-white border border-line rounded-2xl p-8">
        <h2 className="font-display text-lg font-semibold text-ink mb-1">Categories</h2>
        <p className="font-body text-sm text-mist mb-5">
          Files are auto-tagged into a category when their extension matches its keyword list.
        </p>

        <div className="flex flex-col gap-2 mb-5">
          <input
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="Category name (e.g. Spreadsheets)"
            className="font-body text-sm border border-line rounded-lg px-3 py-2 bg-panel focus:outline-none focus:ring-2 focus:ring-moss/40"
          />
          <div className="flex gap-2">
            <input
              value={newCategoryKeywords}
              onChange={(e) => setNewCategoryKeywords(e.target.value)}
              placeholder="Extensions, comma-separated (e.g. xlsx,csv)"
              className="flex-1 font-mono text-sm border border-line rounded-lg px-3 py-2 bg-panel focus:outline-none focus:ring-2 focus:ring-moss/40"
            />
            <button
              onClick={addCategory}
              className="bg-moss hover:bg-moss-dark text-white font-body text-sm rounded-lg px-4 py-2 transition-colors"
            >
              Add
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {categories.map((cat) => (
            <div key={cat.category_id} className="flex items-center justify-between bg-panel rounded-lg px-4 py-2.5">
              <span className="font-body text-sm font-medium text-ink">{cat.category_name}</span>
              <span className="font-mono text-xs text-mist">{cat.keywords}</span>
            </div>
          ))}
          {categories.length === 0 && <p className="font-body text-sm text-mist">No categories yet.</p>}
        </div>
      </div>
    </div>
  );
}
