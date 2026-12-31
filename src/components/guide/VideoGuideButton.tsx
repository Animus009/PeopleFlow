import React from "react";
import Link from "next/link";
import { PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function VideoGuideButton({
  videoId,
  label = "Video Guide",
}: {
  videoId: string;
  label?: string;
}) {
  return (
    <Link href={`/guide?video=${encodeURIComponent(videoId)}`}>
      <Button variant="secondary" size="sm">
        <PlayCircle className="h-3.5 w-3.5 text-violet-600" />
        {label}
      </Button>
    </Link>
  );
}
