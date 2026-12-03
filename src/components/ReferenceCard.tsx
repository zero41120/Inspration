import Badge from "@radui/ui/Badge";
import Button from "@radui/ui/Button";
import Card from "@radui/ui/Card";
import Drawer from "@radui/ui/Drawer";
import Heading from "@radui/ui/Heading";
import { ArrowUpRight, AudioLines, ImageOff, PanelRightOpen, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { Reference } from "../data/library";
import styles from "../styles/Library.module.css";

type ReferenceCardProp = { reference: Reference };

export function ReferenceCard(prop: ReferenceCardProp) {
  const { t, i18n } = useTranslation();
  const reference = prop.reference;
  const language = i18n.resolvedLanguage === "zh_TW" ? "zh_TW" : "en_US";
  const dateLocale = language === "zh_TW" ? "zh-TW" : "en-US";
  const date = new Intl.DateTimeFormat(dateLocale, { dateStyle: "medium" }).format(new Date(reference.capturedAt));
  const format = reference.tags.includes("mp3") ? "MP3" : t(reference.categories[0] ?? "websites");
  const resourceMeta = reference.tags.includes("free-assets") ? `${t("free")} / ${format}` : format;

  return (
    <Card asChild variant="outline" className={styles.card}>
      <article>
        <div className={styles.cardMeta}>
          <span className={styles.cardDomain}><span className={styles.statusDot} />{new URL(reference.url).hostname}</span>
          <span className={styles.resourceMeta}>{resourceMeta}</span>
        </div>
        {reference.screenshot ? (
          <a className={styles.previewLink} href={reference.url} target="_blank" rel="noreferrer">
            <img className={styles.preview} src={reference.screenshot} alt={reference.name} loading="lazy" />
          </a>
        ) : (
          <div className={styles.placeholder}>
            <AudioLines size={44} strokeWidth={1.25} />
            <span><ImageOff size={14} /> {t(reference.screenshotStatus)}</span>
          </div>
        )}
        <div className={styles.cardBody}>
          <Heading as="h2" className={styles.cardTitle}>{reference.name}</Heading>
          <p className={styles.cardDescription}>{reference.summary[language]}</p>
          <div className={styles.cardTags}>
            {reference.tags.slice(0, 2).map((tag) => <Badge key={tag} variant="outline" className={styles.cardTag}>{tag}</Badge>)}
            {reference.tags.length > 2 && <span className={styles.tagCount}>+{reference.tags.length - 2}</span>}
          </div>
        </div>
        <Drawer.Root swipeDirection="right">
          <div className={styles.cardActions}>
            <Drawer.Trigger asChild>
              <Button variant="ghost" className={styles.detailButton}>
                <span>{t("notes")}</span><PanelRightOpen size={16} />
              </Button>
            </Drawer.Trigger>
            <Button asChild variant="ghost" className={styles.visitLink}>
              <a href={reference.url} target="_blank" rel="noreferrer"><span>{t("visit")}</span><ArrowUpRight size={16} /></a>
            </Button>
          </div>
          <Drawer.Portal>
            <Drawer.Overlay className={styles.panelOverlay} />
            <Drawer.Content className={styles.detailContent}>
              <header className={styles.panelHeader}>
                <Drawer.Title className={styles.detailTitle}>{reference.name}</Drawer.Title>
                <Drawer.Close aria-label={t("close")} className={styles.closeButton}><X size={18} /></Drawer.Close>
              </header>
              <div className={styles.panelBody}>
                <Drawer.Description className={styles.panelSummary}>{reference.summary[language]}</Drawer.Description>
                <div className={styles.chips}>
                  {reference.categories.map((category) => <Badge key={category} variant="outline">{t(category)}</Badge>)}
                  {reference.tags.map((tag) => <Badge key={`tag-${tag}`} variant="soft" className={styles.detailTag}>{tag}</Badge>)}
                </div>
                <p className={styles.muted}>{t("saved", { date })}</p>
                {reference.summaryStatus === "reviewed-partial" && <Badge variant="outline">{t("provisionalSummary")}</Badge>}
                <ul>{reference.observations[language].map((note) => <li key={note}>{note}</li>)}</ul>
                <ul className={styles.muted}>{reference.caveats[language].map((note) => <li key={note}>{note}</li>)}</ul>
              </div>
            </Drawer.Content>
          </Drawer.Portal>
        </Drawer.Root>
      </article>
    </Card>
  );
}
