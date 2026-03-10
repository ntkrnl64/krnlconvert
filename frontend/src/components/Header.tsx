import {
  Button,
  Dropdown,
  Option,
  Text,
  Tooltip,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import {
  WeatherMoon20Regular,
  WeatherSunny20Regular,
} from "@fluentui/react-icons";
import { useI18n, LOCALES, type LocaleKey } from "../i18n";
import type { AppTheme } from "../types";

interface HeaderProps {
  theme: AppTheme;
  onToggleTheme: () => void;
}

const useStyles = makeStyles({
  root: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalXL}`,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    background: tokens.colorNeutralBackground1,
    position: "sticky",
    top: 0,
    zIndex: 100,
    "@media (max-width: 600px)": {
      padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
    },
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
  },
  logo: {
    width: "28px",
    height: "28px",
    borderRadius: tokens.borderRadiusSmall,
    flexShrink: "0",
  },
  brandName: {
    fontWeight: "700",
    fontSize: tokens.fontSizeBase400,
    letterSpacing: "-0.3px",
  },
  controls: {
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
  },
  langDropdown: {
    minWidth: "110px",
    "@media (max-width: 480px)": {
      minWidth: "80px",
    },
  },
});

export function Header({ theme, onToggleTheme }: HeaderProps) {
  const styles = useStyles();
  const { locale, setLocale, t } = useI18n();

  return (
    <header className={styles.root}>
      <div className={styles.brand}>
        <img
          src="https://assets.krnl64.win/avatar.png"
          alt="KRNL Convert Logo"
          className={styles.logo}
        />
        <Text className={styles.brandName}>{t("appName")}</Text>
      </div>
      <div className={styles.controls}>
        <Dropdown
          className={styles.langDropdown}
          value={LOCALES[locale].label}
          selectedOptions={[locale]}
          onOptionSelect={(_, d) => setLocale(d.optionValue as LocaleKey)}
        >
          {(Object.keys(LOCALES) as LocaleKey[]).map((key) => (
            <Option key={key} value={key}>
              {LOCALES[key].label}
            </Option>
          ))}
        </Dropdown>

        <Tooltip
          content={theme === "light" ? t("themeDark") : t("themeLight")}
          relationship="label"
        >
          <Button
            appearance="subtle"
            icon={
              theme === "light" ? (
                <WeatherMoon20Regular />
              ) : (
                <WeatherSunny20Regular />
              )
            }
            onClick={onToggleTheme}
          />
        </Tooltip>
      </div>
    </header>
  );
}
