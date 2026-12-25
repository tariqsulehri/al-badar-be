import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { CloseIcon, SlidesIcon } from "../../../components/icons";

const PPTX_PRICE_OPTIONS = [
  {
    value: "supplier",
    title: "Supplier Rate (Default)",
    field: "supQuotedPrice",
    description: "Uses Supplier Quoted Price",
  },
  {
    value: "supplierDiscounted",
    title: "Supplier Discounted Rate",
    field: "supDiscountedPrice",
    description: "Uses Supplier Discounted Price",
  },
  {
    value: "customer",
    title: "Quoted Rate",
    field: "quotedPrice",
    description: "Uses Quoted to client",
  },
  {
    value: "withoutRent",
    title: "Without Rent",
    field: null,
    description: "Shows Rent: column with blank space instead of rate value",
  },
];

/**
 * Dialog allowing users to choose which rate field exported PPTX slides use
 * (supQuotedPrice, supDiscountedPrice, quotedPrice, or withoutRent).
 */
const PptxExportDialog = ({
  isOpen,
  onClose,
  onGenerate,
  slideCount = 0,
  loading = false,
}) => {
  const [priceType, setPriceType] = useState("supplier");

  useEffect(() => {
    if (isOpen) {
      setPriceType("supplier");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pptx-export-dialog-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-bg-surface border border-border-soft shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-soft">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-muted text-brand">
              <SlidesIcon fontSize="small" />
            </span>
            <div>
              <h2 id="pptx-export-dialog-title" className="text-base font-bold text-text-primary">
                Generate Slides PPTX
              </h2>
              {slideCount > 0 && (
                <p className="text-xs text-text-secondary">
                  Exporting {slideCount} slide{slideCount === 1 ? "" : "s"}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-neutral-bg transition-colors"
            aria-label="Close dialog"
          >
            <CloseIcon fontSize="small" />
          </button>
        </div>

        {/* Body: Price Source Selection */}
        <div className="p-5 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
            Select Rate Type for PPT
          </p>

          {PPTX_PRICE_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                priceType === opt.value
                  ? "border-brand bg-brand-muted/30"
                  : "border-border-soft hover:bg-neutral-bg/50"
              }`}
            >
              <input
                type="radio"
                name="pptxPriceType"
                value={opt.value}
                checked={priceType === opt.value}
                onChange={() => setPriceType(opt.value)}
                className="mt-0.5 h-4 w-4 accent-[var(--brand)] cursor-pointer"
              />
              <div className="min-w-0">
                <div className="text-sm font-bold text-text-primary">{opt.title}</div>
                <div className="text-xs text-text-secondary mt-0.5">
                  {opt.field ? (
                    <>
                      {opt.description} (<code className="text-[11px]">{opt.field}</code>) — displayed as{" "}
                      <span className="font-semibold text-text-primary">Rent:</span>
                    </>
                  ) : (
                    opt.description
                  )}
                </div>
              </div>
            </label>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-border-soft bg-bg-surface-strong/40">
          <button
            type="button"
            className="ui-btn"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="ui-btn ui-btn--primary"
            onClick={() => onGenerate(priceType)}
            disabled={loading}
          >
            {loading ? "Generating…" : "Generate"}
          </button>
        </div>
      </div>
    </div>
  );
};

PptxExportDialog.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onGenerate: PropTypes.func.isRequired,
  slideCount: PropTypes.number,
  loading: PropTypes.bool,
};

export default PptxExportDialog;
