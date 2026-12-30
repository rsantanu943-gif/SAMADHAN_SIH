import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { DemoGuideBar } from "@/components/layout/DemoGuideBar";
import { ShieldCheck } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <DemoGuideBar />
        <Header />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Privacy, Security & Disclaimer</h1>
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4 text-sm text-slate-600">
              <p><strong>Privacy & Security:</strong> Samadhan360 is a prototype. No sensitive or real-world user data is collected or stored. All data displayed is synthetic for demonstration purposes.</p>
              <p><strong>Disclaimer:</strong> This application is a student project for Smart India Hackathon 2026. It is not an official AICTE portal. The information provided is based on public AICTE documents and may not reflect real-time updates.</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
