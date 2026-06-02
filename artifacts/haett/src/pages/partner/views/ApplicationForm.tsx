import { useState } from "react";
import { useSubmitApplication, ApplicationInputPartnerType, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, AlertCircle } from "lucide-react";
import NavBar from "@/components/NavBar";

const PARTNER_TYPES = Object.values(ApplicationInputPartnerType);

export default function ApplicationForm() {
  const queryClient = useQueryClient();
  const submitMutation = useSubmitApplication();
  const [isFadingOut, setIsFadingOut] = useState(false);

  const [partnerType, setPartnerType] = useState<string>(ApplicationInputPartnerType.Affiliate);
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [audienceSize, setAudienceSize] = useState("");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const descLen = description.length;
  const isOverLimit = descLen > 500;

  const validate = () => {
    const e: Record<string, string> = {};
    if (!businessName.trim()) e.business_name = "Business name is required";
    if (website && !/^https?:\/\/.+/.test(website)) e.website = "Must be a valid URL starting with http(s)://";
    if (isOverLimit) e.description = "Maximum 500 characters";
    return e;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});

    const payload: Parameters<typeof submitMutation.mutate>[0]["data"] = {
      partner_type: partnerType as ApplicationInputPartnerType,
      business_name: businessName.trim(),
      ...(phone ? { phone } : {}),
      ...(website ? { website } : {}),
      ...(audienceSize ? { audience_size: parseInt(audienceSize, 10) } : {}),
      ...(description ? { description } : {}),
    };

    submitMutation.mutate(
      { data: payload },
      {
        onSuccess: () => {
          setIsFadingOut(true);
          setTimeout(() => {
            queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
          }, 300);
        },
      }
    );
  };

  const inputClass =
    "w-full rounded-xl px-4 py-2.5 text-sm text-[#F5F5F7] bg-[#1C1C27] border border-white/10 outline-none focus:border-[#FF6B35]/60 focus:ring-2 focus:ring-[#FF6B35]/20 transition-all placeholder:text-[#4B5563]";
  const labelClass = "block text-sm text-[#9CA3AF] mb-1";
  const errorClass = "text-xs text-red-400 mt-1";

  return (
    <div className="min-h-screen bg-[#0A0A0F] flex flex-col">
      <NavBar />
      <div className="flex-1 flex flex-col items-center justify-center p-4 py-12">
        <div
          className={`haett-card w-full max-w-[640px] p-8 transition-opacity duration-300 ${
          isFadingOut ? "opacity-0" : "opacity-100 animate-fade-up"
        }`}
      >
        <h1 className="font-display text-2xl font-bold mb-2 text-[#F5F5F7]">
          Apply to Become a Haett Partner
        </h1>
        <p className="text-[#9CA3AF] text-sm mb-7">
          Tell us about yourself and we'll review your application within 3–5 business days.
        </p>

        {submitMutation.isError && (
          <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl px-4 py-3 mb-6 text-sm">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>Something went wrong. Please try again.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>

          {/* Partner Type */}
          <div>
            <label className={labelClass} htmlFor="partner-type">Partner Type</label>
            <select
              id="partner-type"
              value={partnerType}
              onChange={(e) => setPartnerType(e.target.value)}
              className={inputClass + " cursor-pointer"}
            >
              {PARTNER_TYPES.map((t) => (
                <option key={t} value={t} className="bg-[#1C1C27]">
                  {t.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </div>

          {/* Business Name */}
          <div>
            <label className={labelClass} htmlFor="business-name">
              Business / Brand Name <span className="text-[#FF6B35]">*</span>
            </label>
            <input
              id="business-name"
              type="text"
              autoComplete="organization"
              placeholder="Your brand name"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className={inputClass}
            />
            {errors.business_name && <p className={errorClass}>{errors.business_name}</p>}
          </div>

          {/* Phone + Audience Size row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className={labelClass} htmlFor="phone">Contact Phone</label>
              <input
                id="phone"
                type="tel"
                autoComplete="tel"
                placeholder="+1 555 000 0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="audience-size">Estimated Audience Size</label>
              <input
                id="audience-size"
                type="number"
                min="0"
                placeholder="e.g. 10000"
                value={audienceSize}
                onChange={(e) => setAudienceSize(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* Website */}
          <div>
            <label className={labelClass} htmlFor="website">Website or Social Link</label>
            <input
              id="website"
              type="url"
              autoComplete="url"
              placeholder="https://instagram.com/yourhandle"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className={inputClass}
            />
            {errors.website && <p className={errorClass}>{errors.website}</p>}
          </div>

          {/* Description */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className={labelClass.replace("mb-1", "")} htmlFor="description">About You</label>
              <span className={`text-xs ${isOverLimit ? "text-red-400 font-medium" : "text-[#6B7280]"}`}>
                {descLen} / 500
              </span>
            </div>
            <textarea
              id="description"
              rows={4}
              placeholder="Tell us about yourself and how you plan to promote Haett..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputClass + " resize-none"}
            />
            {errors.description && <p className={errorClass}>{errors.description}</p>}
          </div>

          <button
            type="submit"
            disabled={!businessName.trim() || isOverLimit || submitMutation.isPending || isFadingOut}
            className="w-full mt-2 py-3 rounded-xl font-display font-bold text-white bg-[#FF6B35] hover:bg-[#FF8C5A] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
          >
            {submitMutation.isPending && <Loader2 className="animate-spin w-4 h-4" />}
            {submitMutation.isPending ? "Submitting…" : "Submit Application"}
          </button>
        </form>
      </div>
      </div>
    </div>
  );
}
