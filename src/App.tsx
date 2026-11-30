import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "@/components/app-layout";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AnalysePage } from "@/features/analyse/analyse-page";
import { PreparePage } from "@/features/prepare/prepare-page";
import { ReportPage } from "@/features/report/report-page";
import { UploadPage } from "@/features/upload/upload-page";

export default function App() {
  return (
    <BrowserRouter>
      <TooltipProvider>
        <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/prepare" replace />} />
          <Route path="/prepare" element={<PreparePage />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/analyse" element={<AnalysePage />} />
          <Route path="/report" element={<ReportPage />} />
          <Route path="*" element={<Navigate to="/prepare" replace />} />
        </Route>
        </Routes>
      </TooltipProvider>
    </BrowserRouter>
  );
}
