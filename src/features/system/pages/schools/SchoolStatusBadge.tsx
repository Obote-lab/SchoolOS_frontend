import { Badge } from "../../../../components/ui";

interface SchoolStatusBadgeProps {
  isActive: boolean;
}

export default function SchoolStatusBadge({
  isActive,
}: SchoolStatusBadgeProps) {
  return (
    <Badge variant={isActive ? "success" : "neutral"} dot>
      {isActive ? "Active" : "Inactive"}
    </Badge>
  );
}
