import TextField from "@radui/ui/TextField";
import { Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { categories, tags } from "../data/library";
import styles from "../styles/Library.module.css";

type CollectionFiltersProp = {
  query: string;
  category: string;
  tag: string;
  onQuery: (value: string) => void;
  onCategory: (value: string) => void;
  onTag: (value: string) => void;
};

export function CollectionFilters(prop: CollectionFiltersProp) {
  const { t } = useTranslation();
  return (
    <section className={styles.filters}>
      <div className={styles.field}>
        <label htmlFor="collection-search">{t("find")}</label>
        <TextField id="collection-search" className={styles.search} value={prop.query} onValueChange={prop.onQuery} placeholder={t("search")} startSlot={<Search size={17} />} />
      </div>
      <label className={styles.field}>
        {t("category")}
        <select value={prop.category} onChange={(event) => prop.onCategory(event.target.value)}>
          <option value="">{t("all")}</option>
          {categories.map((category) => <option key={category} value={category}>{t(category)}</option>)}
        </select>
      </label>
      <label className={styles.field}>
        {t("tags")}
        <select value={prop.tag} onChange={(event) => prop.onTag(event.target.value)}>
          <option value="">{t("allTags")}</option>
          {tags.map((tag) => <option key={tag} value={tag}>{tag}</option>)}
        </select>
      </label>
    </section>
  );
}
