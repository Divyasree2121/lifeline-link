import { EligibilityForm } from "./eligibility-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function EligibilityCheckerPage() {
  return (
    <div className="container mx-auto max-w-3xl py-12">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-3xl">AI-Powered Eligibility Checker</CardTitle>
          <CardDescription>
            Answer a few simple questions to quickly determine if you are eligible to donate blood. This tool provides a preliminary assessment based on common donation criteria.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EligibilityForm />
        </CardContent>
      </Card>
    </div>
  );
}
