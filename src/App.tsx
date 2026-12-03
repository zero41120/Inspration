import Button from "@radui/ui/Button";
import Heading from "@radui/ui/Heading";
import Theme from "@radui/ui/Theme";
import { Bookmark, Languages } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { CollectionFilters } from "./components/CollectionFilters";
import { ReferenceCard } from "./components/ReferenceCard";
import { matchesReference, references } from "./data/library";
import styles from "./styles/Library.module.css";

export function App() {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [tag, setTag] = useState("");
  const visible = references.filter((reference) => matchesReference(reference, query, category, tag));
  const nextLanguage = i18n.resolvedLanguage === "zh_TW" ? "en_US" : "zh_TW";

  function resetFilters() {
    setQuery("");
    setCategory("");
    setTag("");
  }

  return (
    <Theme classNamespace="rad-ui" appearance="light" accentColor="jade">
      <main className={styles.workspace}>
        <header className={styles.header}>
          <div className={styles.brand}><Bookmark size={21} /><span>{t("title")}</span></div>
          <Button variant="ghost" onClick={() => void i18n.changeLanguage(nextLanguage)}><Languages size={17} /> {t("switchLanguage")}</Button>
        </header>
        <section className={styles.intro}>
          <Heading as="h1">{t("heading")}</Heading>
          <p className={styles.muted}>{t("description")}</p>
        </section>
        <CollectionFilters query={query} category={category} tag={tag} onQuery={setQuery} onCategory={setCategory} onTag={setTag} />
        <div className={styles.results}><span>{t("results", { count: visible.length })}</span>{(query || category || tag) && <Button variant="ghost" onClick={resetFilters}>{t("clearFilters")}</Button>}</div>
        <section className={styles.grid}>
          {visible.map((reference) => <ReferenceCard key={reference.id} reference={reference} />)}
        </section>
        {visible.length === 0 && (
          <section className={styles.empty}>
            <Heading as="h2">{references.length === 0 ? t("emptyCollection") : t("noResults")}</Heading>
            <p className={styles.muted}>{references.length === 0 ? t("addInChat") : t("adjustFilters")}</p>
          </section>
        )}
      </main>
    </Theme>
  );
}
