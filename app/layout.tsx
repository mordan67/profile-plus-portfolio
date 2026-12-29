import "@fontsource-variable/manrope";
import "./style.css";
export const metadata = {
  title: "Профиль+ • ЕГЭ 2027",
  description:
    "Профильная математика. Задания, разборы и проверка решений репетитором.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
