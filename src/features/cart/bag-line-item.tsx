"use client";

import { Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { iconButtonClassName } from "@/components/ui/icon-button-class";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { FillingsNote } from "@/components/product/fillings-note";
import { isOrderable } from "@/features/checkout/reconcile";
import type { ReconciledLine } from "@/features/checkout/types";
import { formatPrice } from "@/lib/format";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";
import { lineNote } from "./line-note";
import { Heading } from "@/components/ui/heading";

type BagLineItemProps = {
  line: ReconciledLine;
  /** Show the stepper. Off for the checkout summary. */
  editable?: boolean;
  onQtyChange?: (qty: number) => void;
  onRemove: () => void;
  /** Called when the product link is followed (the drawer closes). */
  onNavigate?: () => void;
};

/** Fallback name for a line whose product is gone. */
const REMOVED_NAME = "An item you added";

/**
 * One line of the bag: photo, name, option, price, quantity, remove, and
 * a note when something changed.
 */
export function BagLineItem({
  line,
  editable = false,
  onQtyChange,
  onRemove,
  onNavigate,
}: BagLineItemProps) {
  const { details } = line;
  const name = details?.name ?? REMOVED_NAME;
  const note = lineNote(line);
  const unit = details?.unitPrice ?? null;
  const orderable = isOrderable(line);

  return (
    <li className="flex gap-4 py-5" data-line={line.key}>
      <div className="relative aspect-4/5 w-20 shrink-0 self-start overflow-hidden rounded-brand bg-blush">
        {details && (
          <Image
            src={details.image.url}
            alt={details.image.alt}
            fill
            sizes="80px"
            className={cn("object-cover", !orderable && "opacity-50 grayscale")}
          />
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Heading as="h3" size="h4">
              {details ? (
                <Link href={routes.product(details.slug)} onClick={onNavigate}>
                  {name}
                </Link>
              ) : (
                name
              )}
            </Heading>
            {details?.variantLabel && (
              <p className="text-small">{details.variantLabel}</p>
            )}
            <FillingsNote fillings={details?.fillings ?? null} />
          </div>
          <button
            type="button"
            aria-label={`Remove ${name}`}
            onClick={onRemove}
            className={iconButtonClassName("-mt-2 -mr-2")}
          >
            <Trash2 aria-hidden="true" className="size-5" />
          </button>
        </div>

        {orderable && (
          <p className="font-semibold">
            {line.lineTotal !== null
              ? formatPrice(line.lineTotal)
              : "Price on request"}
            {unit !== null && line.qty > 1 && (
              <span className="ml-2 text-small font-medium">
                {formatPrice(unit)} each
              </span>
            )}
          </p>
        )}

        {orderable &&
          (editable && onQtyChange ? (
            <QuantityStepper
              value={line.qty}
              onChange={onQtyChange}
              min={details?.minOrderQty ?? 1}
              itemName={name}
            />
          ) : (
            <p className="text-small">Quantity: {line.qty}</p>
          ))}

        {note && (
          <p
            className="flex flex-wrap items-center gap-x-3 text-small font-semibold text-(--accent-text)"
            data-status={line.status}
          >
            {note}
            {!orderable && (
              <button
                type="button"
                onClick={onRemove}
                className="min-h-11 underline decoration-(color:--rule) underline-offset-4"
              >
                Remove
              </button>
            )}
          </p>
        )}
      </div>
    </li>
  );
}
