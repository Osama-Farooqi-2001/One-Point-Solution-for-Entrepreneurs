import React, { useEffect, useMemo, useRef, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import PricingEditor, {
  getMaxTiers,
  getMaxTiersMessage,
  normalizePricingTiers,
  serializeTiersForApi,
  validatePricingForPublish,
} from "../../components/profiles/PricingEditor";
import { LoadingInline } from "../../../Constants/LoadingScreen";
import { ROLES } from "../../constants/roles";
import { useProfile } from "../../hooks/useProfile";
import { useToast } from "../../../src/components/ui/ToastProvider";

export default function PricingView() {
  const { profile, pricing, saving, savePricing, loading } = useProfile();
  const { showToast } = useToast();
  const mode = useMemo(() => {
    const role = String(profile?.role || "").toLowerCase();
    if (role === ROLES.MENTOR) return "mentor";
    if (role === ROLES.COURIER) return "courier";
    if (role === ROLES.MARKETING) return "marketing";
    return "default";
  }, [profile?.role]);
  const maxTiers = getMaxTiers(mode);
  const [items, setItems] = useState(() => normalizePricingTiers([], mode));
  const [publishError, setPublishError] = useState("");
  const itemsRef = useRef(items);
  itemsRef.current = items;

  useEffect(() => {
    setItems(normalizePricingTiers(pricing ?? [], mode));
  }, [pricing, mode]);

  const persist = async (asDraft) => {
    const payload = serializeTiersForApi(itemsRef.current, mode);
    const result = await savePricing(payload, { savedAsDraft: asDraft });
    // Keep the sessions/weight the user just saved even if the API echo omits them.
    const saved = normalizePricingTiers(
      Array.isArray(result?.items) ? result.items : payload,
      mode
    ).map((tier, index) => {
      const fallback = String(
        payload[index]?.campaignDays ||
          payload[index]?.parcelWeight ||
          payload[index]?.sessions ||
          tier.campaignDays ||
          tier.parcelWeight ||
          tier.sessions ||
          ""
      );
      const numeric =
        Number(tier.campaignDays || tier.parcelWeight || tier.sessions) > 0
          ? String(tier.campaignDays || tier.parcelWeight || tier.sessions)
          : fallback;
      return {
        ...tier,
        sessions: numeric,
        deliveryDays: numeric,
        parcelWeight: mode === "courier" ? numeric : tier.parcelWeight || "",
        campaignDays: mode === "marketing" ? numeric : tier.campaignDays || "",
      };
    });
    setItems(saved);
    return result;
  };

  const handleSaveDraft = async () => {
    setPublishError("");
    try {
      await persist(true);
      showToast("Draft saved successfully.");
    } catch (err) {
      showToast(err.message || "Unable to save draft.", { tone: "error" });
    }
  };

  const handlePublish = async () => {
    setPublishError("");
    const latest = itemsRef.current;
    if (latest.length > maxTiers) {
      const msg = getMaxTiersMessage(mode);
      setPublishError(msg);
      showToast(msg, { tone: "warning" });
      return;
    }
    const check = validatePricingForPublish(latest, mode);
    if (!check.valid) {
      setPublishError(check.message);
      showToast(check.message, { tone: "warning" });
      return;
    }
    try {
      await persist(false);
      showToast("Pricing published successfully.");
    } catch (err) {
      setPublishError(err.message || "Unable to publish pricing.");
      showToast(err.message || "Unable to publish pricing.", { tone: "error" });
    }
  };

  return (
    <>
      <PageHeader
        title="Package Plans"
        icon="circle-dollar-sign"
        subtitle=""
      />
      <div className="max-w-5xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {loading ? (
          <LoadingInline label="Loading package plans…" />
        ) : (
          <PricingEditor
            items={items}
            onChange={setItems}
            onSaveDraft={handleSaveDraft}
            onPublish={handlePublish}
            saving={saving}
            publishError={publishError}
            mode={mode}
          />
        )}
      </div>
    </>
  );
}
