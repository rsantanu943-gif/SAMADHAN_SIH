import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { DemoGuideBar } from "@/components/layout/DemoGuideBar";
import { Workflow } from "lucide-react";

export default function ProcessPage() {
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <DemoGuideBar />
        <Header />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Complaint Handling Process</h1>
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
              <p className="text-sm text-slate-600 leading-relaxed">
                As per the AICTE Approval Process Handbook, the complaint handling mechanism involves a structured redressal process:
              </p>
              <ul className="list-decimal pl-5 space-y-3 text-sm text-slate-700">
                <li><strong>Public Grievance Redressal Cell (PGRC):</strong> Initial point of contact for complaints.</li>
                <li><strong>Standing Complaint Scrutiny Committee:</strong> Evaluates the initial complaint and documentary evidence.</li>
                <li><strong>Regulation Bureau:</strong> Analyzes findings and determines if further action or investigation is required.</li>
                <li><strong>Standing Hearing Committee:</strong> Provides institutions an opportunity to be heard regarding allegations.</li>
                <li><strong>Executive Committee:</strong> Makes final determinations and decisions based on the committee findings.</li>
              </ul>
              <p className="text-xs text-slate-500 italic mt-4">
                Source: AICTE Approval Process Handbook 2024–2027.
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
