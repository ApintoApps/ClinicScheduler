
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Construction } from "lucide-react";

export default function ReportingPage() {
  return (
    <div className="flex justify-center items-start pt-10">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
            <Construction className="h-12 w-12 text-primary" />
          </div>
          <CardTitle className="mt-4">Feature Under Construction</CardTitle>
          <CardDescription>
            The reporting feature is currently being built. Please check back later!
          </CardDescription>
        </CardHeader>
        <CardContent>
          
        </CardContent>
      </Card>
    </div>
  );
}
