import { Copy, FileDown, Share2 } from "lucide-react";
import { toast } from "sonner";
import { tripApi } from "@/services/api";
import { createPrintableHtml } from "@/utils/printableTrip";

const TripShareActions = ({ trip, tripId, onTripUpdate }) => {
  const shareUrl = trip?.shareId
    ? `${window.location.origin}/shared-trip/${trip.shareId}`
    : "";

  const enableShare = async () => {
    const nextTrip = await tripApi.updateTrip(tripId, { shareEnabled: true });
    onTripUpdate(nextTrip);
    await navigator.clipboard.writeText(
      `${window.location.origin}/shared-trip/${nextTrip.shareId}`,
    );
    toast.success("Share link copied!");
  };

  const copyShareLink = async () => {
    if (!shareUrl || !trip?.shareEnabled) return enableShare();

    await navigator.clipboard.writeText(shareUrl);
    toast.success("Share link copied!");
  };

  const exportPdf = () => {
    const printWindow = window.open("", "_blank", "width=900,height=700");

    if (!printWindow) {
      toast.error("Popup was blocked. Please allow popups to export PDF.");
      return;
    }

    printWindow.opener = null;
    printWindow.document.write(createPrintableHtml(trip));
    printWindow.document.close();
    printWindow.focus();
  };

  return (
    <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
      <h4 className="text-gray-900 flex items-center gap-2 mb-4">
        <Share2 className="h-4 w-4 text-indigo-600" />
        Export & Share
      </h4>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={exportPdf}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-3 text-sm font-bold hover:bg-gray-50"
        >
          <FileDown className="h-4 w-4" />
          Export PDF
        </button>
        <button
          onClick={copyShareLink}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-700"
        >
          <Copy className="h-4 w-4" />
          Copy share link
        </button>
      </div>

      {shareUrl && (
        <p className="mt-3 break-all rounded-lg bg-gray-50 p-3 text-xs">
          {shareUrl}
        </p>
      )}
    </section>
  );
};

export default TripShareActions;
