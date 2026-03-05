import type { PropsWithChildren } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type AuthShellProps = PropsWithChildren<{
  title: string;
  description: string;
  alternateCta: string;
  alternateHref: string;
}>;

export function AuthShell({
  title,
  description,
  alternateCta,
  alternateHref,
  children,
}: AuthShellProps) {
  return (
    <div className="mx-auto w-full max-w-md">
      <Card className="shadow-brand">
        <CardHeader>
          <CardTitle className="text-xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {children}
          <p className="text-center text-sm text-muted-foreground">
            <Link className="text-primary hover:underline" to={alternateHref}>
              {alternateCta}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
