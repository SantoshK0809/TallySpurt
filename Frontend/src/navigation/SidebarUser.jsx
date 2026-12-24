import { ROLE_LABELS } from "../constants/roles";

export default function SidebarUser({ user }) {
  const initials = user?.name
    ?.split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex items-center gap-3">
      <div className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-xs font-bold">
        {initials || "U"}
      </div>

      <div className="min-w-0 text-xs">
        <p className="truncate font-medium">{user?.name || "User"}</p>

        <p className="truncate text-muted-foreground">
          {ROLE_LABELS[user?.role] || user?.role || ""}
        </p>
      </div>
    </div>
  );
}
