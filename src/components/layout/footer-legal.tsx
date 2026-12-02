import { fssaiLabel } from "@/lib/format";
import type { Business } from "@/lib/site";

type FooterLegalProps = { business: Business };

/** "Grievance officer: Anjali Menon, Proprietor", before the email link. */
function grievanceLine({
  name,
  designation,
}: {
  name: string;
  designation: string;
}): string {
  return `Grievance officer: ${name}, ${designation}`;
}

/**
 * The details Indian e-commerce rules ask a shop to show: who runs it,
 * where, and who handles complaints. Each line appears once it is filled
 * in under Site settings.
 */
export function FooterLegal({ business }: FooterLegalProps) {
  const { name, address, grievanceOfficer, fssaiNumber } = business;
  return (
    <div className="space-y-1 text-small">
      <p>
        {name}
        {address.length > 0 && <> · {address.join(", ")}</>}
      </p>
      {grievanceOfficer && (
        <p>
          {grievanceLine(grievanceOfficer)} ·{" "}
          <a
            href={`mailto:${grievanceOfficer.email}`}
            className="underline decoration-(color:--rule) decoration-1 underline-offset-4"
          >
            {grievanceOfficer.email}
          </a>
        </p>
      )}
      {fssaiNumber && <p>{fssaiLabel(fssaiNumber)}</p>}
    </div>
  );
}
