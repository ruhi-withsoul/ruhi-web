import { EmptyPouch } from "@/components/brand/empty-pouch";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { headingClassName } from "@/components/ui/heading";
import { routes } from "@/lib/routes";

/** The orders column before the first order: a picture and a way to start. */
export function NoOrders() {
  return (
    <Card className="flex flex-col items-center gap-4 py-12 text-center">
      <EmptyPouch className="w-32" />
      <p className={headingClassName("h4")}>No orders yet.</p>
      <p className="max-w-prose">
        Orders you place while signed in will appear here, so you can see how
        each one is coming along.
      </p>
      <Button href={routes.shop} variant="secondary" className="mt-2">
        Visit the shop
      </Button>
    </Card>
  );
}
