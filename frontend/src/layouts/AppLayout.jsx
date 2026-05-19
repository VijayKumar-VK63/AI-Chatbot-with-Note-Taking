import Navbar from "../components/Navbar.jsx";

const maxWidthMap = {
  sm: "max-w-3xl",
  md: "max-w-4xl",
  lg: "max-w-5xl",
  xl: "max-w-6xl"
};

export default function AppLayout({ children, maxWidth = "lg" }) {
  const maxWidthClass = maxWidthMap[maxWidth] || maxWidthMap.lg;

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />
      <main className={`mx-auto w-full ${maxWidthClass} px-4 py-8`}>{children}</main>
    </div>
  );
}
