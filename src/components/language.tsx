"use client";
import { useEffect } from "react";
import { create } from "zustand";
import { Globe2 } from "lucide-react";
import messages from "./messages.json";

type Language = "en" | "hi" | "mr";
export const useLanguage = create<{ language: Language; ready: boolean }>(() => ({ language: "en", ready: false }));
const dictionary = new Map(Object.entries(messages).map(([key, value]) => [key.toLowerCase(), value]));

export function useTranslation() {
  const { language } = useLanguage();
  function translate(value: string): string {
    if (language === "en" || !value) return value;
    const key = value.trim().toLowerCase();
    const match = dictionary.get(key);
    if (match) return match[language === "hi" ? 0 : 1];
    if (key.endsWith(" duo")) return translate(value.slice(0,-4)) + " × 2";
    if (key.endsWith(" consultation")) return translate(value.slice(0,-13)) + " " + translate("consultation");
    if (/^\d+ × /.test(value)) return value.replace(/[a-z]+$/, translate);
    if (value.includes(" · ")) return value.split(" · ").map(translate).join(" · ");
    return value;
  }
  return translate;
}

export function LanguagePicker() {
  const { language, ready } = useLanguage();
  const tr = useTranslation();
  useEffect(() => {
    try {
      const saved = localStorage.getItem("language");
      if (saved === "hi" || saved === "mr") useLanguage.setState({ language: saved });
    } catch { /* Storage may be disabled. */ }
    useLanguage.setState({ ready: true });
  }, []);
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  return (
    <label className="languagePicker">
      <Globe2 size={17} aria-hidden />
      <select disabled={!ready} aria-label={tr("Language")} value={language} onChange={(event) => {
        const next = event.target.value as Language;
        useLanguage.setState({ language: next });
        try { localStorage.setItem("language", next); } catch { /* Keep the session choice. */ }
      }}>
        <option lang="en" value="en">English</option>
        <option lang="hi" value="hi">हिन्दी</option>
        <option lang="mr" value="mr">मराठी</option>
      </select>
    </label>
  );
}