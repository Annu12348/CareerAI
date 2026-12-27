
"use client";

import { SidebarProvider } from "../../../components/common/SidebarContext";
import SideBar from "../../../components/common/SideBar";
import Navbar from "@/components/common/Navbar";
import ResumeRight from "./ResumeForm";
import ResumePreview from "./ResumePreview";

export default function CreateResume() {
  return (
    <SidebarProvider>
      <div className="min-h-screen w-full bg-zinc-200">
        <SideBar />

        <main className="min-h-screen w-full bg-zinc-200 transition-[margin,width] duration-200 lg:ml-[250px] lg:w-[calc(100%-250px)] xl:ml-[260px] xl:w-[calc(100%-260px)]">
          <Navbar />

          <div className="w-full p-3">
            <div className="flex flex-col gap-3 xl:flex-row">
              <ResumeRight />
              <ResumePreview />
            </div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
