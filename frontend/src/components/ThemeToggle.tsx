import Icon from "./Icon";
import { useTheme } from "../context/ThemeContext";

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const actionLabel = isDark ? "Cambiar a tema claro" : "Cambiar a tema oscuro";

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-pressed={isDark}
      aria-label="Modo oscuro"
      title={actionLabel}
    >
      <Icon name={isDark ? "sun" : "moon"} size={20} />
    </button>
  );
}

export default ThemeToggle;
