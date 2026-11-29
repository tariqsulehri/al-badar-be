import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { CloseIcon, SlidesIcon } from "../../../components/icons";

/**
 * Dialog allowing users to choose whether exported PPTX slides display
 * Customer Quoted Price ("Rent:") or Supplier Quoted Price ("S-Rent:").
 */
const PptxExportDialog = ({
  isOpen,
  onClose,
  onGenerate,
  slideCount = 0,
  loading = false,
}) => {
  const [priceType, setPriceType] = useState("customer");

  useEffect(() => {
    if (isOpen) {
      setPriceType("customer");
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

          <label
            className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
              priceType === "customer"
                ? "border-brand bg-brand-muted/30"
                : "border-border-soft hover:bg-neutral-bg/50"
            }`}
          >
            <input
              type="radio"
              name="pptxPriceType"
              value="customer"
              checked={priceType === "customer"}
              onChange={() => setPriceType("customer")}
              className="mt-0.5 h-4 w-4 accent-[var(--brand)] cursor-pointer"
            />
            <div className="min-w-0">
              <div className="text-sm font-bold text-text-primary">Customer Price</div>
              <div className="text-xs text-text-secondary mt-0.5">
                Displays <span className="font-semibold text-text-primary">Rent:</span> using Quoted to client (<code className="text-[11px]">quotedPrice</code>)
              </div>
            </div>
          </label>

          <label
            className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
              priceType === "supplier"
                ? "border-brand bg-brand-muted/30"
                : "border-border-soft hover:bg-neutral-bg/50"
            }`}
          >
            <input
              type="radio"
              name="pptxPriceType"
              value="supplier"
              checked={priceType === "supplier"}
              onChange={() => setPriceType("supplier")}
              className="mt-0.5 h-4 w-4 accent-[var(--brand)] cursor-pointer"
            />
            <div className="min-w-0">
              <div className="text-sm font-bold text-text-primary">Supplier Price</div>
              <div className="text-xs text-text-secondary mt-0.5">
                Displays <span className="font-semibold text-text-primary">S-Rent:</span> using Supplier Quoted Price (<code className="text-[11px]">supQuotedPrice</code>)
              </div>
            </div>
          </label>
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
