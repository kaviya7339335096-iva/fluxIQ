import { Dashboard } from "@/components/Dashboard";
import { TechNews } from "@/components/TechNews";

export default function Analytics() {
  return (
    <div className="w-full space-y-12">
      <Dashboard />
      <TechNews />
    </div>
  );
}
