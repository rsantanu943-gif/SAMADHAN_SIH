import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { DemoGuideBar } from "@/components/layout/DemoGuideBar";
import { BookOpen } from "lucide-react";

export default function ReferencesPage() {
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <DemoGuideBar />
        <Header />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Official References</h1>
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
              <p className="text-sm text-slate-600">Official AICTE documentation sources:</p>
              <ul className="list-disc pl-5 space-y-2 text-sm text-amber-800">
                <li><a href="https://www.aicte-india.org" target="_blank" className="hover:underline">AICTE Official Website</a></li>
                <li><a href="#" target="_blank" className="hover:underline">Approval Process Handbook 2024–2027</a></li>
              </ul>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
