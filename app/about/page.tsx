import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { DemoGuideBar } from "@/components/layout/DemoGuideBar";
import { Info, Building2 } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <DemoGuideBar />
        <Header />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-4xl mx-auto space-y-8">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">About AICTE & Samadhan360</h1>
            
            <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-slate-900">
                <Building2 className="w-5 h-5 text-amber-600" />
                <h2 className="text-xl font-extrabold">All India Council for Technical Education (AICTE)</h2>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                The All India Council for Technical Education (AICTE) is the statutory body and a national-level council for technical education, under the Department of Higher Education, Ministry of Education, Government of India. Established in November 1945 as an advisory body, it was given statutory status in 1987 by an Act of Parliament.
              </p>
              <div className="text-sm text-slate-700 font-medium pt-2">
                <p><strong>Headquarters:</strong> Nelson Mandela Road, Vasant Kunj, New Delhi, India.</p>
                <p><strong>Official Website:</strong> <a href="https://www.aicte-india.org" target="_blank" className="text-amber-700 hover:underline">www.aicte-india.org</a></p>
              </div>
            </section>

            <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-slate-900">
                <Info className="w-5 h-5 text-amber-600" />
                <h2 className="text-xl font-extrabold">About Samadhan360</h2>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Samadhan360 is a student innovation prototype developed for the Smart India Hackathon 2026. It serves as a centralized institution complaint monitoring and status dashboard designed to enhance transparency and efficiency in the grievance redressal and approval lifecycle for technical institutions.
              </p>
              <p className="text-xs text-slate-500 italic mt-4">
                Note: Samadhan360 is an academic project. It is not an official AICTE portal and does not hold any real-world authority or AICTE endorsement.
              </p>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
